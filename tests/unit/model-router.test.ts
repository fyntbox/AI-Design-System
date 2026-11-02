import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { resolveModel, AI_MODELS, DEFAULT_AI_MODELS } from '@ds-os/ai-model-router'

describe('ai-model-router', () => {
  test('resolves default models according to PRD §3.1', () => {
    assert.equal(DEFAULT_AI_MODELS.design, 'moonshotai/kimi-k2.6')
    assert.equal(DEFAULT_AI_MODELS.components, 'deepseek/deepseek-v4.1-flash')
    assert.equal(DEFAULT_AI_MODELS.fast, 'z-ai/glm-5.3-flash')
  })

  test('resolves models dynamically through AI_MODELS getters', () => {
    assert.equal(AI_MODELS.design, 'moonshotai/kimi-k2.6')
    assert.equal(AI_MODELS.components, 'deepseek/deepseek-v4.1-flash')
    assert.equal(AI_MODELS.fast, 'z-ai/glm-5.3-flash')
  })

  test('respects environment variable overrides', () => {
    const originalEnv = process.env.AI_MODEL_DESIGN
    try {
      process.env.AI_MODEL_DESIGN = 'custom/test-model-v1'
      assert.equal(resolveModel('design'), 'custom/test-model-v1')
    } finally {
      process.env.AI_MODEL_DESIGN = originalEnv
    }
  })
})

