import type { AgentDefinition, AgentExecutionRequest, AgentExecutionResult } from '../orchestration/agent-contracts'
import type { ComponentSpecification, DesignSystemSpecification } from '@ds-os/design-core'
import { generateReactComponent, generateReactComponentSuite } from '@ds-os/code-generator'

export interface CodeGeneratorInput {
  components: ComponentSpecification[]
  spec?: DesignSystemSpecification
  framework?: string
}

export interface GeneratedCodeBundle {
  files: Array<{
    fileName: string
    code: string
  }>
  barrelIndex: string
}

export class CodeGeneratorAgent implements AgentDefinition<CodeGeneratorInput, GeneratedCodeBundle> {
  public agentId = 'CodeGenerator'
  public name = 'Code Generator Agent'
  public description = 'Generates production React 19 + TypeScript + Tailwind v4 component source code'
  public requiredInputs = ['components']
  public outputArtifactType = 'code.react'
  public timeoutMs = 25000
  public retryCount = 2

  public async execute(
    request: AgentExecutionRequest<CodeGeneratorInput>
  ): Promise<AgentExecutionResult<GeneratedCodeBundle>> {
    const start = Date.now()
    const components = request.input?.components || []
    const dummySpec: DesignSystemSpecification = request.input?.spec || ({
      name: 'Design System',
      version: '1.0.0',
      description: 'System',
      framework: 'react',
      platform: 'web',
      mode: ['light', 'dark'],
      foundations: {} as any,
      themes: { light: {} as any },
      components,
    } as any)

    const suite = generateReactComponentSuite(dummySpec)
    const files: Array<{ fileName: string; code: string }> = []

    for (const [fileName, code] of Object.entries(suite)) {
      if (fileName !== 'index.ts') {
        files.push({ fileName, code })
      }
    }

    const barrelIndex = suite['index.ts'] || ''

    return {
      executionId: request.executionId,
      agentId: this.agentId,
      status: 'completed',
      output: {
        files,
        barrelIndex,
      },
      modelMetadata: {
        provider: 'deterministic-code-generator',
        model: 'react-tailwind-compiler',
        latencyMs: Date.now() - start,
      },
    }
  }
}

export const codeGeneratorAgent = new CodeGeneratorAgent()
