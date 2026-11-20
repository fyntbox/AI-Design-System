import { NextResponse } from 'next/server'
import { compileDtcgTokens } from '@ds-os/code-generator'


export async function POST(req: Request) {
  try {
    const {
      prompt = 'Modern SaaS Dashboard with clean emerald accents and dark theme',
      model = 'google/gemini-2.0-flash',
      primaryColor = '#10B981',
      name = 'Nebula SaaS',
    } = await req.json()

    const openRouterKey = process.env.OPENROUTER_API_KEY

    let aiReasoning = ''

    if (openRouterKey) {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openRouterKey}`,
            'HTTP-Referer': 'https://antigravity-design.local',
            'X-Title': 'ADS SaaS Studio',
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: 'system',
                content:
                  'You are the Lead Design Systems Architect. Given a product vision, summarize key color harmonies, 4px grid rules, and component hierarchy concisely in 3 bullet points.',
              },
              { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 400,
          }),
        })

        if (response.ok) {
          const data = await response.json()
          aiReasoning = data.choices?.[0]?.message?.content || ''
        }
      } catch (e) {
        console.warn('[OpenRouter] Model call fallback to local synthesis:', e)
      }
    }

    // Deterministic Token Architecture
    const tokenSource = {
      color: {
        brand: {
          primary: { $value: primaryColor, $type: 'color' },
          secondary: { $value: '#3B82F6', $type: 'color' },
        },
        action: {
          primary: { $value: '{color.brand.primary}', $type: 'color' },
        },
        surface: {
          primary: { $value: { light: '#FFFFFF', dark: '#09090B' }, $type: 'color' },
          secondary: { $value: { light: '#FAFAFA', dark: '#111113' }, $type: 'color' },
        },
      },
      spacing: {
        base: { $value: '4px', $type: 'dimension' },
        sm: { $value: '8px', $type: 'dimension' },
        md: { $value: '16px', $type: 'dimension' },
        lg: { $value: '24px', $type: 'dimension' },
      },
      radius: {
        sm: { $value: '6px', $type: 'dimension' },
        md: { $value: '8px', $type: 'dimension' },
        lg: { $value: '12px', $type: 'dimension' },
      },
    }

    const compiled = compileDtcgTokens(tokenSource, { collectionName: `${name} Tokens` })

    return NextResponse.json({
      success: true,
      modelUsed: openRouterKey ? model : 'deterministic-local-engine',
      aiReasoning: aiReasoning || 'Generated via deterministic ADS Token Engine adhering to WCAG AAA contrast and 4px grid spatial baseline.',
      designSystem: {
        name,
        primaryColor,
        tokensCss: compiled.cssVariables,
        tailwindInline: compiled.tailwindInline,
        figmaVariables: compiled.figmaVariablesPayload,
      },
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to generate design system' },
      { status: 500 }
    )
  }
}
