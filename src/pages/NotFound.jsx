import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useLanguage } from '../context/LanguageContext.jsx'

const TEXT = {
  en: {
    k: 'Error 404', note: 'wrong landing!',
    page: ['Page not found.', 'The page you are looking for does not exist or has been moved.', 'Back to home'],
    article: ['Article not found.', 'The article may have been moved or does not exist.', 'All writing'],
  },
  id: {
    k: 'Kesalahan 404', note: 'salah mendarat!',
    page: ['Halaman tidak ditemukan.', 'Halaman yang Anda cari tidak ada atau sudah dipindahkan.', 'Kembali ke beranda'],
    article: ['Artikel tidak ditemukan.', 'Artikel yang Anda cari tidak ada atau sudah dipindahkan.', 'Semua tulisan'],
  },
}

// `article`: used by Article.jsx when a slug does not exist, so the way back is the blog list.
export default function NotFound({ article = false }) {
  const { language } = useLanguage()
  const t = TEXT[language]
  const [title, text, back] = t[article ? 'article' : 'page']

  return (
    <main className="nf wrap">
      <div className="nf-art">
        {/* The sky box keeps its light colours in dark mode so the blue parachutist stays visible. */}
        <div className="nf-sky">
          <img className="nf-svg" src={`${import.meta.env.BASE_URL}assets/404error.svg`} alt="" width="340" height="340" />
        </div>
        <span className="note" aria-hidden="true">{t.note}</span>
      </div>
      <Badge variant="eyebrow" className="c-amber">{t.k}</Badge>
      <h1>{title}</h1>
      <p>{text}</p>
      <Button asChild>
        <Link to={article ? '/blog' : '/'}><Icon name="w" />{back}</Link>
      </Button>
    </main>
  )
}
