export async function readChatStream(body: ReadableStream<Uint8Array>, update: (text: string) => void) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let reply = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) throw new Error('Incomplete chat response')
      const lines = (buffer + decoder.decode(value, { stream: true })).split('\n')
      buffer = lines.pop()!
      for (const line of lines) {
        const event = JSON.parse(line)
        if (event.done === true && reply.trim()) return reply
        if (typeof event.delta !== 'string') throw new Error('Invalid chat response')
        reply += event.delta
      }
      if (lines.length) update(reply)
    }
  } finally {
    await reader.cancel()
  }
}
