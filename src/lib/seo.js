import { resolveImageSrc } from './helpers.js'

export const SITE_URL = 'https://tyoprataama.github.io'
const NAME = 'Tyo Pratama Priyanto Putra'
const PROFILE_IMAGE = `${SITE_URL}/assets/profile.JPG`
const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
const NOINDEX_ROBOTS = 'noindex, nofollow'

// GitHub Pages serves blog.html at both /blog and /blog/.
const normalizePath = (pathname) => pathname.replace(/\/+$/, '') || '/'

export function pageMeta(pathname, language) {
  const path = normalizePath(pathname)
  const isId = language === 'id'
  const base = {
    lang: isId ? 'id' : 'en',
    url: `${SITE_URL}${path}`,
    type: 'website',
    image: PROFILE_IMAGE,
    robots: INDEX_ROBOTS,
  }

  if (path === '/') {
    return {
      ...base,
      type: 'profile',
      title: isId
        ? `${NAME} | Administrasi, Operasional, dan K3`
        : `${NAME} | Administration, Operations, and OHS`,
      description: isId
        ? `${NAME}: lulusan Ekonomi bersertifikat AK3 Umum (Kemnaker & BNSP) yang mengurus operasional usaha tani keluarga di Kediri. Terbuka untuk posisi administrasi, operasional, dan K3.`
        : `${NAME}: economics graduate with AK3 Umum certification (Kemnaker & BNSP) who runs operations for a family farm in Kediri. Open to roles in administration, operations, and OHS.`,
    }
  }
  if (path === '/blog') {
    return {
      ...base,
      title: `${isId ? 'Tulisan' : 'Writing'} | ${NAME}`,
      description: isId
        ? `Tulisan ${NAME} tentang K3, data, operasional, keuangan, serta buku dan tontonan favorit.`
        : `Writing by ${NAME} on work safety, data, operations, money, and favourite books and shows.`,
    }
  }
  // Placeholder until Article.jsx has loaded the article and applies articleMeta().
  if (path.startsWith('/blog/')) return { ...base, type: 'article', title: NAME, description: NAME }
  if (path === '/admin') {
    return { ...base, title: `Admin | ${NAME}`, description: NAME, robots: NOINDEX_ROBOTS }
  }
  return {
    ...base,
    title: `404 | ${isId ? 'Halaman Tidak Ditemukan' : 'Page Not Found'} | ${NAME}`,
    description: NAME,
    robots: NOINDEX_ROBOTS,
  }
}

export function articleMeta(article, language) {
  const isEn = language === 'en'
  const headline = isEn && article.titleEn ? article.titleEn : article.title
  const description = String(
    (isEn && article.subtitleEn) || article.subtitle || headline || `Artikel oleh ${NAME}`,
  )
    .replace(/<[^>]*>/g, '')
    .slice(0, 160)
  const url = `${SITE_URL}/blog/${encodeURIComponent(article.slug)}`
  const image = article.urlPicture
    ? new URL(resolveImageSrc(article.urlPicture), SITE_URL).href
    : PROFILE_IMAGE
  // Untranslated articles are shown in Indonesian even in English mode.
  const lang = isEn && article.bodyEn?.length ? 'en' : 'id'

  return {
    lang,
    url,
    type: 'article',
    image,
    robots: INDEX_ROBOTS,
    title: `${headline} · ${NAME}`,
    description,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          headline,
          description,
          url,
          image,
          inLanguage: lang === 'en' ? 'en-US' : 'id-ID',
          ...(article.updatedAt ? { dateModified: new Date(article.updatedAt).toISOString() } : {}),
          author: {
            '@id': `${SITE_URL}/#person`,
            '@type': 'Person',
            name: NAME,
            url: `${SITE_URL}/`,
          },
          publisher: { '@id': `${SITE_URL}/#person` },
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: isEn ? 'Home' : 'Beranda', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: isEn ? 'Writing' : 'Tulisan', item: `${SITE_URL}/blog` },
            { '@type': 'ListItem', position: 3, name: headline, item: url },
          ],
        },
      ],
    },
  }
}

// [attribute, key, value] for every <meta> tag that changes per page. All exist in index.html.
export const metaTags = (meta) => [
  ['name', 'robots', meta.robots],
  ['name', 'description', meta.description],
  ['property', 'og:type', meta.type],
  ['property', 'og:title', meta.title],
  ['property', 'og:description', meta.description],
  ['property', 'og:url', meta.url],
  ['property', 'og:image', meta.image],
  ['name', 'twitter:title', meta.title],
  ['name', 'twitter:description', meta.description],
  ['name', 'twitter:image', meta.image],
]

export function applyMeta(meta) {
  document.documentElement.lang = meta.lang
  document.title = meta.title
  document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.url)
  for (const [attr, key, value] of metaTags(meta)) {
    document.head.querySelector(`meta[${attr}="${key}"]`)?.setAttribute('content', value)
  }

  document.getElementById('article-jsonld')?.remove()
  if (meta.jsonLd) {
    const script = document.createElement('script')
    script.id = 'article-jsonld'
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify(meta.jsonLd)
    document.head.appendChild(script)
  }
}
