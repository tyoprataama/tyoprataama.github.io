import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PROJECT_ROOT = path.resolve(__dirname, '..')
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public')
const SITE_URL = 'https://tyoprataama.github.io'

const STATIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/blog', changefreq: 'weekly', priority: '0.9' },
  { path: '/finance/', changefreq: 'monthly', priority: '0.8' },
  { path: '/taniku/', changefreq: 'monthly', priority: '0.8' },
]

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function formatDate(input) {
  if (!input) return new Date().toISOString().slice(0, 10)
  const d = new Date(input)
  if (!Number.isNaN(d.getTime())) {
    return d.toISOString().slice(0, 10)
  }
  return new Date().toISOString().slice(0, 10)
}

async function loadEnvFallback() {
  let supabaseUrl = process.env.VITE_SUPABASE_URL || ''
  let supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || ''

  if (supabaseUrl && supabaseAnonKey) {
    return { supabaseUrl, supabaseAnonKey }
  }

  try {
    const envRaw = await fs.readFile(path.join(PROJECT_ROOT, '.env'), 'utf8')
    for (const line of envRaw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIndex = trimmed.indexOf('=')
      if (eqIndex === -1) continue
      const key = trimmed.slice(0, eqIndex).trim()
      let val = trimmed.slice(eqIndex + 1).trim()
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1)
      }
      if (key === 'VITE_SUPABASE_URL' && !supabaseUrl) supabaseUrl = val
      if (key === 'VITE_SUPABASE_ANON_KEY' && !supabaseAnonKey) supabaseAnonKey = val
    }
  } catch {
    // .env is optional (e.g., CI uses environment variables)
  }

  return { supabaseUrl, supabaseAnonKey }
}

async function fetchDynamicArticleEntries() {
  const { supabaseUrl, supabaseAnonKey } = await loadEnvFallback()
  if (!supabaseUrl || !supabaseAnonKey) {
    console.log('[sitemap] Supabase env not configured; writing static routes only.')
    return []
  }

  const base = supabaseUrl.replace(/\/+$/, '')
  const endpoint = `${base}/rest/v1/home_articles?select=slug,updated_at,date&order=updated_at.desc`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 6000)

  try {
    const res = await fetch(endpoint, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    })

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`)
    }

    const rows = await res.json()
    if (!Array.isArray(rows)) return []

    return rows
      .filter((row) => typeof row?.slug === 'string' && row.slug.trim().length > 0)
      .map((row) => ({
        loc: `${SITE_URL}/blog/${encodeURIComponent(row.slug.trim())}`,
        lastmod: formatDate(row.updated_at || row.date),
        changefreq: 'monthly',
        priority: '0.7',
      }))
  } catch (err) {
    console.warn(
      `[sitemap] Could not fetch dynamic articles (${err?.message || err}); continuing with static routes.`,
    )
    return []
  } finally {
    clearTimeout(timeoutId)
  }
}

function buildSitemapXml(entries) {
  const urlNodes = entries
    .map((entry) => {
      const lines = [
        '  <url>',
        `    <loc>${escapeXml(entry.loc)}</loc>`,
        entry.lastmod ? `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : null,
        entry.changefreq ? `    <changefreq>${escapeXml(entry.changefreq)}</changefreq>` : null,
        entry.priority ? `    <priority>${escapeXml(entry.priority)}</priority>` : null,
        '  </url>',
      ].filter(Boolean)
      return lines.join('\n')
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes}\n</urlset>\n`
}

async function main() {
  const today = new Date().toISOString().slice(0, 10)
  const staticEntries = STATIC_ROUTES.map((route) => ({
    loc: `${SITE_URL}${route.path}`,
    lastmod: today,
    changefreq: route.changefreq,
    priority: route.priority,
  }))

  const dynamicEntries = await fetchDynamicArticleEntries()
  const seen = new Set(staticEntries.map((e) => e.loc))
  const uniqueDynamic = dynamicEntries.filter((e) => {
    if (seen.has(e.loc)) return false
    seen.add(e.loc)
    return true
  })

  const allEntries = [...staticEntries, ...uniqueDynamic]
  const xml = buildSitemapXml(allEntries)

  await fs.mkdir(PUBLIC_DIR, { recursive: true })
  await Promise.all([
    fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), xml, 'utf8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'newsitemap.xml'), xml, 'utf8'),
  ])

  console.log(
    `[sitemap] Generated public/sitemap.xml & public/newsitemap.xml (${staticEntries.length} static + ${uniqueDynamic.length} article URLs).`,
  )
}

main().catch((err) => {
  console.error('[sitemap] Unexpected error:', err)
  process.exitCode = 1
})
