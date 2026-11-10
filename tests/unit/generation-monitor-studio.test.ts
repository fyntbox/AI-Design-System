import { describe, it } from 'node:test'
import assert from 'node:assert'
import React from 'react'
import fs from 'node:fs'
import path from 'node:path'
import {
  GenerationMonitor,
  WORKFLOW_STAGES,
} from '../../apps/web/src/components/generation/generation-monitor'

describe('Live Generation Monitor & Telemetry (Phase 5)', () => {
  it('defines 5 master workflow stages matching the multi-agent architecture', () => {
    assert.strictEqual(WORKFLOW_STAGES.length, 5)

    const expectedStageIds = [
      'strategy_blueprint',
      'parallel_foundations',
      'component_synthesis',
      'quality_validation',
      'publishing_sync',
    ]

    for (const id of expectedStageIds) {
      const stage = WORKFLOW_STAGES.find((s) => s.id === id)
      assert.ok(stage, `Workflow stage ${id} must be defined`)
      assert.ok(stage.name.length > 0, `Stage ${id} must have a name`)
      assert.ok(stage.desc.length > 0, `Stage ${id} must have a description`)
      assert.ok(
        Array.isArray(stage.agents) && stage.agents.length > 0,
        `Stage ${id} must list assigned agents`
      )
    }
  })

  it('exports GenerationMonitor component and instantiates JSX without error', () => {
    assert.strictEqual(typeof GenerationMonitor, 'function')

    const element = React.createElement(GenerationMonitor, {
      jobId: 'job_test_123',
      projectName: 'Test Design System',
      initialProgress: 25,
      onComplete: () => {},
      onCancel: () => {},
    })

    assert.ok(element, 'GenerationMonitor element instantiated successfully')
  })
})

describe('Workspace Studio Integration (Phase 6)', () => {
  it('defines ProjectOverviewPage with validation and foundation modules', () => {
    const pagePath = path.resolve(
      __dirname,
      '../../apps/web/src/app/(dashboard)/projects/[projectId]/page.tsx'
    )
    assert.ok(fs.existsSync(pagePath), 'ProjectOverviewPage must exist')

    const pageContent = fs.readFileSync(pagePath, 'utf8')
    assert.match(
      pageContent,
      /export default async function ProjectOverviewPage/,
      'Must export default async function ProjectOverviewPage'
    )
    assert.match(
      pageContent,
      /href:\s*'validation'/,
      'Must link to Validation & Quality report module'
    )
    assert.match(
      pageContent,
      /href:\s*'foundations'/,
      'Must link to Foundations module'
    )
    assert.match(
      pageContent,
      /href:\s*'components'/,
      'Must link to Components studio'
    )
    assert.match(
      pageContent,
      /href:\s*'themes'/,
      'Must link to Dual themes studio'
    )
  })

  it('verifies generation page exists for direct route deep-linking', () => {
    const genPath = path.resolve(
      __dirname,
      '../../apps/web/src/app/(dashboard)/projects/[projectId]/generation/page.tsx'
    )
    assert.ok(fs.existsSync(genPath), 'Generation page route must exist')
  })
})
