import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { generateFoundationSystem } from '@ds-os/ai-engine'
import { validateDesignSystem } from '@ds-os/design-validators'

describe('orchestrator-pipeline', () => {
  test('executes multi-stage foundation generation and returns valid spec', async () => {
    const progressLog: string[] = []

    const res = await generateFoundationSystem({
      projectName: 'Test Apex System',
      description: 'A modern SaaS dashboard with neutral slate and vibrant cyan accent.',
      framework: 'react',
      platform: 'web',
      onProgress: (stage, progress, message) => {
        progressLog.push(`${stage}:${progress}`)
      },
    })

    assert.ok(res.data)
    assert.equal(res.data.name, 'Test Apex System')
    assert.equal(res.data.version, '1.0.0')

    // Foundations validation
    assert.ok(res.data.foundations.colors.neutral['50'])
    assert.ok(res.data.foundations.colors.neutral['900'])
    assert.ok(res.data.foundations.colors.brand.primary['600'])
    assert.ok(res.data.foundations.spacing.scale['4'])
    assert.ok(res.data.themes.light.action.primary)
    assert.ok(res.data.themes.dark.action.primary)

    // Full deterministic validation pass
    const validation = validateDesignSystem(res.data)
    assert.equal(validation.valid, true)
    assert.equal(validation.schemaErrors.length, 0)
    assert.equal(validation.namingErrors.length, 0)

    // Progress reporting verification
    assert.ok(progressLog.length > 0)
    assert.ok(progressLog[progressLog.length - 1]?.startsWith('completed:100'))
  })
})

