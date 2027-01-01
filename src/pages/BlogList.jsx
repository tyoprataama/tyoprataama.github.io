import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchArticles } from '../api/articles.js'
import { tagColorClass, getExcerpt, sortPinnedThenDate, dateTimeLabel, parseReadMinutes, resolveImageSrc, projArt } from '../lib/helpers.js'
import useReveal from '../hooks/useReveal.js'
import Pagination from '../components/Pagination.jsx'
import { Words } from '../components/Icon.jsx'
import { BlogListSkeleton } from '../components/Skeletons.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { pageData } from '../lib/pageData.js'
import { useLanguage } from '../context/LanguageContext.jsx'

const PER_PAGE = 5

export default function BlogList() {
  const { language } = useLanguage()
  const isEn = language === 'en'
  const [articles, setArticles] = useState(() => pageData().articles ?? [])
  const [loading, setLoading] = useState(() => !pageData().articles)
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchArticles()
      .then((rows) => {
        pageData().articles = rows
        setArticles(rows)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Only categories that still have articles; category names stay English in both languages.
  const tags = useMemo(() => [...new Set(articles.map((a) => a.tag).filter(Boolean))], [articles])
  const filtered = useMemo(() => sortPinnedThenDate(filter === 'all' ? articles : articles.filter((a) => a.tag === filter)), [articles, filter])
  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const visible = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  useReveal([loading, filter, page, language])

  const colorOf = (tag) => tagColorClass(articles.find((a) => a.tag === tag)?.tagColor)
  const chooseFilter = (tag) => {
    setFilter(tag)
    setPage(1)
  }

  return (
    <main className="page wrap">
      <div className="page-head">
        <Badge variant="eyebrow" className="c-amber">{isEn ? 'The Journal' : 'Catatan & Esai'}</Badge>
        <h1><Words text={isEn ? 'Writing' : 'Tulisan'} className="rise" /></h1>
        <div className="row">
          <span>{isEn ? 'Notes on work safety, data, money, and the stories I read and watch.' : 'Catatan tentang K3, data, keuangan, dan cerita yang saya baca dan tonton.'}</span>
          {articles.length > 0 && <Badge className="c-amber num">{isEn ? `${articles.length} articles` : `${articles.length} tulisan`}</Badge>}
        </div>
      </div>

      <div className="filters" role="group" aria-label={isEn ? 'Filter by topic' : 'Saring menurut topik'}>
        {[['all', articles.length], ...tags.map((g) => [g, articles.filter((a) => a.tag === g).length])].map(([g, n]) => (
          <Button key={g} variant="bare" className={g === 'all' ? 'c-blue' : colorOf(g)} aria-pressed={filter === g} onClick={() => chooseFilter(g)}>
            <i aria-hidden="true" />
            {g === 'all' ? (isEn ? 'All' : 'Semua') : g}
            <sup>{n}</sup>
          </Button>
        ))}
      </div>

      <div className="plist">
        {loading ? (
          <BlogListSkeleton label={isEn ? 'Loading articles…' : 'Memuat tulisan…'} />
        ) : filtered.length === 0 ? (
          <p className="empty">{isEn ? 'No articles in this category yet.' : 'Belum ada artikel di kategori ini.'}</p>
        ) : (
          visible.map((a) => {
            const hasEn = Boolean(a.titleEn || (Array.isArray(a.bodyEn) && a.bodyEn.length))
            const mins = parseReadMinutes(a.readTime)
            const title = isEn && a.titleEn ? a.titleEn : a.title
            return (
              <Link key={a.slug} to={`/blog/${a.slug}`} className="prow sr">
                <div>
                  <div className="flags">
                    <Badge className={tagColorClass(a.tagColor)}>{a.tag}</Badge>
                    {a.isPinned && <Badge className="c-lime">{isEn ? 'Pinned' : 'Disematkan'}</Badge>}
                    {isEn && !hasEn && <Badge className="c-sky">Bahasa Indonesia</Badge>}
                  </div>
                  <h2>{title}</h2>
                  <p>{getExcerpt(isEn && a.bodyEn?.length ? a.bodyEn : a.body, 180)}</p>
                  <div className="meta num">
                    {dateTimeLabel(a, language)}
                    {mins ? ` · ${mins} ${isEn ? 'min read' : 'menit baca'}` : ''}
                  </div>
                </div>
                {a.urlPicture
                  ? <div className="thumb"><img src={resolveImageSrc(a.urlPicture)} alt="" loading="lazy" /></div>
                  : <div className="thumb" style={{ '--c': projArt(a.slug).color }} aria-hidden="true"><div className={`art ${projArt(a.slug).cls}`} /></div>}
              </Link>
            )
          })
        )}
      </div>

      {!loading && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemsPerPage={PER_PAGE}
          onPageChange={(n) => {
            setPage(n)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      )}
    </main>
  )
}
