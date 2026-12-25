const { readFile, readdir } = require('node:fs/promises')
const { createServer } = require('node:http')
const { join, resolve } = require('node:path')

const designsDir = resolve('.hidden/designs')
const pagePath = join(__dirname, '..', 'assets', 'page.html')
const port = Number(process.env.PORT ?? 3000)

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }
  return value.replace(/[&<>]/g, (character) => entities[character])
}

function readMetadata(html) {
  const scripts = /<!--[\s\S]*?-->|<script(?=[\s/>])((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/script\s*>/gi
  for (const [, attributes, content] of html.matchAll(scripts)) {
    if (attributes === undefined) continue

    const values = new Map()
    const attributePattern = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
    for (const [, name, doubleQuoted, singleQuoted, unquoted] of attributes.matchAll(attributePattern)) {
      const key = name.toLowerCase()
      if (!values.has(key)) values.set(key, doubleQuoted ?? singleQuoted ?? unquoted ?? '')
    }
    if (values.get('id') !== 'design-metadata' || values.get('type')?.trim().toLowerCase() !== 'application/json') continue

    try {
      const metadata = JSON.parse(content)
      if (metadata && typeof metadata === 'object' && !Array.isArray(metadata)) return { metadata }
      return { notice: 'Invalid design metadata' }
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error
      return { notice: 'Invalid metadata JSON' }
    }
  }
  return { notice: 'No metadata' }
}

function renderDesignItem(design, route, { metadata, notice }) {
  const title = (typeof metadata?.title === 'string' && metadata.title.trim()) || design.id
  const summary = [`Iteration ${design.iteration}`]
  if (title !== design.id) summary.unshift(design.id)
  if (Array.isArray(metadata?.variations)) {
    const count = metadata.variations.length
    summary.push(`${count} ${count === 1 ? 'variation' : 'variations'}`)
  }
  const groups = Array.isArray(metadata?.metavariations)
    ? metadata.metavariations.flatMap((group) =>
        typeof group?.name === 'string' && group.name.trim() ? [group.name.trim()] : [])
    : []
  const detail = groups.length ? groups.join(', ') : notice
  return `<li>
    <a class="design-title" href="/${encodeURIComponent(route)}">${escapeHtml(title)}</a>
    <small>${escapeHtml(summary.join(' · '))}</small>
    ${detail ? `<small>${escapeHtml(detail)}</small>` : ''}
  </li>`
}

function renderIndex(items) {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Designs</title>
<style>
  :root { color-scheme: light dark; }
  body { max-width: 46rem; margin: 3rem auto; padding: 0 1.25rem; font: 1rem/1.5 system-ui, sans-serif; }
  header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
  h1 { margin: 0; font-size: 1.5rem; }
  button { font: inherit; cursor: pointer; }
  ul { list-style: none; padding: 0; }
  li { border-top: 1px solid #8886; padding: .85rem 0; overflow-wrap: anywhere; }
  .design-title { color: inherit; font-weight: 650; }
  li small { display: block; margin-top: .2rem; color: light-dark(#555, #bbb); }
</style>
<script>
  try {
    const theme = localStorage.getItem('iterate-design-theme')
    if (theme === 'light' || theme === 'dark') document.documentElement.style.colorScheme = theme
  } catch {}
</script>
<main>
  <header><h1>Designs</h1><button type="button" id="theme">Toggle light/dark</button></header>
  ${items.length ? `<ul>${items.join('\n')}</ul>` : '<p>No designs in <code>.hidden/designs</code>.</p>'}
</main>
<script>
  document.getElementById('theme').onclick = () => {
    const style = document.documentElement.style
    const current = style.colorScheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    style.colorScheme = current === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('iterate-design-theme', style.colorScheme) } catch {}
  }
</script>
</html>`
}

async function listDesigns() {
  try {
    const entries = await readdir(designsDir, { withFileTypes: true })
    const designs = []
    for (const entry of entries) {
      if (!entry.isFile()) continue
      const match = /^(.+)-([1-9]\d*)\.html$/.exec(entry.name)
      if (!match) continue
      const [, id, number] = match
      const iteration = Number(number)
      if (!Number.isSafeInteger(iteration)) continue
      designs.push({ id, iteration, filename: entry.name, slug: entry.name.slice(0, -5) })
    }
    return designs.sort((a, b) => a.id.localeCompare(b.id) || a.iteration - b.iteration)
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

async function renderDesign(design, iterations) {
  const [page, content] = await Promise.all([
    readFile(pagePath, 'utf8'),
    readFile(join(designsDir, design.filename), 'utf8'),
  ])
  const options = iterations.map(({ slug, iteration }) =>
    `<option value="/${encodeURIComponent(slug)}"${slug === design.slug ? ' selected' : ''}>Iteration ${iteration}</option>`)
  const slots = { DESIGN_CONTENT: content, ITERATION_OPTIONS: options.join('\n        ') }
  return page.replace(/<!-- (DESIGN_CONTENT|ITERATION_OPTIONS) -->/g, (_, slot) => slots[slot])
}

const server = createServer(async (request, response) => {
  function send(status, body, type = 'text/plain') {
    response.writeHead(status, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' })
    response.end(request.method === 'HEAD' ? undefined : body)
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD')
    return send(405, 'Method not allowed')
  }

  let pathname
  try {
    pathname = decodeURIComponent(request.url.split('?')[0])
  } catch {
    return send(400, 'Invalid URL')
  }

  try {
    const designs = await listDesigns()
    const latestById = new Map(designs.map((design) => [design.id, design]))
    if (pathname === '/') {
      const items = []
      for (const design of latestById.values()) {
        try {
          const metadata = readMetadata(await readFile(join(designsDir, design.filename), 'utf8'))
          const route = designs.some(({ slug }) => slug === design.id) ? design.slug : design.id
          items.push(renderDesignItem(design, route, metadata))
        } catch (error) {
          if (error.code !== 'ENOENT') throw error
        }
      }
      return send(200, renderIndex(items), 'text/html')
    }

    if (!pathname.startsWith('/')) return send(404, 'Design not found')
    const slug = pathname.slice(1)
    const design = designs.find((item) => item.slug === slug) ?? latestById.get(slug)
    if (!design) return send(404, 'Design not found')
    const iterations = designs.filter(({ id }) => id === design.id)
    return send(200, await renderDesign(design, iterations), 'text/html')
  } catch (error) {
    if (error.code === 'ENOENT' && error.path !== pagePath) return send(404, 'Design not found')
    console.error(error)
    return send(500, 'Could not read designs')
  }
})

server.listen(port, '127.0.0.1', () => {
  console.log(`Designs at http://127.0.0.1:${server.address().port}/`)
})
