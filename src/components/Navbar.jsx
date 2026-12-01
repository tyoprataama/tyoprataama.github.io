import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import ThemeToggle from './ThemeToggle.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import usaFlag from '/assets/usa.png'

const sections = [
  { id: 'about', label: 'About', labelId: 'Tentang' },
  { id: 'work', label: 'Work', labelId: 'Pekerjaan' },
  { id: 'experience', label: 'Experience', labelId: 'Pengalaman' },
]

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const { language, setLanguage } = useLanguage()
  const isId = language === 'id'
  const isHome = location.pathname === '/' || location.pathname === import.meta.env.BASE_URL
  const isBlog = location.pathname.includes('/blog')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!isHome) {
      setActiveSection('')
      return undefined
    }

    const sectionIds = ['about', 'work', 'experience', 'contact']
    const handleScrollSpy = () => {
      const triggerY = window.scrollY + 200
      let current = ''
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= triggerY) {
          current = id
        }
      }
      setActiveSection(current)
    }

    window.addEventListener('scroll', handleScrollSpy, { passive: true })
    handleScrollSpy()
    return () => window.removeEventListener('scroll', handleScrollSpy)
  }, [isHome])

  useEffect(() => {
    if (!mobileOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const goToSection = (id) => (e) => {
    e.preventDefault()
    setMobileOpen(false)
    if (!isHome) {
      navigate('/#' + id)
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <header className={`mast${scrolled ? ' scrolled' : ''}`}>
      <div className="mast-inner">
        <Link
          to="/"
          className="brand"
          onClick={() => {
            setMobileOpen(false)
            if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          {/* <span className="brand-mark" aria-hidden="true" /> */}
          <span>
            ty<em>0oo</em>.
          </span>
        </Link>

        <nav className="nav-links" aria-label={isId ? 'Navigasi utama' : 'Primary navigation'}>
          {sections.map((s) => (
            <a
              key={s.id}
              className={`navlink${isHome && activeSection === s.id ? ' active' : ''}`}
              href={'/#' + s.id}
              onClick={goToSection(s.id)}
            >
              {isId ? s.labelId : s.label}
            </a>
          ))}
          <Link className={`navlink${isBlog ? ' active' : ''}`} to="/blog">
            {isId ? 'Tulisan' : 'Writing'}
          </Link>
        </nav>

        <div className="nav-controls">
          <button
            type="button"
            className={`language-toggle ${language === 'en' ? 'is-english' : 'is-indonesian'}`}
            aria-label={isId ? 'Switch language to English' : 'Ganti bahasa ke Indonesia'}
            title={isId ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}
            onClick={() => setLanguage(isId ? 'en' : 'id')}
          >
            <span className="language-toggle-track">
              <span className="language-toggle-thumb">
                {isId ? (
                  <span className="language-toggle-flag flag-indonesia" aria-hidden="true" />
                ) : (
                  <img className="language-toggle-flag" src={usaFlag} alt="" />
                )}
              </span>
            </span>
            <span className="language-code">{isId ? 'ID' : 'EN'}</span>
          </button>

          <ThemeToggle />

          <a href="/#contact" onClick={goToSection('contact')} className="nav-cta-pill">
            <span>{isId ? 'Kontak' : 'Contact'}</span>
            <span aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            className="menu-btn"
            aria-label={mobileOpen ? (isId ? 'Tutup menu' : 'Close menu') : (isId ? 'Buka menu' : 'Open menu')}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 8h16M4 16h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="mobile-nav-sheet" aria-label={isId ? 'Menu seluler' : 'Mobile menu'}>
          {sections.map((s) => (
            <a
              key={s.id}
              className={isHome && activeSection === s.id ? 'active' : ''}
              href={'/#' + s.id}
              onClick={goToSection(s.id)}
            >
              <span>{isId ? s.labelId : s.label}</span>
              <span aria-hidden="true">→</span>
            </a>
          ))}
          <Link
            className={isBlog ? 'active' : ''}
            to="/blog"
            onClick={() => setMobileOpen(false)}
          >
            <span>{isId ? 'Tulisan' : 'Writing'}</span>
            <span aria-hidden="true">→</span>
          </Link>
          <a href="/#contact" onClick={goToSection('contact')} className="mobile-cta">
            <span>{isId ? 'Hubungi Saya ↗' : 'Get in Touch ↗'}</span>
          </a>
        </nav>
      )}
    </header>
  )
}
