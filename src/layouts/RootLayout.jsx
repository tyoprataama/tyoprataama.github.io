import { useEffect, useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext.jsx'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { applyMeta, pageMeta } from '../lib/seo.js'
import { useJoinPresence } from '../lib/presence.js'

// Persistent shell: masthead + routed page + footer.
export default function RootLayout() {
  const location = useLocation()
  const { language } = useLanguage()
  useJoinPresence(!location.pathname.startsWith('/admin')) // the owner in the admin is not a visitor

  // Layout effect: runs before Article's own effect, which overrides this with articleMeta().
  useLayoutEffect(() => {
    applyMeta(pageMeta(location.pathname, language))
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
