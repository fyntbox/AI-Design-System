import type { AgentDefinition, AgentExecutionRequest, AgentExecutionResult } from '../orchestration/agent-contracts'

export interface TypographyAgentInput {
  intent: {
    category?: string
    typographyMood?: string
    platform?: string[]
    audience?: string[]
  }
  strategy?: {
    density?: string
  }
}

export class TypographyArchitectAgent implements AgentDefinition<TypographyAgentInput, any> {
  public agentId = 'TypographyArchitect'
  public name = 'Typography Architect Agent'
  public description = 'Generates fluid typography hierarchy and pixel line-heights'
  public requiredInputs = ['intent.typographyMood']
  public outputArtifactType = 'foundation.typography'
  public timeoutMs = 15000
  public retryCount = 2

  public async execute(
    request: AgentExecutionRequest<TypographyAgentInput>
  ): Promise<AgentExecutionResult<any>> {
    const start = Date.now()
    const mood = request.input?.intent?.typographyMood || 'clean-sans'

    let primaryFont = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    let monoFont = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'

    if (mood === 'editorial-serif') {
      primaryFont = '"Newsreader", "Playfair Display", Georgia, serif'
    } else if (mood === 'monospace-technical') {
      primaryFont = '"JetBrains Mono", "Fira Code", monospace'
    }

    const output = {
      fontFamily: {
        primary: primaryFont,
        mono: monoFont,
      },
      scale: {
        headingXl: {
          fontSize: '36px',
          lineHeight: '44px',
          fontWeight: 700,
          letterSpacing: '-0.02em',
        },
        headingLg: {
          fontSize: '30px',
          lineHeight: '38px',
          fontWeight: 700,
          letterSpacing: '-0.02em',
        },
        headingMd: {
          fontSize: '24px',
          lineHeight: '32px',
          fontWeight: 600,
          letterSpacing: '-0.01em',
        },
        headingSm: {
          fontSize: '20px',
          lineHeight: '28px',
          fontWeight: 600,
          letterSpacing: '-0.01em',
        },
        bodyLg: {
          fontSize: '18px',
          lineHeight: '28px',
          fontWeight: 400,
          letterSpacing: '0em',
        },
        bodyMd: {
          fontSize: '16px',
          lineHeight: '24px',
          fontWeight: 400,
          letterSpacing: '0em',
        },
        bodySm: {
          fontSize: '14px',
          lineHeight: '20px',
          fontWeight: 400,
          letterSpacing: '0em',
        },
        caption: {
          fontSize: '12px',
          lineHeight: '16px',
          fontWeight: 400,
          letterSpacing: '0.01em',
        },
      },
    }

    return {
      executionId: request.executionId,
      agentId: this.agentId,
      status: 'completed',
      output,
      modelMetadata: {
        provider: 'deterministic-design-core',
        model: 'typography-hierarchy-engine',
        latencyMs: Date.now() - start,
      },
    }
  }
}

export const typographyArchitectAgent = new TypographyArchitectAgent()

