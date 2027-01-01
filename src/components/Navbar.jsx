import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import Icon from './Icon.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

const sections = [
  { id: 'about', en: 'About', id_: 'Tentang' },
  { id: 'work', en: 'Work', id_: 'Pekerjaan' },
  { id: 'experience', en: 'Experience', id_: 'Pengalaman' },
]

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const { language, setLanguage } = useLanguage()
  const isId = language === 'id'
  const isHome = location.pathname === '/'
  const isBlog = location.pathname.startsWith('/blog')

  useEffect(() => setOpen(false), [location.pathname, location.hash])

  useEffect(() => {
    if (!isHome) return setActive('')
    const spy = () => {
      let cur = ''
      for (const id of ['about', 'work', 'experience', 'contact']) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= window.scrollY + 220) cur = id
      }
      setActive(cur)
    }
    window.addEventListener('scroll', spy, { passive: true })
    spy()
    return () => window.removeEventListener('scroll', spy)
  }, [isHome])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    if (isHome) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    else navigate('/#' + id)
  }

  const toggleTheme = () => {
    const dark = document.documentElement.classList.toggle('dark')
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {
      /* theme still applies for this visit */
    }
  }

  const links = [
    ...sections.map((s) => ({ key: s.id, href: '/#' + s.id, onClick: go(s.id), label: isId ? s.id_ : s.en, current: active === s.id })),
    { key: 'blog', to: '/blog', label: isId ? 'Tulisan' : 'Writing', current: isBlog },
    { key: 'contact', href: '/#contact', onClick: go('contact'), label: isId ? 'Kontak' : 'Contact', current: active === 'contact' },
  ]
  const renderLink = (l, arrow) => {
    const inner = arrow ? <><span>{l.label}</span><Icon name="e" /></> : l.label
    const props = { key: l.key, 'aria-current': l.current ? 'true' : undefined }
    return l.to ? <Link {...props} to={l.to}>{inner}</Link> : <a {...props} href={l.href} onClick={l.onClick}>{inner}</a>
  }

  return (
    <>
      <header className="hdr">
        <div className="wrap">
          <div className="glass">
            <Link
              to="/"
              className="logo"
              aria-label="ty0oo, Tyo Pratama Priyanto Putra"
              onClick={() => isHome && window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              ty<em>0oo</em>
            </Link>
            <nav className="navlinks" aria-label={isId ? 'Navigasi utama' : 'Primary navigation'}>
              {links.map((l) => renderLink(l))}
            </nav>
            <div className="hdr-right">
              <div className="seg" role="group" aria-label={isId ? 'Bahasa' : 'Language'}>
                <button type="button" aria-pressed={!isId} onClick={() => setLanguage('en')}>EN</button>
                <button type="button" aria-pressed={isId} onClick={() => setLanguage('id')}>ID</button>
              </div>
              <button
                type="button"
                className="round ghost theme-btn"
                onClick={toggleTheme}
                aria-label={isId ? 'Ganti tema terang/gelap' : 'Toggle light/dark theme'}
              >
                <Icon name="moon" className="ico i-moon" />
                <Icon name="sun" className="ico i-sun" />
              </button>
              <button
                type="button"
                className="round ghost menu-btn"
                aria-expanded={open}
                aria-controls="sheet"
                aria-label={open ? (isId ? 'Tutup menu' : 'Close menu') : isId ? 'Buka menu' : 'Open menu'}
                onClick={() => setOpen((v) => !v)}
              >
                <Icon name={open ? 'x' : 'menu'} />
              </button>
            </div>
          </div>
        </div>
      </header>
      <nav id="sheet" className={`sheet${open ? ' open' : ''}`} aria-label={isId ? 'Menu seluler' : 'Mobile menu'}>
        {links.map((l) => renderLink({ ...l, onClick: l.onClick || (() => setOpen(false)) }, true))}
      </nav>
    </>
  )
}
