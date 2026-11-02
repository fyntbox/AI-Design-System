import { activeJobs } from '@/lib/job-store'

export const dynamic = 'force-dynamic'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      let isDone = false
      let attempts = 0

      const checkInterval = setInterval(() => {
        attempts++
        const job = activeJobs.get(id)

        if (job) {
          const payload = JSON.stringify({
            stage: job.stage,
            progress: job.progress,
            message: job.message,
            status: job.status,
            output: job.status === 'COMPLETED' ? job.output : undefined,
          })

          controller.enqueue(encoder.encode(`data: ${payload}\n\n`))

          if (job.status === 'COMPLETED' || job.status === 'FAILED' || attempts > 120) {
            clearInterval(checkInterval)
            controller.close()
            isDone = true
          }
        } else if (attempts > 30) {
          clearInterval(checkInterval)
          controller.close()
        }
      }, 500)

      req.signal.addEventListener('abort', () => {
        clearInterval(checkInterval)
      })
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  })
}
