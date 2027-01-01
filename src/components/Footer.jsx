import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon.jsx'
import { fetchLastUpdated } from '../api/articles.js'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function Footer() {
  const { language } = useLanguage()
  const { pathname } = useLocation()
  const [lastUpdate, setLastUpdate] = useState(null)
  const isId = language === 'id'

  useEffect(() => {
    let alive = true
    fetchLastUpdated()
      .then((d) => alive && d && setLastUpdate(d))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const date = lastUpdate
    ? new Intl.DateTimeFormat(isId ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(lastUpdate))
    : ''

  return (
    // On the home page the blue contact section sits right above, so the two read as one band.
    <footer className="blue foot" style={pathname === '/' ? { paddingTop: 0 } : undefined}>
      <div className="wrap">
        <div className="foot-links">
          <div>
            <a className="pill sm" href="https://www.linkedin.com/in/tyo-pratama/" target="_blank" rel="me noreferrer">LinkedIn<Icon name="ne" /></a>
            <Link className="pill sm" to="/blog">{isId ? 'Tulisan' : 'Writing'}</Link>
            <a className="pill sm" href="mailto:tyopriyantoputra@gmail.com">Email</a>
          </div>
          <button type="button" className="pill sm" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <Icon name="up" />
            <span>{isId ? 'Ke atas' : 'Back to top'}</span>
          </button>
        </div>
        <div className="foot-base">
          <span className="num">
            © {new Date().getFullYear()} Tyo Pratama Priyanto Putra
            {date && ` · ${isId ? 'Terakhir diperbarui' : 'Last update'}: ${date}`}
          </span>
          <span>{isId ? 'Dirancang & dikode di Kediri' : 'Designed & coded in Kediri'}</span>
        </div>
      </div>
    </footer>
  )
}
