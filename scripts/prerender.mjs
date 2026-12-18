// Runs after `vite build`. GitHub Pages has no SPA fallback with status 200, so every public
// route needs its own HTML file or Google sees a 404. Also writes sitemap.xml from the same list.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

process.env.NODE_ENV = 'production'
const { createServer } = await import('vite')

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// JSON inside <script>: "<" must not be able to close the tag.
const inlineJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c')

// Every replacement must hit, otherwise a page would silently ship with the homepage's metadata.
const replace = (html, pattern, value) => {
  assert.match(html, pattern)
  return html.replace(pattern, () => value)
}

function buildPage(template, meta, tags, body, data) {
  let html = replace(template, /<html lang="[^"]*"/, `<html lang="${meta.lang}"`)
  html = replace(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
  html = replace(
    html,
    /<link rel="canonical"[^>]*>/,
    `<link rel="canonical" href="${escapeHtml(meta.url)}" />`,
  )
  for (const [attr, key, value] of tags) {
    html = replace(
      html,
      new RegExp(`<meta ${attr}="${key}"[^>]*>`),
      `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`,
    )
  }
  if (meta.jsonLd) {
    html = replace(
      html,
      /<\/head>/,
      `<script id="article-jsonld" type="application/ld+json">${inlineJson(meta.jsonLd)}</script>\n</head>`,
    )
  }
  return replace(
    html,
    /<div id="root"><\/div>/,
    `<div id="root">${body}</div>\n<script>window.__INITIAL_DATA__=${inlineJson(data)}</script>`,
  )
}

// Lists only need the excerpt, so keep the first paragraph instead of 200 KB of article bodies.
const excerptOnly = (blocks) => {
  const first = blocks.find((block) => block.type === 'paragraph')
  return first ? [{ ...first, text: first.text.slice(0, 200) }] : []
}

const vite = await createServer({
  mode: 'production',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
})

try {
  const app = await vite.ssrLoadModule('/src/entry-server.jsx')
  const [articles, content, projects, experiences] = await Promise.all([
    app.fetchArticles(),
    app.fetchHomeContent(),
    app.fetchProjects({ includeHidden: false }),
    app.fetchExperiences({ includeHidden: false }),
  ])
  assert(articles.length, 'Supabase returned no articles; refusing to publish an empty blog.')

  const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8')
  const summaries = articles.map((a) => ({
    ...a,
    body: excerptOnly(a.body),
    bodyEn: excerptOnly(a.bodyEn),
  }))
  const lastUpdated = articles.map((a) => a.updatedAt).sort().at(-1)

  const pages = [
    {
      files: ['index.html'],
      meta: app.pageMeta('/', 'en'),
      data: { content, projects, experiences, articles: summaries },
      lastmod: lastUpdated,
    },
    {
      files: ['blog.html', 'blog/index.html'],
      meta: app.pageMeta('/blog', 'en'),
      data: { articles: summaries },
      lastmod: lastUpdated,
    },
    ...articles.map((article) => ({
      files: [`blog/${article.slug}.html`],
      meta: app.articleMeta(article, 'en'),
      data: { article, articles: summaries },
      lastmod: article.updatedAt,
    })),
  ]

  // Unknown and not-yet-prerendered URLs get the empty shell; React Router takes it from there.
  await fs.writeFile(path.join(DIST, '404.html'), template)

  for (const { files, meta, data } of pages) {
    const body = await app.render(meta.url, data)
    assert(body.includes('<h1'), `No <h1> rendered for ${meta.url}`)
    const html = buildPage(template, meta, app.metaTags(meta), body, data)
    for (const file of files) {
      const target = path.join(DIST, file)
      assert(target.startsWith(DIST), `Unsafe slug: ${file}`)
      await fs.mkdir(path.dirname(target), { recursive: true })
      await fs.writeFile(target, html)
    }
  }

  // The two apps live in their own repositories on the same domain.
  const urls = [
    ...pages.map(({ meta, lastmod }) => ({ loc: meta.url, lastmod })),
    { loc: `${app.SITE_URL}/finance/` },
    { loc: `${app.SITE_URL}/taniku/` },
  ]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ loc, lastmod }) =>
      `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n${lastmod ? `    <lastmod>${lastmod.slice(0, 10)}</lastmod>\n` : ''}  </url>`,
  )
  .join('\n')}
</urlset>
`
  await fs.writeFile(path.join(DIST, 'sitemap.xml'), sitemap)
  console.log(`[prerender] ${pages.length} pages, ${urls.length} sitemap URLs.`)
} finally {
  await vite.close()
}
process.exit(0)
