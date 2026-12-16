const base = (process.env.API_URL || 'http://localhost:2817/api').replace(/\/+$/, '')

// Never retry a POST automatically. A timed-out request might already have been delivered.
export async function postMessage(request: Request, endpoint: 'contact' | 'chat') {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return Response.json({ success: false, message: 'Expected JSON.' }, { status: 415 })
  }

  const headers = new Headers({ 'Content-Type': 'application/json' })
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) headers.set('x-forwarded-for', forwardedFor)

  try {
    const result = await fetch(`${base}/${endpoint}`, {
      method: 'POST',
      headers,
      body: await request.text(),
      signal: endpoint === 'chat'
        ? AbortSignal.any([request.signal, AbortSignal.timeout(65_000)])
        : AbortSignal.timeout(12_000),
    })
    if (endpoint === 'chat' && result.ok && result.headers.get('content-type')?.startsWith('application/x-ndjson')) {
      return new Response(result.body, { headers: {
        'Content-Type': 'application/x-ndjson',
        'Cache-Control': 'no-store, no-transform',
        'X-Accel-Buffering': 'no',
      } })
    }
    if (result.status < 500) {
      return Response.json(await result.json(), { status: result.status })
    }
  } catch {
    // Offer the same recovery for an unreachable service and an invalid gateway response.
  }
  return Response.json({ success: false, message: 'Service unavailable', offline: true })
}
