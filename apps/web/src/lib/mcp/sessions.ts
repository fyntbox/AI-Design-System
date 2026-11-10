// In-memory registry of active SSE client streams across Next.js API routes
export const activeSseSessions = new Map<
  string,
  {
    controller: ReadableStreamDefaultController<Uint8Array>
    createdAt: number
  }
>()

