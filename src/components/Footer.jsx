import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchLastUpdated } from '../api/articles.js'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function Footer() {
  const { language } = useLanguage()
  const [lastUpdate, setLastUpdate] = useState(null)

  useEffect(() => {
    let alive = true
    fetchLastUpdated()
      .then((d) => {
        if (alive && d) {
          setLastUpdate(d)
        }
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const isId = language === 'id'

  const formattedDate = lastUpdate
    ? new Intl.DateTimeFormat(isId ? 'id-ID' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(lastUpdate))
    : ''

  return (
    <footer className="foot">
      <div className="wrap foot-inner">
        <div className="foot-brand-col">
          <Link
            to="/"
            className="foot-wordmark"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <span>
              ty<em>0oo</em>.
            </span>
          </Link>
          <div className="c">
            Tyo Pratama Priyanto Putra © {new Date().getFullYear()}
            {formattedDate &&
              ` · ${isId ? 'Terakhir diperbarui' : 'Last update'}: ${formattedDate}`}
          </div>
        </div>

        <div className="s">
          <Link to="/blog">{isId ? 'Tulisan' : 'Writing'}</Link>
          <a
            href="https://www.linkedin.com/in/tyo-pratama/"
            target="_blank"
            rel="me noreferrer"
          >
            LinkedIn ↗
          </a>
          {/* <a
            href="https://github.com/tyoprataama"
            target="_blank"
            rel="me noreferrer"
          >
            GitHub ↗
          </a> */}
          <a href="mailto:tyopriyantoputra@gmail.com">Email</a>
          <button
            type="button"
            className="top-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            {isId ? 'Ke atas ↑' : 'Top ↑'}
          </button>
        </div>
      </div>
    </footer>
  )
}
