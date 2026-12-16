import assert from 'node:assert/strict'
import test from 'node:test'
import { readChatStream } from '../src/lib/chat-stream.ts'

test('shows partial text and preserves split UTF-8 and Markdown', async () => {
  const bytes = new TextEncoder().encode('{"delta":"**🌸"}\n{"delta":"**\\n"}\n{"done":true}\n')
  const body = new ReadableStream({
    start(controller) {
      for (const byte of bytes) controller.enqueue(Uint8Array.of(byte))
      controller.close()
    },
  })
  const updates = []
  assert.equal(await readChatStream(body, text => updates.push(text)), '**🌸**\n')
  assert.deepEqual(updates, ['**🌸', '**🌸**\n'])
})

test('rejects truncated or failed replies before saving history', async () => {
  for (const end of ['', '{"error":true}\n']) {
    const body = new Response('{"delta":"partial"}\n' + end).body
    await assert.rejects(readChatStream(body, () => {}), /chat response/)
  }
})
