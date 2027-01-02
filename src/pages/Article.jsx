import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchArticleBySlug, fetchArticles } from '../api/articles.js'
import ArticleBody from '../components/ArticleBody.jsx'
import { tagColorClass, resolveImageSrc, dateTimeLabel } from '../lib/helpers.js'
import { ArticleSkeleton } from '../components/Skeletons.jsx'
import Icon from '../components/Icon.jsx'
import NotFound from './NotFound.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { pageData } from '../lib/pageData.js'
import { applyMeta, articleMeta } from '../lib/seo.js'
import { useLanguage } from '../context/LanguageContext.jsx'

// Reading progress: writes the width straight to the bar, so scrolling never re-renders the page.
function useScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const doc = document.documentElement
      if (ref.current) ref.current.style.width = (doc.scrollTop / (doc.scrollHeight - doc.clientHeight || 1)) * 100 + '%'
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  return ref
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
  const progressRef = useScrollProgress()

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

  const isEn = language === 'en'
  if (article === null) return <NotFound article />

  const readMins = Number.parseInt(String(article?.readTime || '').match(/\d+/)?.[0] || '0', 10)
  const crumbs = (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Button variant="outline" size="sm" asChild><Link to="/blog"><Icon name="w" />{isEn ? 'All writing' : 'Semua tulisan'}</Link></Button>
      <Link to="/">{isEn ? 'Home' : 'Beranda'}</Link>
      <span aria-hidden="true">/</span>
      <Link to="/blog">{isEn ? 'Writing' : 'Tulisan'}</Link>
      {article && <><span aria-hidden="true">/</span><span>{displayTag}</span></>}
    </nav>
  )

  return (
    <>
      <div className="progress" ref={progressRef} />
      <main className="page">
        <article className="reader">
          {crumbs}
          {article === undefined ? (
            <ArticleSkeleton label={isEn ? 'Loading article…' : 'Memuat artikel…'} />
          ) : (
            <>
              <header className="a-head">
                <div className="a-meta">
                  <Badge className={tagColorClass(article.tagColor)}>{displayTag}</Badge>
                  <span className="num">{dateTimeLabel(article, language)}</span>
                  {readMins > 0 && <span>{readMins} {isEn ? 'min read' : 'menit baca'}</span>}
                </div>
                <h1>{displayTitle}</h1>
                {displaySubtitle && <p className="a-sub">{displaySubtitle}</p>}
                {wantsEnglish && !hasEnglishTitle && !hasEnglishBody && (
                  <p className="notice">English translation is not available yet. This article is shown in Indonesian.</p>
                )}
              </header>

              {article.urlPicture && (
                <figure className="a-cover"><img src={resolveImageSrc(article.urlPicture)} alt={article.title} /></figure>
              )}

              <ArticleBody blocks={Array.isArray(displayBody) ? displayBody : []} />
            </>
          )}

          <Card className="author">
            <img src={`${import.meta.env.BASE_URL}assets/profile.JPG`} alt="Tyo Pratama Priyanto Putra" loading="lazy" width="72" height="72" />
            <div>
              <div className="k">{isEn ? 'thanks for reading' : 'terima kasih sudah membaca'}</div>
              <h4>Tyo Pratama Priyanto Putra</h4>
              <p>{isEn ? 'Economics graduate with AK3 Umum certification who runs operations for his family’s farm in Kediri. Open to roles in administration, operations, and OHS.' : 'Lulusan Ekonomi bersertifikat AK3 Umum yang mengurus operasional usaha tani keluarga di Kediri. Terbuka untuk posisi administrasi, operasional, dan K3.'}</p>
            </div>
          </Card>

          {related.length > 0 && (
            <div className="more">
              <h3>{isEn ? 'Keep reading' : 'Artikel lainnya'}</h3>
              <div className="more-grid">
                {related.map((a) => (
                  <Link key={a.slug} to={`/blog/${a.slug}`}>
                    <Badge className={`${tagColorClass(a.tagColor)} self-start`}>{a.tag}</Badge>
                    <b>{isEn && a.titleEn ? a.titleEn : a.title}</b>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </main>
    </>
  )
}
