import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchArticles } from '../api/articles.js'
import {
  tagColorClass,
  getExcerpt,
  sortPinnedThenDate,
  dateTimeLabel,
  parseReadMinutes,
  resolveImageSrc,
} from '../lib/helpers.js'
import Pagination from '../components/Pagination.jsx'
import { BlogListSkeleton, Loading } from '../components/Skeletons.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { pageData } from '../lib/pageData.js'
import { useLanguage } from '../context/LanguageContext.jsx'

const ITEMS_PER_PAGE = 5

export default function BlogList() {
  const { language } = useLanguage()
  const isEnglish = language === 'en'
  const [articles, setArticles] = useState(() => pageData().articles ?? [])
  const [loading, setLoading] = useState(() => !pageData().articles)
  const [filter, setFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    fetchArticles()
      .then((rows) => {
        pageData().articles = rows
        setArticles(rows)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const tags = useMemo(
    () => [
      ...new Set(articles.map((a) => (isEnglish && a.tagEn ? a.tagEn : a.tag)).filter(Boolean)),
    ],
    [articles, isEnglish],
  )

  const filtered = useMemo(() => {
    const result =
      filter === 'all'
        ? articles
        : articles.filter((a) => (isEnglish && a.tagEn ? a.tagEn : a.tag) === filter)

    return sortPinnedThenDate(result)
  }, [articles, filter, isEnglish])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)

  const paginatedArticles = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
    return filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filtered, currentPage])

  const handleFilterChange = (tag) => {
    setFilter(tag)
    setCurrentPage(1)
  }

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  return (
    <main className="relative overflow-hidden pb-28 pt-36">
      <div className="arch-backdrop" aria-hidden="true" />

      <div className="wrap relative z-[1] max-w-[920px]">
        {/* Header */}
        <header className="mb-12 animate-fadeUp">
          <Badge variant="secondary" className="uppercase tracking-[0.14em]">
            <span className="text-brand">✦</span>
            <span>{isEnglish ? 'The Journal' : 'Catatan & Esai'}</span>
          </Badge>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="text-[clamp(2.5rem,6vw,4rem)] leading-[1.04] tracking-[-0.038em] text-ink">
                {isEnglish ? 'Writing' : 'Tulisan'}
              </h1>
              <p className="mt-3 max-w-[480px] text-[1.02rem] leading-[1.68] text-ink-secondary">
                {isEnglish
                  ? 'Thoughts on career, life, and everything in between.'
                  : 'Pikiran tentang karier, kehidupan, dan hal-hal di antaranya.'}
              </p>
            </div>

            {articles.length > 0 && (
              <div className="rounded-full border border-line bg-surface px-4 py-2 text-[0.76rem] uppercase tracking-[0.12em] text-ink-muted">
                {articles.length} {isEnglish ? 'Articles' : 'Tulisan'}
              </div>
            )}
          </div>
        </header>

        {/* Filter Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {['all', ...tags].map((t) => {
              const isActive = filter === t
              return (
                <Button
                  key={t}
                  size="sm"
                  variant={isActive ? 'default' : 'outline'}
                  aria-pressed={isActive}
                  onClick={() => handleFilterChange(t)}
                >
                  {t === 'all' ? (isEnglish ? 'All topics' : 'Semua topik') : t}
                </Button>
              )
            })}
          </div>

          {filtered.length > 0 && (
            <div className="text-[0.76rem] text-ink-muted">
              {isEnglish
                ? `Showing ${Math.min(
                    (currentPage - 1) * ITEMS_PER_PAGE + 1,
                    filtered.length,
                  )}–${Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of ${
                    filtered.length
                  } articles`
                : `Menampilkan ${Math.min(
                    (currentPage - 1) * ITEMS_PER_PAGE + 1,
                    filtered.length,
                  )}–${Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} dari ${
                    filtered.length
                  } tulisan`}
            </div>
          )}
        </div>

        {/* Articles List */}
        {loading ? (
          <Loading
            label={isEnglish ? 'Loading articles…' : 'Memuat tulisan…'}
            className="flex flex-col gap-4"
          >
            <BlogListSkeleton />
          </Loading>
        ) : filtered.length === 0 ? (
          <Card className="py-20 text-center text-ink-muted">
            {isEnglish ? 'No articles in this category yet.' : 'Belum ada artikel di kategori ini.'}
          </Card>
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {paginatedArticles.map((a) => {
                const hasEn = Boolean(a.titleEn || (Array.isArray(a.bodyEn) && a.bodyEn.length))
                const readMins = parseReadMinutes(a.readTime)
                const hasCover = Boolean(a.urlPicture)

                return (
                  <Card
                    key={a.slug}
                    asChild
                    className={`group grid items-center gap-6 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-card sm:p-8 ${
                      hasCover ? 'grid-cols-1 md:grid-cols-[1fr_200px]' : 'grid-cols-[1fr_auto]'
                    }`}
                  >
                    <Link to={`/blog/${a.slug}`}>
                      <div className="min-w-0">
                        <div className="mb-3.5 flex flex-wrap items-center gap-2">
                          {isEnglish && !hasEn && <Badge variant="outline">🇮🇩 ID</Badge>}

                          {a.isPinned && <Badge>{isEnglish ? 'Pinned' : 'Disematkan'}</Badge>}

                          <Badge variant="tag" className={tagColorClass(a.tagColor)}>
                            {isEnglish && a.tagEn ? a.tagEn : a.tag}
                          </Badge>

                          <span className="text-[0.76rem] text-ink-muted">
                            {dateTimeLabel(a, language)}
                          </span>

                          {readMins > 0 && (
                            <Badge variant="outline">
                              {readMins} {isEnglish ? 'min read' : 'menit baca'}
                            </Badge>
                          )}
                        </div>

                        <h2 className="mb-2 text-[clamp(1.3rem,2.4vw,1.65rem)] leading-[1.22] tracking-[-0.025em] text-ink transition-colors group-hover:text-brand">
                          {isEnglish && a.titleEn ? a.titleEn : a.title}
                        </h2>

                        <p className="max-w-[600px] text-[0.94rem] leading-[1.68] text-ink-secondary">
                          {getExcerpt(
                            isEnglish && Array.isArray(a.bodyEn) && a.bodyEn.length
                              ? a.bodyEn
                              : a.body,
                            150,
                          )}
                        </p>

                        {hasCover && (
                          <div className="mt-4 inline-flex items-center gap-1.5 text-[0.82rem] text-ink transition-colors group-hover:text-brand">
                            <span>{isEnglish ? 'Read article' : 'Baca selengkapnya'}</span>
                            <span className="transition-transform group-hover:translate-x-1">
                              ↗
                            </span>
                          </div>
                        )}
                      </div>

                      {hasCover ? (
                        <div className="aspect-[16/10] w-full overflow-hidden rounded-[16px] border border-line bg-panel md:aspect-[4/3]">
                          <img
                            src={resolveImageSrc(a.urlPicture)}
                            alt={isEnglish && a.titleEn ? a.titleEn : a.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <span className="grid h-10 w-10 flex-shrink-0 place-items-center self-start rounded-full border border-line bg-paper text-[0.95rem] text-ink-secondary transition-all duration-200 group-hover:rotate-12 group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground">
                          ↗
                        </span>
                      )}
                    </Link>
                  </Card>
                )
              })}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filtered.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </main>
  )
}
