import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchArticleBySlug, fetchArticles } from '../api/articles.js'
import ArticleBody from '../components/ArticleBody.jsx'
import { tagColorClass, resolveImageSrc, dateTimeLabel } from '../lib/helpers.js'
import { ArticleSkeleton, Loading } from '../components/Skeletons.jsx'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { pageData } from '../lib/pageData.js'
import { applyMeta, articleMeta } from '../lib/seo.js'
import { useLanguage } from '../context/LanguageContext.jsx'

function useScrollProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const scrolled = doc.scrollTop / (doc.scrollHeight - doc.clientHeight || 1)
      setProgress(scrolled * 100)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return progress
}

const cachedArticle = (slug) => {
  const { article } = pageData()
  return article?.slug === slug ? article : undefined
}

const otherArticles = (all, slug) =>
  all.filter((a) => a.slug !== slug && a.slugEn !== slug).slice(0, 3)

export default function Article() {
  const { slug } = useParams()
  const { language } = useLanguage()
  const [article, setArticle] = useState(() => cachedArticle(slug))
  const [related, setRelated] = useState(() => otherArticles(pageData().articles ?? [], slug))
  const progress = useScrollProgress()

  const wantsEnglish = language === 'en'
  const hasEnglishTitle = !!article?.titleEn
  const hasEnglishBody = Array.isArray(article?.bodyEn) && article.bodyEn.length > 0
  const showEnglish = wantsEnglish && (hasEnglishTitle || hasEnglishBody || !!article?.subtitleEn)
  const displayTitle = showEnglish && hasEnglishTitle ? article.titleEn : article?.title
  const displaySubtitle =
    showEnglish && article?.subtitleEn ? article.subtitleEn : article?.subtitle
  const displayTag = showEnglish && article?.tagEn ? article.tagEn : article?.tag
  const displayBody = showEnglish && hasEnglishBody ? article.bodyEn : article?.body

  useEffect(() => {
    let alive = true
    setArticle(cachedArticle(slug))
    fetchArticleBySlug(slug)
      .then((a) => {
        if (!alive) return
        pageData().article = a
        setArticle(a)
      })
      // A failed refresh must not replace (and noindex) an article that is already shown.
      .catch(() => alive && setArticle((current) => current ?? null))
    fetchArticles()
      .then((all) => {
        pageData().articles = all
        if (alive) setRelated(otherArticles(all, slug))
      })
      .catch(console.error)
    return () => {
      alive = false
    }
  }, [slug])

  useEffect(() => {
    if (article) applyMeta(articleMeta(article, language))
    else if (article === null) {
      document.head
        .querySelector('meta[name="robots"]')
        ?.setAttribute('content', 'noindex, nofollow')
    }
  }, [article, language])

  if (article === undefined) {
    return (
      <main className="relative overflow-hidden pb-28 pt-36">
        <Loading
          label={language === 'en' ? 'Loading article…' : 'Memuat artikel…'}
          className="relative z-[1] mx-auto max-w-[740px] px-6"
        >
          <ArticleSkeleton />
        </Loading>
      </main>
    )
  }

  if (!article) {
    return (
      <main className="mx-auto max-w-[680px] px-6 py-36 text-center">
        <div className="relative mx-auto mb-6 w-full max-w-[380px]">
          <div
            aria-hidden="true"
            className="absolute left-[14%] top-[12%] h-[72%] w-[78%] bg-[#efece4]"
            style={{
              borderRadius: '63% 37% 48% 52% / 42% 48% 52% 58%',
              transform: 'rotate(-12deg)',
            }}
          />
          <div
            className="relative z-10 aspect-[4/3] w-full bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/assets/404error.svg')" }}
            role="img"
            aria-label="404 error illustration"
          />
        </div>
        <h2 className="text-[2rem] tracking-[-0.03em] text-ink">
          {language === 'en' ? 'Article not found.' : 'Artikel tidak ditemukan.'}
        </h2>
        <p className="mt-3 text-ink-secondary">
          {language === 'en'
            ? 'The article may have been moved or does not exist.'
            : 'Artikel yang Anda cari tidak ada atau sudah dipindahkan.'}
        </p>
        <Button className="mt-7" asChild>
          <Link to="/blog">
            ← {language === 'en' ? 'Back to all writing' : 'Kembali ke semua tulisan'}
          </Link>
        </Button>
      </main>
    )
  }

  const readMins = Number.parseInt(String(article.readTime || '').match(/\d+/)?.[0] || '0', 10)

  return (
    <>
      <div
        className="fixed left-0 top-0 z-[300] h-[3px] bg-brand transition-[width] duration-100"
        style={{ width: `${progress}%` }}
      />

      <article className="relative overflow-hidden pb-28 pt-36">
        <div className="mx-auto max-w-[740px] animate-fadeUp px-6 relative z-[1]">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-10 flex flex-wrap items-center gap-2 text-[0.78rem] text-ink-muted"
          >
            <Button variant="outline" size="icon" className="mr-1.5 text-base" asChild>
              <Link
                to="/blog"
                aria-label={language === 'en' ? 'Back to articles' : 'Kembali ke daftar tulisan'}
              >
                ←
              </Link>
            </Button>
            <Link to="/" className="transition-colors hover:text-ink">
              {language === 'en' ? 'Home' : 'Beranda'}
            </Link>
            <span className="text-[0.65rem]">/</span>
            <Link to="/blog" className="transition-colors hover:text-ink">
              {language === 'en' ? 'Writing' : 'Tulisan'}
            </Link>
            <span className="text-[0.65rem]">/</span>
            <span className="text-ink-secondary">{displayTag}</span>
          </nav>

          {/* Header */}
          <header className="mb-10 border-b border-line pb-10">
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <Badge variant="tag" className={tagColorClass(article.tagColor)}>
                {displayTag}
              </Badge>
              <span className="text-[0.8rem] text-ink-muted">
                {dateTimeLabel(article, language)}
              </span>
              {readMins > 0 && (
                <Badge variant="outline" className="bg-card">
                  {readMins} {language === 'en' ? 'min read' : 'menit baca'}
                </Badge>
              )}
            </div>

            <h1 className="mb-5 text-[clamp(2rem,5vw,3.35rem)] font-extrabold leading-[1.08] tracking-[-0.036em] text-ink">
              {displayTitle}
            </h1>

            {displaySubtitle && (
              <p className="text-[1.12rem] leading-[1.68] text-ink-secondary">{displaySubtitle}</p>
            )}

            {wantsEnglish && !hasEnglishTitle && !hasEnglishBody && (
              <p className="mt-5 rounded-[14px] border border-line bg-surface px-4 py-3 text-xs text-ink-muted">
                🇮🇩 English translation is not available yet. This article is shown in Indonesian.
              </p>
            )}
          </header>

          {/* Hero Image */}
          {article.urlPicture && (
            <div className="mb-11 overflow-hidden rounded-[22px] border border-line bg-panel shadow-soft">
              <img
                src={resolveImageSrc(article.urlPicture)}
                alt={article.title}
                className="w-full object-cover"
              />
            </div>
          )}

          {/* Body */}
          <ArticleBody blocks={Array.isArray(displayBody) ? displayBody : []} />

          {/* Author & Related */}
          <div className="mt-16 border-t border-line pt-10">
            <Card className="mb-12 flex items-center gap-5 p-6">
              <Avatar className="size-14 border bg-muted">
                <img
                  src={`${import.meta.env.BASE_URL}assets/profile.JPG`}
                  alt="Tyo Pratama Priyanto Putra"
                  loading="lazy"
                  className="size-full object-cover"
                />
              </Avatar>
              <div>
                <div className="text-[0.68rem] uppercase tracking-[0.14em] text-brand">
                  {language === 'en' ? 'Written by' : 'Ditulis oleh'}
                </div>
                <h4 className="mt-0.5 text-[1.08rem] tracking-[-0.015em] text-ink">
                  Tyo Pratama Priyanto Putra
                </h4>
                <p className="mt-0.5 text-[0.84rem] leading-[1.5] text-ink-muted">
                  {language === 'en'
                    ? 'Writing, technology, and everything in between.'
                    : 'Menulis, teknologi, dan hal-hal di antaranya.'}
                </p>
              </div>
            </Card>

            {related.length > 0 && (
              <>
                <div className="mb-4 text-[0.72rem] uppercase tracking-[0.16em] text-ink-muted">
                  {language === 'en' ? 'Continue Reading' : 'Artikel Lainnya'}
                </div>
                <div className="grid gap-3">
                  {related.map((a) => (
                    <Card
                      key={a.slug}
                      asChild
                      className="group flex items-center justify-between gap-4 rounded-[18px] px-6 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45"
                    >
                      <Link to={`/blog/${a.slug}`}>
                        <div className="flex flex-col gap-1">
                          <span className="text-[0.68rem] uppercase tracking-[0.08em] text-brand">
                            {language === 'en' && a.tagEn ? a.tagEn : a.tag}
                          </span>
                          <span className="text-[1.05rem] tracking-[-0.015em] transition-colors group-hover:text-brand">
                            {language === 'en' && a.titleEn ? a.titleEn : a.title}
                          </span>
                        </div>
                        <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full border border-line bg-paper text-ink-muted transition-all group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground">
                          ↗
                        </span>
                      </Link>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </article>
    </>
  )
}
