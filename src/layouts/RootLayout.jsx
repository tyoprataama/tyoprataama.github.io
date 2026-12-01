import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext.jsx'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'

const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

// Persistent shell: masthead + routed page + footer.
export default function RootLayout() {
  const location = useLocation()
  const { language } = useLanguage()

  useEffect(() => {
    document.documentElement.lang = language === 'id' ? 'id' : 'en'

    const pathname = location.pathname
    const isId = language === 'id'

    const titles = {
      home: isId
        ? 'Tyo Pratama Priyanto Putra — Ahli K3 Umum, Analisis Data & Operasional'
        : 'Tyo Pratama Priyanto Putra — Occupational Safety, Data & Operations',

      admin: 'Admin | Tyo Pratama Priyanto Putra',

      blog: isId
        ? 'Tulisan | Tyo Pratama Priyanto Putra'
        : 'Writing | Tyo Pratama Priyanto Putra',

      article: 'Tyo Pratama Priyanto Putra',

      notFound: isId
        ? '404 — Halaman Tidak Ditemukan | Tyo Pratama Priyanto Putra'
        : '404 — Page Not Found | Tyo Pratama Priyanto Putra',
    }

    const routes = [
      {
        match: (path) => path === '/' || path === import.meta.env.BASE_URL,
        title: titles.home,
        page: 'home',
      },
      {
        match: (path) =>
          path === '/admin' || path === '/admin/' || path.endsWith('/admin'),
        title: titles.admin,
        page: 'admin',
      },
      {
        match: (path) => path.endsWith('/blog'),
        title: titles.blog,
        page: 'blog',
      },
      {
        match: (path) => path.includes('/blog/'),
        title: titles.article,
        page: 'article',
      },
    ]

    const matchedRoute = routes.find((route) => route.match(pathname))

    const title = matchedRoute?.title ?? titles.notFound
    const page = matchedRoute?.page ?? 'notFound'

    document.title = title

    const canonicalUrl =
      page === 'article'
        ? `https://tyoprataama.github.io${pathname}`
        : page === 'blog'
          ? 'https://tyoprataama.github.io/blog'
          : page === 'home'
            ? 'https://tyoprataama.github.io/'
            : `https://tyoprataama.github.io${pathname}`

    const descriptions = {
      home: isId
        ? 'Portofolio resmi Tyo Pratama Priyanto Putra — Ahli K3 Umum (BNSP & Kemnaker), analis data, dan operasional di Kediri, Jawa Timur. Jelajahi profil, proyek, pengalaman, dan tulisan.'
        : 'Official portfolio of Tyo Pratama Priyanto Putra — Certified Occupational Health & Safety (AK3 Umum), data analyst, and operations professional in East Java.',

      blog: isId
        ? 'Tulisan dan esai Tyo Pratama Priyanto Putra tentang Keselamatan Kerja (K3), analisis data, teknologi, dan operasional.'
        : 'Articles and notes by Tyo Pratama Priyanto Putra on occupational safety, data analysis, technology, and operations.',
    }

    const description = descriptions[page] ?? ''

    const setMeta = (name, value, attr = 'name') => {
      let element = document.head.querySelector(`meta[${attr}="${name}"]`)

      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attr, name)
        document.head.appendChild(element)
      }

      element.setAttribute('content', value)
    }

    let canonical = document.head.querySelector('link[rel="canonical"]')

    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }

    canonical.href = canonicalUrl

    const isNoIndex = page === 'admin' || page === 'notFound'
    setMeta('robots', isNoIndex ? 'noindex, nofollow' : INDEX_ROBOTS)

    const ogType =
      page === 'home' ? 'profile' : page === 'article' ? 'article' : 'website'
    setMeta('og:type', ogType, 'property')

    if (page !== 'article' && description) {
      setMeta('description', description)
      setMeta('og:title', title, 'property')
      setMeta('og:description', description, 'property')
      setMeta('og:url', canonicalUrl, 'property')
      setMeta('twitter:title', title)
      setMeta('twitter:description', description)
    }
  }, [location.pathname, language])

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1))

      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 50)
        return
      }
    }

    window.scrollTo(0, 0)
  }, [location.pathname, location.hash])

  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}
