import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchArticleBySlug, fetchArticles } from '../api/articles.js'
import ArticleBody from '../components/ArticleBody.jsx'
import { tagColorClass, resolveImageSrc, dateTimeLabel } from '../lib/helpers.js'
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

export default function Article() {
  const { slug } = useParams()
  const { language } = useLanguage()
  const [article, setArticle] = useState(undefined)
  const [related, setRelated] = useState([])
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
    fetchArticleBySlug(slug)
      .then((a) => alive && setArticle(a))
      .catch(() => alive && setArticle(null))
    fetchArticles()
      .then(
        (all) =>
          alive &&
          setRelated(
            all.filter((a) => a.slug !== slug && a.slugEn !== slug).slice(0, 3),
          ),
      )
      .catch(console.error)
    return () => {
      alive = false
    }
  }, [slug])

  useEffect(() => {
    const setMeta = (name, value, attr = 'name') => {
      let element = document.head.querySelector(`meta[${attr}="${name}"]`)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attr, name)
        document.head.appendChild(element)
      }
      element.setAttribute('content', value)
    }

    if (article === null) {
      setMeta('robots', 'noindex, nofollow')
      return () => {
        const existingJsonLd = document.getElementById('article-jsonld')
        if (existingJsonLd) existingJsonLd.remove()
      }
    }

    if (!article) return undefined

    const activeTitle =
      language === 'en' && article.titleEn ? article.titleEn : article.title
    const title = `${activeTitle} · Tyo Pratama Priyanto Putra`
    document.title = title

    const descriptionSource =
      language === 'en' && article.subtitleEn ? article.subtitleEn : article.subtitle
    const description = String(
      descriptionSource || activeTitle || 'Artikel oleh Tyo Pratama Priyanto Putra',
    )
      .replace(/<[^>]*>/g, '')
      .slice(0, 160)

    const canonicalUrl = `https://tyoprataama.github.io${window.location.pathname}`
    const imageUrl = article.urlPicture
      ? resolveImageSrc(article.urlPicture)
      : 'https://tyoprataama.github.io/assets/profile.JPG'

    setMeta(
      'robots',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    )
    setMeta('description', description)
    setMeta('og:type', 'article', 'property')
    setMeta('og:title', title, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:url', canonicalUrl, 'property')
    setMeta('og:image', imageUrl, 'property')
    setMeta('twitter:title', title)
    setMeta('twitter:description', description)
    setMeta('twitter:image', imageUrl)

    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = canonicalUrl

    const existingJsonLd = document.getElementById('article-jsonld')
    if (existingJsonLd) existingJsonLd.remove()

    const script = document.createElement('script')
    script.id = 'article-jsonld'
    script.type = 'application/ld+json'
    const publishedDate = article.updatedAt
      ? new Date(article.updatedAt).toISOString()
      : undefined
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          headline: activeTitle,
          description,
          url: canonicalUrl,
          image: imageUrl,
          inLanguage: language === 'en' ? 'en-US' : 'id-ID',
          ...(publishedDate ? { dateModified: publishedDate } : {}),
          author: {
            '@id': 'https://tyoprataama.github.io/#person',
            '@type': 'Person',
            name: 'Tyo Pratama Priyanto Putra',
            url: 'https://tyoprataama.github.io/',
          },
          publisher: {
            '@id': 'https://tyoprataama.github.io/#person',
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: language === 'en' ? 'Home' : 'Beranda',
              item: 'https://tyoprataama.github.io/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: language === 'en' ? 'Writing' : 'Tulisan',
              item: 'https://tyoprataama.github.io/blog',
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: activeTitle,
              item: canonicalUrl,
            },
          ],
        },
      ],
    })
    document.head.appendChild(script)

    return () => {
      const node = document.getElementById('article-jsonld')
      if (node) node.remove()
    }
  }, [article, language])

  if (article === undefined) {
    return (
      <main className="mx-auto max-w-[740px] px-6 py-44 text-center text-ink-muted">
        {language === 'en' ? 'Loading article…' : 'Memuat artikel…'}
      </main>
    )
  }

  if (!article) {
    return (
      <main className="mx-auto max-w-[680px] px-6 py-36 text-center">
        <div className="relative mx-auto mb-6 w-full max-w-[380px]">
          <div
            aria-hidden="true"
            className = "absolute left-[14%] top-[12%] h-[72%] w-[78%] bg-[#efece4]"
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
        <Link to="/blog" className="btn btn-solid mt-7">
          ← {language === 'en' ? 'Back to all writing' : 'Kembali ke semua tulisan'}
        </Link>
      </main>
    )
  }

  const readMins = Number.parseInt(
    String(article.readTime || '').match(/\d+/)?.[0] || '0',
    10,
  )

  return (
    <>
      <div
        className="fixed left-0 top-0 z-[300] h-[3px] bg-accent transition-[width] duration-100"
        style={{ width: `${progress}%` }}
      />

      <article className="relative overflow-hidden pb-28 pt-36">
        <div className="arch-backdrop" aria-hidden="true" />

        <div className="mx-auto max-w-[740px] animate-fadeUp px-6 relative z-[1]">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-10 flex flex-wrap items-center gap-2 text-[0.78rem] text-ink-muted"
          >
            <Link
              to="/blog"
              aria-label={language === 'en' ? 'Back to articles' : 'Kembali ke daftar tulisan'}
              className="mr-1.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-base text-ink transition-colors hover:border-accent hover:text-accent"
            >
              ←
            </Link>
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
              <span
                className={`rounded-full px-3 py-1 text-[0.7rem] uppercase tracking-[0.08em] ${tagColorClass(
                  article.tagColor,
                )}`}
              >
                {displayTag}
              </span>
              <span className="text-[0.8rem] text-ink-muted">
                {dateTimeLabel(article, language)}
              </span>
              {readMins > 0 && (
                <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[0.74rem] text-ink-secondary">
                  {readMins} {language === 'en' ? 'min read' : 'menit baca'}
                </span>
              )}
            </div>

            <h1 className="mb-5 text-[clamp(2rem,5vw,3.35rem)] leading-[1.08] tracking-[-0.036em] text-ink">
              {displayTitle}
            </h1>

            {displaySubtitle && (
              <p className="text-[1.12rem] leading-[1.68] text-ink-secondary">
                {displaySubtitle}
              </p>
            )}

            {wantsEnglish && !hasEnglishTitle && !hasEnglishBody && (
              <p className="mt-5 rounded-[14px] border border-line bg-surface px-4 py-3 text-xs text-ink-muted">
                🇮🇩 English translation is not available yet. This article is shown in
                Indonesian.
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
            <div className="mb-12 flex items-center gap-5 rounded-[22px] border border-line bg-surface p-6">
              <div
                className="h-[56px] w-[56px] flex-shrink-0 rounded-full border border-line bg-cover bg-center"
                style={{
                  backgroundImage: `url(${import.meta.env.BASE_URL}assets/profile.JPG)`,
                }}
              />
              <div>
                <div className="text-[0.68rem] uppercase tracking-[0.14em] text-accent">
                  {language === 'en' ? 'Written by' : 'Ditulis oleh'}
                </div>
                <h4 className="mt-0.5 text-[1.08rem] tracking-[-0.015em] text-ink">
                  Tyo Pratama Priyanto Putra
                </h4>
                <p className="mt-0.5 text-[0.84rem] leading-[1.5] text-ink-muted">
                  {language === 'en'
                    ? 'Writing, technology, and everything in between.'
                    : 'Menulis, teknologi, dan hal-hal di antaranya.'
                    }
                </p>
              </div>
            </div>

            {related.length > 0 && (
              <>
                <div className="mb-4 text-[0.72rem] uppercase tracking-[0.16em] text-ink-muted">
                  {language === 'en' ? 'Continue Reading' : 'Artikel Lainnya'}
                </div>
                <div className="grid gap-3">
                  {related.map((a) => (
                    <Link
                      key={a.slug}
                      to={`/blog/${a.slug}`}
                      className="group flex items-center justify-between gap-4 rounded-[18px] border border-line bg-surface px-6 py-4 text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/45"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="text-[0.68rem] uppercase tracking-[0.08em] text-accent">
                          {language === 'en' && a.tagEn ? a.tagEn : a.tag}
                        </span>
                        <span className="text-[1.05rem] tracking-[-0.015em] transition-colors group-hover:text-accent">
                          {language === 'en' && a.titleEn ? a.titleEn : a.title}
                        </span>
                      </div>
                      <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full border border-line bg-paper text-ink-muted transition-all group-hover:border-accent group-hover:bg-accent group-hover:text-white dark:group-hover:text-[#121215]">
                        ↗
                      </span>
                    </Link>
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
