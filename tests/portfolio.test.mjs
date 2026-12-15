import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { cp, mkdtemp, realpath, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { basename, dirname, join } from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'

const tests = await realpath(fileURLToPath(new URL('.', import.meta.url)))
const root = dirname(tests)
const host = '127.0.0.1'
const project = {
  id: 41, title: 'Test Project', description: 'A project supplied by the API.',
  content: '## Studio notes\n\nMarkdown supplied by the backend.',
  tags: ['Unity', 'C#'], thumbnail: '/uploads/test.svg', screenshots: [],
  links: [{ type: 'github', url: 'https://github.com/rillToMe' }],
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-02-01T00:00:00Z',
}
const fixtures = {
  '/api/projects': [project],
  '/api/projects/41': project,
  '/api/certificates': [{
    id: 12, title: 'Test Certificate', provider: 'Test Academy', issue_date: '2024-10-13',
    thumbnail: null, credential_url: null, pdf_file: '/archive/python-fundamental.pdf',
    created_at: '2024-10-13T00:00:00Z',
  }],
  '/api/journey': [],
  '/api/stats': [],
}
const submissions = []
let offline = false
const backend = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost')
  if (req.method === 'POST') {
    const parts = []
    for await (const chunk of req) parts.push(chunk)
    submissions.push({ pathname, body: Buffer.concat(parts).toString() })
  }
  res.setHeader('Content-Type', 'application/json')
  if (offline) return res.writeHead(503).end('{"success":false}')
  if (pathname === '/api/contact') return res.end('{"success":true}')
  if (pathname === '/api/chat') return res.end('{"success":true,"reply":"Local reply"}')
  if (pathname === '/api/github/activity') return res.end('{"events":[],"user":{},"repos":[]}')
  if (pathname === '/api/xp') return res.end('{"success":true,"total_xp":122}')
  if (pathname === '/uploads/test.svg') {
    res.setHeader('Content-Type', 'image/svg+xml')
    return res.end('<svg xmlns="http://www.w3.org/2000/svg"/>')
  }
  if (!Object.hasOwn(fixtures, pathname)) return res.writeHead(404).end('{"success":false}')
  res.end(JSON.stringify({ success: true, data: fixtures[pathname] }))
})

let sandbox
let next
let origin
let log = ''

async function listen(server) {
  server.listen(0, host)
  await once(server, 'listening')
  return server.address().port
}

before(async () => {
  // Keep generated types, config changes and the Next cache confined to this run.
  // Dependencies resolve from the parent app. No .env files are copied.
  sandbox = await mkdtemp(join(tests, 'portfolio-'))
  for (const item of ['app', 'src', 'public', 'package.json', 'tsconfig.json', 'next.config.ts', 'postcss.config.mjs']) {
    await cp(join(root, item), join(sandbox, item), { recursive: true })
  }
  const apiPort = await listen(backend)
  const reservation = createServer()
  const port = await listen(reservation)
  await new Promise(resolve => reservation.close(resolve))
  origin = 'http://' + host + ':' + port
  next = spawn(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'dev', '--hostname', host, '--port', String(port)], {
    cwd: sandbox,
    env: { ...process.env, API_URL: 'http://' + host + ':' + apiPort + '/api', NEXT_TELEMETRY_DISABLED: '1' },
    stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
  })
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Server startup timed out\n' + log)), 60_000)
    function capture(data) {
      log = (log + data.toString()).slice(-5000)
      if (log.includes('Ready in')) {
        clearTimeout(timeout)
        resolve()
      }
    }
    next.stdout.on('data', capture)
    next.stderr.on('data', capture)
    next.once('error', error => { clearTimeout(timeout); reject(error) })
    next.once('exit', code => { clearTimeout(timeout); reject(new Error('Next exited ' + code + '\n' + log)) })
  })
})

after(async () => {
  try {
    if (next?.pid && next.exitCode === null && next.signalCode === null) {
      const exited = once(next, 'exit')
      if (process.platform === 'win32') {
        execFileSync('taskkill', ['/PID', String(next.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
      } else next.kill('SIGTERM')
      await exited
    }
  } finally {
    backend.closeAllConnections()
    if (backend.listening) await new Promise(resolve => backend.close(resolve))
    if (sandbox) {
      const target = await realpath(sandbox)
      assert.equal(target, sandbox)
      assert.equal(dirname(target), tests)
      assert.match(basename(target), /^portfolio-[a-z0-9]{6}$/i)
      await rm(target, { recursive: true, maxRetries: 8, retryDelay: 200 })
    }
  }
})

function request(path, options) {
  return fetch(origin + path, {
    redirect: 'manual', signal: AbortSignal.timeout(90_000),
    headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'Googlebot' },
    ...options,
  })
}

async function page(path) {
  const response = await request(path)
  const text = await response.text()
  assert.equal(response.status, 200, path + '\n' + log)
  return text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
}

// Exercise the failure path before any successful API responses can be cached.
test('the archive, journey and local certificate remain usable during an outage', async () => {
  offline = true
  try {
    const html = await page('/')
    assert.match(html, /href="\/projects\/museum-pdri"/)
    assert.match(html, /PT Punca Media Digitala/)
    assert.match(html, /Python Fundamental/)
    assert.match(await page('/projects/museum-pdri'), /Museum PDRI/)
    const pdf = await request('/archive/python-fundamental.pdf')
    assert.equal(pdf.status, 200)
    assert.match(pdf.headers.get('content-type'), /application\/pdf/)
    assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString(), '%PDF-')
  } finally {
    offline = false
  }
})

test('the home page renders backend content and crawlable links before hydration', async () => {
  const html = await page('/')
  assert.match(html, /Test Project/)
  assert.match(html, /href="\/projects\/test-project"/)
  assert.match(html, /Test Certificate/)
  assert.match(html, /href="\/cv\.pdf"/)
})

test('project pages render the API briefing with a canonical URL and legacy redirects', async () => {
  const html = await page('/projects/test-project')
  assert.match(html, /Studio notes/)
  assert.match(html, /Markdown supplied by the backend/)
  assert.match(html, /rel="canonical" href="https:\/\/ditdev\.kyuzenstudio\.com\/projects\/test-project"/)
  assert.match(html, /src="\/uploads\/test\.svg"/)
  assert.match(await page('/uploads/test.svg'), /<svg/)
  const legacy = await request('/projects/41')
  assert.equal(legacy.status, 308)
  assert.equal(new URL(legacy.headers.get('location'), origin).pathname, '/projects/test-project')
  assert.equal((await request('/projects/unknown-project')).status, 404)
})

test('sitemap lists the public project while admin routes stay out of search indexes', async () => {
  const sitemap = await page('/sitemap.xml')
  assert.match(sitemap, /<loc>https:\/\/ditdev\.kyuzenstudio\.com\/projects\/test-project<\/loc>/)
  assert.doesNotMatch(sitemap, /\/admin/)
  assert.match(await page('/robots.txt'), /Disallow: \/admin/)
  const before = submissions.length
  for (const path of ['/admin', '/admin/projects']) {
    const response = await request(path)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow')
    assert.match(await response.text(), /name="robots" content="noindex, nofollow"/)
  }
  assert.equal(submissions.length, before)
})

for (const [path, payload] of [
  ['/api/contact', { name: 'Test', email: 'test@example.org', message: 'Local test' }],
  ['/api/chat', { currentSection: 'contact', messages: [{ role: 'user', content: 'Test question' }] }],
]) {
  test(path + ' forwards JSON once, rejects wrong formats and reports outages', async () => {
    const start = submissions.length
    const post = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
    const success = await request(path, post)
    assert.equal(success.status, 200)
    const data = await success.json()
    assert.equal(data.success, true)
    if (path === '/api/chat') assert.equal(data.reply, 'Local reply')
    assert.deepEqual(submissions.slice(start), [{ pathname: path, body: post.body }])
    const rejected = await request(path, { method: 'POST', body: 'wrong format' })
    assert.equal(rejected.status, 415)
    assert.equal(submissions.length, start + 1)
    offline = true
    try {
      const failed = await (await request(path, post)).json()
      assert.equal(failed.success, false)
      assert.equal(failed.offline, true)
      assert.equal(submissions.length, start + 2)
    } finally {
      offline = false
    }
  })
}
