import { z, type ZodSchema } from 'zod'
import { resolveModel, type AiModelRole } from '@ds-os/ai-model-router'
import { AppError } from '@ds-os/shared'

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface OpenRouterUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
}

export interface OpenRouterResponse<T> {
  data: T
  rawText: string
  model: string
  usage: OpenRouterUsage
  latencyMs: number
}

export interface OpenRouterCallOptions<T> {
  role?: AiModelRole
  model?: string
  messages: OpenRouterMessage[]
  temperature?: number
  maxTokens?: number
  schema?: ZodSchema<T>
  retries?: number
}

export class OpenRouterClient {
  private baseUrl: string
  private siteUrl: string
  private appName: string

  constructor() {
    this.baseUrl = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'
    this.siteUrl = process.env.OPENROUTER_SITE_URL || 'http://localhost:3000'
    this.appName = process.env.OPENROUTER_APP_NAME || 'Design System OS'
  }

  get apiKey(): string {
    return process.env.OPENROUTER_API_KEY || ''
  }

  isConfigured(): boolean {
    const key = this.apiKey.trim()
    return Boolean(key && key !== 'your_openrouter_api_key' && key !== 'dummy' && key.length > 8)
  }

  private ensureApiKey(): void {
    if (!this.isConfigured()) {
      throw new AppError(
        'OPENROUTER_API_KEY is missing or invalid in server environment. Please set OPENROUTER_API_KEY in .env',
        'AUTH_MISSING_API_KEY',
        500
      )
    }
  }

  /**
   * Calls OpenRouter chat completion with automatic retries and structured output validation.
   */
  async generate<T = unknown>(options: OpenRouterCallOptions<T>): Promise<OpenRouterResponse<T>> {
    this.ensureApiKey()

    const model = options.model || resolveModel(options.role || 'design')
    const maxRetries = options.retries ?? parseInt(process.env.AI_MAX_RETRIES || '2', 10)
    const timeoutMs = parseInt(process.env.AI_REQUEST_TIMEOUT_MS || '120000', 10)
    const temperature = options.temperature ?? parseFloat(process.env.AI_DEFAULT_TEMPERATURE || '0.3')
    const maxTokens = options.maxTokens ?? parseInt(process.env.AI_MAX_OUTPUT_TOKENS || '12000', 10)

    let lastError: Error | null = null

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const startTime = Date.now()

      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

        const response = await fetch(`${this.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'HTTP-Referer': this.siteUrl,
            'X-Title': this.appName,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: options.messages,
            temperature,
            max_tokens: maxTokens,
            response_format: options.schema ? { type: 'json_object' } : undefined,
          }),
          signal: controller.signal,
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          const errorBody = await response.text()
          throw new AppError(
            `OpenRouter API returned ${response.status}: ${errorBody}`,
            'AI_PROVIDER_ERROR',
            response.status
          )
        }

        const json = (await response.json()) as any
        const rawText = json.choices?.[0]?.message?.content ?? ''
        const usage: OpenRouterUsage = {
          promptTokens: json.usage?.prompt_tokens ?? 0,
          completionTokens: json.usage?.completion_tokens ?? 0,
          totalTokens: json.usage?.total_tokens ?? 0,
        }

        const latencyMs = Date.now() - startTime

        // Parse and validate with Zod if schema provided
        if (options.schema) {
          const parsedJson = this.extractAndParseJson(rawText)
          const validationResult = options.schema.safeParse(parsedJson)

          if (!validationResult.success) {
            throw new AppError(
              `Generated AI output failed validation: ${validationResult.error.message}`,
              'AI_VALIDATION_ERROR',
              422
            )
          }

          return {
            data: validationResult.data,
            rawText,
            model,
            usage,
            latencyMs,
          }
        }

        return {
          data: rawText as unknown as T,
          rawText,
          model,
          usage,
          latencyMs,
        }
      } catch (err: unknown) {
        lastError = err instanceof Error ? err : new Error(String(err))

        if (err instanceof AppError && err.code === 'AI_VALIDATION_ERROR') {
          if (attempt < maxRetries) {
            options.messages.push({
              role: 'user',
              content: `Your previous response had schema validation errors: ${err.message}. Please correct and return valid JSON matching the exact schema.`,
            })
            continue
          }
        }

        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000
          await new Promise((resolve) => setTimeout(resolve, delay))
          continue
        }
      }
    }

    throw lastError || new AppError('AI generation failed after retries', 'AI_GENERATION_FAILED', 500)
  }

  /**
   * Extracts clean JSON from markdown code blocks or surrounding text.
   * Handles common LLM output patterns including trailing commas,
   * unquoted values, and text before/after JSON.
   */
  private extractAndParseJson(text: string): unknown {
    const trimmed = text.trim()

    // 1. Check if directly JSON
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        return JSON.parse(trimmed)
      } catch {
        // Fall through to repair attempt
      }
    }

    // 2. Check for ```json ... ``` blocks
    const jsonMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
    if (jsonMatch?.[1]) {
      try {
        return JSON.parse(jsonMatch[1].trim())
      } catch {
        // Fall through
      }
    }

    // 3. Find first { and last }
    const firstBrace = trimmed.indexOf('{')
    const lastBrace = trimmed.lastIndexOf('}')
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const slice = trimmed.substring(firstBrace, lastBrace + 1)
      try {
        return JSON.parse(slice)
      } catch {
        // Try repairing the extracted JSON
        const repaired = this.repairJson(slice)
        try {
          return JSON.parse(repaired)
        } catch {
          // Fall through
        }
      }
    }

    throw new Error('No valid JSON could be extracted from AI response')
  }

  /**
   * Attempts to repair common JSON issues from LLM output:
   * - Trailing commas before } or ]
   * - Single quotes instead of double quotes
   * - Unquoted property names
   */
  private repairJson(raw: string): string {
    let s = raw
    // Remove trailing commas before } or ]
    s = s.replace(/,(\s*[}\]])/g, '$1')
    // Replace single-quoted strings with double-quoted (simple cases)
    s = s.replace(/'/g, '"')
    // Remove comments (// style)
    s = s.replace(/\/\/[^\n]*/g, '')
    return s
  }
}

export const openRouterClient = new OpenRouterClient()
