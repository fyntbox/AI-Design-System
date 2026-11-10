import { test, describe } from 'node:test'
import assert from 'node:assert'
import {
  MemoryAsyncJobQueue,
  GenerationHandler,
  ValidationHandler,
  ExportHandler,
  type JobRecord,
} from '../../apps/worker/src/index.js'
import { assembleDeterministicSpecification } from '@dso/generation-engine'

describe('Phase 8 — Background Worker Architecture', () => {
  describe('MemoryAsyncJobQueue (Zero-Redis Runner)', () => {
    test('enqueues jobs with priority, idempotency key, and initial status', async () => {
      const queue = new MemoryAsyncJobQueue()
      const job = await queue.enqueue(
        'generation.task',
        'proj_123',
        { prompt: 'Build design system' },
        { priority: 'high', idempotencyKey: 'idem_key_001' }
      )

      assert.ok(job.id)
      assert.strictEqual(job.type, 'generation.task')
      assert.strictEqual(job.projectId, 'proj_123')
      assert.strictEqual(job.status, 'PENDING')
      assert.strictEqual(job.priority, 'high')
      assert.strictEqual(job.progress.stage, 'QUEUED')
    })

    test('enforces idempotency: deduplicates job when same idempotencyKey is used', async () => {
      const queue = new MemoryAsyncJobQueue()
      const job1 = await queue.enqueue(
        'generation.task',
        'proj_123',
        { prompt: 'Task A' },
        { idempotencyKey: 'idem_unique_42' }
      )

      const job2 = await queue.enqueue(
        'generation.task',
        'proj_123',
        { prompt: 'Task B' },
        { idempotencyKey: 'idem_unique_42' }
      )

      assert.strictEqual(job1.id, job2.id)
    })

    test('atomically claims pending jobs and transitions status to RUNNING', async () => {
      const queue = new MemoryAsyncJobQueue()
      await queue.enqueue('generation.task', 'proj_abc', { prompt: 'First' })

      const claimed = await queue.claimNext()
      assert.ok(claimed)
      assert.strictEqual(claimed?.status, 'RUNNING')
      assert.strictEqual(claimed?.attempts, 1)

      // No second pending job
      const secondClaim = await queue.claimNext()
      assert.strictEqual(secondClaim, null)
    })

    test('updates progress and emits progress events', async () => {
      const queue = new MemoryAsyncJobQueue()
      const job = await queue.enqueue('validation.task', 'proj_abc', {})
      await queue.claimNext()

      let emittedProgress: any = null
      queue.on('progress', (data) => {
        emittedProgress = data
      })

      await queue.updateProgress(job.id, {
        stage: 'INSPECTING_TOKENS',
        percentage: 50,
        message: 'Tokens checked',
      })

      const updated = await queue.getJob(job.id)
      assert.strictEqual(updated?.progress.stage, 'INSPECTING_TOKENS')
      assert.strictEqual(updated?.progress.percentage, 50)
      assert.ok(emittedProgress)
      assert.strictEqual(emittedProgress.progress.percentage, 50)
    })

    test('completes and cancels jobs safely', async () => {
      const queue = new MemoryAsyncJobQueue()
      const job1 = await queue.enqueue('export.task', 'proj_1', {})
      await queue.claimNext()
      await queue.completeJob(job1.id, { success: true })

      const completed = await queue.getJob(job1.id)
      assert.strictEqual(completed?.status, 'COMPLETED')
      assert.strictEqual(completed?.progress.percentage, 100)

      const job2 = await queue.enqueue('export.task', 'proj_2', {})
      const cancelled = await queue.cancelJob(job2.id)
      assert.strictEqual(cancelled, true)

      const cancelledJob = await queue.getJob(job2.id)
      assert.strictEqual(cancelledJob?.status, 'CANCELLED')
    })
  })

  describe('Specialized Worker Handlers', () => {
    test('GenerationHandler executes end-to-end pipeline and emits progress', async () => {
      const queue = new MemoryAsyncJobQueue()
      const handler = new GenerationHandler()

      const job = await queue.enqueue('generation.task', 'proj_gen_test', {
        projectId: 'proj_gen_test',
        prompt: 'Build clean fintech design system',
        brandAnchors: { primaryHex: '#635BFF' },
      })

      const claimed = await queue.claimNext()
      assert.ok(claimed)

      const result = await handler.handle(claimed as JobRecord, queue)
      assert.ok(result)
      assert.strictEqual(result.projectId, 'proj_gen_test')
      assert.ok(result.specification)
      assert.ok(result.qualityScore >= 80)

      const finished = await queue.getJob(job.id)
      assert.strictEqual(finished?.status, 'COMPLETED')
    })

    test('ValidationHandler runs 4-layer review and completes job', async () => {
      const queue = new MemoryAsyncJobQueue()
      const handler = new ValidationHandler()
      const spec = assembleDeterministicSpecification({ name: 'ValidationWorkerTest' })

      const job = await queue.enqueue('validation.task', 'proj_val_test', {
        projectId: 'proj_val_test',
        specification: spec,
      })

      const claimed = await queue.claimNext()
      const report = await handler.handle(claimed as JobRecord, queue)

      assert.ok(report)
      assert.ok(report.overallScore >= 80)
      assert.strictEqual(report.reviewerFindings.length, 4)

      const finished = await queue.getJob(job.id)
      assert.strictEqual(finished?.status, 'COMPLETED')
    })

    test('ExportHandler packages documentation bundle into ZIP archive', async () => {
      const queue = new MemoryAsyncJobQueue()
      const handler = new ExportHandler()
      const spec = assembleDeterministicSpecification({ name: 'ExportWorkerTest' })

      const job = await queue.enqueue('export.task', 'proj_exp_test', {
        projectId: 'proj_exp_test',
        specification: spec,
      })

      const claimed = await queue.claimNext()
      const result = await handler.handle(claimed as JobRecord, queue)

      assert.ok(result)
      assert.ok(result.fileCount > 0)
      assert.ok(result.byteLength > 100)
      assert.ok(result.files.includes('docs/STYLE_GUIDE.md'))

      const finished = await queue.getJob(job.id)
      assert.strictEqual(finished?.status, 'COMPLETED')
    })
  })
})

