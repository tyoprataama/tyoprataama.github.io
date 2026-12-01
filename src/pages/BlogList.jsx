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
import { useLanguage } from '../context/LanguageContext.jsx'

const ITEMS_PER_PAGE = 5

export default function BlogList() {
  const { language } = useLanguage()
  const isEnglish = language === 'en'
  const [articles, setArticles] = useState([])
  const [filter, setFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    fetchArticles().then(setArticles).catch(console.error)
  }, [])

  const tags = useMemo(
    () => [
      ...new Set(
        articles
          .map((a) => (isEnglish && a.tagEn ? a.tagEn : a.tag))
          .filter(Boolean),
      ),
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
          <span className="section-index">
            <span className="idx-num">✦</span>
            <span>{isEnglish ? 'The Journal' : 'Catatan & Esai'}</span>
          </span>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="text-[clamp(2.5rem,6vw,4rem)] leading-[1.04] tracking-[-0.038em] text-ink">
                {isEnglish ? 'Writing' : 'Tulisan'}
              </h1>
              <p className="mt-3 max-w-[480px] text-[1.02rem] leading-[1.68] text-ink-secondary">
                {isEnglish
                  ? 'Thoughts on career, life, and everything in between.'
                  : 'Pikiran tentang karier, kehidupan, dan hal-hal di antaranya.'
                  }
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
                <button
                  key={t}
                  type="button"
                  onClick={() => handleFilterChange(t)}
                  className={`rounded-full border px-4 py-2 text-[0.8rem] transition-all duration-200 ${
                    isActive
                      ? 'border-transparent bg-ink text-paper shadow-sm'
                      : 'border-line bg-surface text-ink-secondary hover:border-line2 hover:text-ink'
                  }`}
                >
                  {t === 'all' ? (isEnglish ? 'All topics' : 'Semua topik') : t}
                </button>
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
        {filtered.length === 0 ? (
          <div className="rounded-[24px] border border-line bg-surface py-20 text-center text-ink-muted">
            {isEnglish
              ? 'No articles in this category yet.'
              : 'Belum ada artikel di kategori ini.'}
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {paginatedArticles.map((a) => {
                const hasEn = Boolean(
                  a.titleEn || (Array.isArray(a.bodyEn) && a.bodyEn.length),
                )
                const readMins = parseReadMinutes(a.readTime)
                const hasCover = Boolean(a.urlPicture)

                return (
                  <Link
                    key={a.slug}
                    to={`/blog/${a.slug}`}
                    className={`group grid items-center gap-6 rounded-[24px] border border-line bg-surface p-6 text-ink transition-all duration-300 hover:-translate-y-1 hover:border-accent/45 hover:shadow-card sm:p-8 ${
                      hasCover
                        ? 'grid-cols-1 md:grid-cols-[1fr_200px]'
                        : 'grid-cols-[1fr_auto]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="mb-3.5 flex flex-wrap items-center gap-2">
                        {isEnglish && !hasEn && (
                          <span className="rounded-full border border-line bg-paper px-2.5 py-1 text-[0.65rem] text-ink-muted">
                            🇮🇩 ID
                          </span>
                        )}

                        {a.isPinned && (
                          <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[0.66rem] uppercase tracking-[0.1em] text-accent">
                            {isEnglish ? 'Pinned' : 'Disematkan'}
                          </span>
                        )}

                        <span
                          className={`rounded-full px-3 py-1 text-[0.68rem] uppercase tracking-[0.08em] ${tagColorClass(
                            a.tagColor,
                          )}`}
                        >
                          {isEnglish && a.tagEn ? a.tagEn : a.tag}
                        </span>

                        <span className="text-[0.76rem] text-ink-muted">
                          {dateTimeLabel(a, language)}
                        </span>

                        {readMins > 0 && (
                          <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-[0.7rem] text-ink-secondary">
                            {readMins} {isEnglish ? 'min read' : 'menit baca'}
                          </span>
                        )}
                      </div>

                      <h2 className="mb-2 text-[clamp(1.3rem,2.4vw,1.65rem)] leading-[1.22] tracking-[-0.025em] text-ink transition-colors group-hover:text-accent">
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
                        <div className="mt-4 inline-flex items-center gap-1.5 text-[0.82rem] text-ink transition-colors group-hover:text-accent">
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
                      <span className="grid h-10 w-10 flex-shrink-0 place-items-center self-start rounded-full border border-line bg-paper text-[0.95rem] text-ink-secondary transition-all duration-200 group-hover:rotate-12 group-hover:border-accent group-hover:bg-accent group-hover:text-white dark:group-hover:text-[#121215]">
                        ↗
                      </span>
                    )}
                  </Link>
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
