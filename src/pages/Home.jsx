import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useReveal from '../hooks/useReveal.js'
import { fetchArticles } from '../api/articles.js'
import {
  fetchHomeContent,
  DEFAULT_HOME_CONTENT,
  fetchProjects,
  fetchExperiences,
} from '../api/homeContent.js'
import {
  projects as staticProjects,
  experiences as staticExperiences,
  skills as staticSkills,
} from '../data/portfolio.js'
import {
  sortPinnedThenDate,
  sortExperiencesPinnedThenDate,
  getExcerpt,
  resolveImageSrc,
  tagColorClass,
  dateTimeLabel,
} from '../lib/helpers.js'
import StaticPagination from '../components/StaticPagination.jsx'
import DocumentModal from '../components/DocumentModal.jsx'
import {
  JournalSkeleton,
  Loading,
  TextLines,
  TimelineSkeleton,
  WorkSkeleton,
} from '../components/Skeletons.jsx'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Check, Copy } from 'lucide-react'
import { pageData } from '../lib/pageData.js'
import { useLanguage } from '../context/LanguageContext.jsx'

const normalizeDocs = (documents) =>
  (Array.isArray(documents) ? documents : [])
    .map((doc) =>
      typeof doc === 'string'
        ? { title: '', url: doc, source: 'link' }
        : { ...doc, url: doc?.url || doc?.publicUrl || doc?.fileUrl || doc?.href },
    )
    .filter((doc) => doc.url)

const toProjectView = (p) => ({
  ...p,
  desc: p.description,
  descId: p.descriptionId,
  tech: p.stack || [],
  links: p.projectUrl,
  documents: normalizeDocs(p.documents),
})

const toExperienceView = (e) => ({
  ...e,
  title: e.role,
  titleId: e.roleId,
  desc: e.description,
  descId: e.descriptionId,
  documents: normalizeDocs(e.documents),
})

function renderHeroTitle(text) {
  const parts = String(text || '')
    .split(/(#.*?#|\*.*?\*)/g)
    .filter(Boolean)
  return parts.map((part, index) => {
    if (part.startsWith('#') && part.endsWith('#') && part.length > 2) {
      return <em key={index}>{part.slice(1, -1)}</em>
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={index} className="u">
          {part.slice(1, -1)}
        </em>
      )
    }
    return <span key={index}>{part}</span>
  })
}

const scrollTo = (id) => (e) => {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

const SKILLS_ID = [
  'K3 / SMK3',
  'Identifikasi & Penilaian Risiko',
  'Operasional Industri',
  'Administrasi Operasional',
  'Logistik & Procurement',
  'Cost Control',
  'Analisis Data & Pelaporan',
]

export default function Home() {
  const { language } = useLanguage()
  const isEn = language === 'en'
  const localized = (obj, key) => obj?.[isEn ? key : `${key}Id`] || obj?.[key] || ''

  // undefined = still loading (skeleton); an empty table falls back to the static content.
  const [articles, setArticles] = useState(() => pageData().articles)
  const [content, setContent] = useState(() => pageData().content)
  const [projects, setProjects] = useState(() => pageData().projects)
  const [experiences, setExperiences] = useState(() => pageData().experiences)
  const [projectPage, setProjectPage] = useState(1)
  const [experiencePage, setExperiencePage] = useState(1)
  const [activeDocumentItem, setActiveDocumentItem] = useState(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const activeDocumentRef = useRef(null)
  activeDocumentRef.current = activeDocumentItem

  const handleDocumentClose = useCallback(() => {
    setActiveDocumentItem(null)
  }, [])

  const savedScrollY = useRef(null)
  const ITEMS_PER_PAGE = 3

  const changeProjectPage = (page) => {
    if (page === projectPage) return
    savedScrollY.current = null
    setProjectPage(page)
    requestAnimationFrame(() => {
      document.getElementById('work')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })
  }

  const changeExperiencePage = (page) => {
    if (page === experiencePage) return
    savedScrollY.current = null
    setExperiencePage(page)
    requestAnimationFrame(() => {
      document.getElementById('experience')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })
  }

  useEffect(() => {
    const load = (key, request, setState, fallback) =>
      request
        .then((value) => {
          pageData()[key] = value
          setState(value)
        })
        .catch((error) => {
          console.error(error)
          setState((current) => current ?? fallback)
        })

    load('articles', fetchArticles(), setArticles, [])
    load('content', fetchHomeContent(), setContent, DEFAULT_HOME_CONTENT)
    load('projects', fetchProjects({ includeHidden: false }), setProjects, [])
    load('experiences', fetchExperiences({ includeHidden: false }), setExperiences, [])
  }, [])

  const latest = sortPinnedThenDate(articles ?? []).slice(0, 3)
  const orderedProjects = (
    projects?.length ? projects.map(toProjectView) : [...staticProjects]
  ).sort(
    (a, b) =>
      Number(!!b.isPinned) - Number(!!a.isPinned) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  )
  const orderedExperiences = sortExperiencesPinnedThenDate(
    experiences?.length ? experiences.map(toExperienceView) : staticExperiences,
  )
  const projectPages = Math.ceil(orderedProjects.length / ITEMS_PER_PAGE)
  const experiencePages = Math.ceil(orderedExperiences.length / ITEMS_PER_PAGE)
  const visibleProjects = orderedProjects.slice(
    (projectPage - 1) * ITEMS_PER_PAGE,
    projectPage * ITEMS_PER_PAGE,
  )
  const visibleExperiences = orderedExperiences.slice(
    (experiencePage - 1) * ITEMS_PER_PAGE,
    experiencePage * ITEMS_PER_PAGE,
  )

  useReveal([articles, content, projects, experiences, projectPage, experiencePage])

  const { hero, about, facts, contact } = content ?? DEFAULT_HOME_CONTENT
  const loadingLabel = isEn ? 'Loading content…' : 'Memuat konten…'
  const marqueeItems = isEn ? staticSkills : SKILLS_ID

  const resolvedProfileImage = contact.profileImage
    ? String(contact.profileImage).startsWith('http')
      ? resolveImageSrc(contact.profileImage)
      : `${import.meta.env.BASE_URL}${String(contact.profileImage).replace(/^\//, '')}`
    : ''

  const handleCopyEmail = async () => {
    if (!contact?.email) return
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      // Fallback: open mail client if clipboard is unavailable
      window.location.href = `mailto:${contact.email}`
    }
  }

  const copyLabel = copiedEmail
    ? isEn
      ? 'Email copied'
      : 'Email tersalin'
    : isEn
      ? 'Copy email'
      : 'Salin email'
  const ctaClass = 'max-sm:h-11 max-sm:flex-1 max-sm:px-3 max-sm:text-[0.78rem]'

  const disciplinePillars = isEn
    ? [
        'OHS / SMK3 & Risk Management',
        'Industrial & Field Operations',
        'Supply Chain & Procurement',
        'Cost Control & Operational Reporting',
      ]
    : [
        'K3 / SMK3 & Manajemen Risiko',
        'Operasional Industri & Lapangan',
        'Logistik & Pengadaan',
        'Pengendalian Biaya & Pelaporan Operasional',
      ]
  return (
    <>
      {/* ────────────────────── HERO ────────────────────── */}
      <section className="hero" id="home">
        <div className="arch-backdrop" aria-hidden="true" />

        <div className="wrap hero-layout">
          <div className="hero-main">
            {content ? (
              <>
                <h2 className="fade fade-d1 hero-title">
                  {renderHeroTitle(
                    localized(hero, 'titleText') ||
                      [
                        hero.titleLine1,
                        hero.titleLine2,
                        hero.emphasis1,
                        hero.titleLine3,
                        hero.emphasis2,
                      ]
                        .filter(Boolean)
                        .join(' '),
                  )}
                </h2>

                <p className="sub fade fade-d2">{localized(hero, 'subtitle')}</p>
              </>
            ) : (
              <Loading label={loadingLabel}>
                <Skeleton className="h-[clamp(2.4rem,5.2vw,4.6rem)] w-full" />
                <Skeleton className="mt-3 h-[clamp(2.4rem,5.2vw,4.6rem)] w-11/12" />
                <Skeleton className="mt-3 h-[clamp(2.4rem,5.2vw,4.6rem)] w-3/5" />
                <TextLines className="mt-8 max-w-[560px]" />
              </Loading>
            )}

            <div className="actions fade fade-d3">
              <Button asChild>
                <a href="#contact" onClick={scrollTo('contact')}>
                  <span>{localized(hero, 'workButton')}</span>
                  <span className="arw" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/blog">{localized(hero, 'blogButton')}</Link>
              </Button>
            </div>
          </div>

          <Card
            className="hero-dossier fade fade-d2"
            role="complementary"
            aria-label={isEn ? 'Profile summary' : 'Ringkasan profil'}
          >
            <div>
              <div className="dossier-top">
                <div className="dossier-profile">
                  <Avatar className="size-14 rounded-2xl border border-input bg-muted">
                    {content && resolvedProfileImage && (
                      <img
                        className="size-full object-cover"
                        src={resolvedProfileImage}
                        alt="Tyo Pratama Priyanto Putra"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    )}
                  </Avatar>
                  <div>
                    {/* The name is the h1 because Google can use it as the result title. */}
                    <h1 className="dossier-name">Tyo Pratama Priyanto Putra</h1>
                    <div className="dossier-role">
                      {isEn ? 'K3 Safety · Data · Operations' : 'Ahli K3 Umum · Data · Operasional'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="dossier-meta-list">
                <div className="dossier-meta-item">
                  <span className="k">{isEn ? 'Based in' : 'Berlokasi di'}</span>
                  <span className="v">
                    {content ? localized(hero, 'basedIn') : <Skeleton className="h-5 w-40" />}
                  </span>
                </div>
                <div className="dossier-meta-item">
                  <span className="k">{isEn ? 'Target Sector' : 'Fokus Industri'}</span>
                  <span className="v">
                    {content ? localized(hero, 'focus') : <Skeleton className="h-5 w-40" />}
                  </span>
                </div>
                <div className="dossier-meta-item">
                  <span className="k">{isEn ? 'Availability' : 'Ketersediaan'}</span>
                  <span className="v">
                    {content ? localized(hero, 'eyebrow') : <Skeleton className="h-5 w-40" />}
                  </span>
                </div>
              </div>
            </div>

            <div className="dossier-footer">
              <Badge className="normal-case tracking-[0.03em]">
                <span aria-hidden="true">✦</span>
                <span>AK3 Umum Certified</span>
              </Badge>
              <a href="#about" onClick={scrollTo('about')} className="dossier-link">
                {isEn ? 'Profile ↓' : 'Profil ↓'}
              </a>
            </div>
          </Card>
        </div>

        {/* Infinite Competency Marquee */}
        <div className="marquee-strip" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1, 2].map((dup) => (
              <div className="marquee-group" key={dup}>
                {marqueeItems.map((skill, index) => (
                  <span className="marquee-item" key={`${dup}-${index}-${skill}`}>
                    <span>{skill}</span>
                    <span className="marquee-sep" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────────── 01 · ABOUT ────────────────────── */}
      <section className="section" id="about">
        <div className="wrap">
          <div className="shead sr">
            <div className="shead-left">
              <Badge variant="secondary" className="self-start uppercase tracking-[0.14em]">
                <span className="text-brand">01</span>
                <span>/ {isEn ? 'Profile' : 'Profil'}</span>
              </Badge>
              <h2>{isEn ? 'About' : 'Tentang'}</h2>
            </div>
            <p className="shead-sub">
              {isEn
                ? 'Bridging analytical rigor, certified occupational safety, and hands-on operational execution.'
                : 'Memadukan ketajaman analitis, sertifikasi keselamatan kerja (K3), dan eksekusi operasional di lapangan.'}
            </p>
          </div>

          <div className="about-grid">
            <div className="about-sidebar sr">
              <div className="eyebrow">{isEn ? 'Core Pillars' : 'Pilar Kompetensi'}</div>
              <div className="about-pillars">
                {disciplinePillars.map((pillar) => (
                  <Badge key={pillar} variant="outline" className="bg-card">
                    {pillar}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Card className="about-narrative sr">
                {content ? (
                  <>
                    <p className="lead-copy">{localized(about, 'profile')}</p>
                    <p className="detail-copy">{localized(about, 'details')}</p>
                  </>
                ) : (
                  <Loading label={loadingLabel}>
                    <Skeleton className="h-7 w-full" />
                    <Skeleton className="mt-3 h-7 w-4/5" />
                    <TextLines lines={4} className="mt-7 max-w-[680px]" />
                  </Loading>
                )}
              </Card>

              <div className="bento-facts sr">
                {facts.map((f, i) => (
                  <Card className="bento-fact-card" key={f.k || i}>
                    <div className="bento-fact-top">
                      <span className="k">{!isEn && f.kId ? f.kId : f.k}</span>
                      <span className="idx">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <div className="bento-fact-value">
                      {content ? (
                        <>
                          {!isEn && f.vId ? f.vId : f.v}
                          <span className="bento-fact-sub">{!isEn && f.sId ? f.sId : f.s}</span>
                        </>
                      ) : (
                        <>
                          <Skeleton className="h-7 w-20" />
                          <Skeleton className="mt-2 h-4 w-28" />
                        </>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────── 02 · SELECTED WORK ────────────────────── */}
      <section className="section section-divider" id="work">
        <div className="wrap">
          <div className="shead sr">
            <div className="shead-left">
              <Badge variant="secondary" className="self-start uppercase tracking-[0.14em]">
                <span className="text-brand">02</span>
                <span>/ {isEn ? 'Projects' : 'Proyek'}</span>
              </Badge>
              <h2>{isEn ? 'Selected work' : 'Pekerjaan pilihan'}</h2>
            </div>
            <p className="shead-sub">
              {isEn
                ? 'Case studies across financial tracking, farm operations analytics, OHS field audits, and web systems.'
                : 'Studi kasus terpilih di bidang pelacakan keuangan, analitik operasional pertanian, audit K3 lapangan, dan sistem web.'}
            </p>
          </div>

          {!projects && (
            <Loading label={loadingLabel} className="work-list">
              <WorkSkeleton />
            </Loading>
          )}
          <div className="work-list">
            {projects &&
              visibleProjects.map((p, i) => {
                const displayTitle = !isEn && p.titleId ? p.titleId : p.title
                const displayDesc = !isEn && p.descId ? p.descId : p.desc
                const displayCategory =
                  (!isEn && p.categoryId ? p.categoryId : p.category) ||
                  (Array.isArray(p.tags) ? p.tags.map((t) => t.label).join(' · ') : '')
                const hasDocs = Array.isArray(p.documents) && p.documents.some((doc) => doc?.url)
                const hasMedia = Boolean(p.imageUrl)
                const indexLabel = String((projectPage - 1) * ITEMS_PER_PAGE + i + 1).padStart(
                  2,
                  '0',
                )

                return (
                  <Card
                    role="article"
                    className={`work-card sr${hasMedia ? ' has-media' : ''}`}
                    key={p.id || p.title || i}
                  >
                    <div className="work-index-col">
                      <span className="work-num">{indexLabel}</span>
                      <span className="work-corner-orb" aria-hidden="true">
                        {p.links || hasDocs ? '↗' : '✦'}
                      </span>
                    </div>

                    <div className="work-body">
                      {(displayCategory || p.isPinned) && (
                        <div className="work-meta-row">
                          {displayCategory && <Badge>{displayCategory}</Badge>}
                          {p.isPinned && (
                            <Badge variant="secondary" className="uppercase tracking-[0.1em]">
                              {isEn ? 'Featured' : 'Unggulan'}
                            </Badge>
                          )}
                        </div>
                      )}

                      <h3>{displayTitle}</h3>
                      <p className="work-desc">{displayDesc}</p>

                      {(p.tech || []).length > 0 && (
                        <div className="work-stack">
                          {(p.tech || []).map((t) => (
                            <Badge key={t} variant="outline">
                              {t}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {(p.links || p.githubUrl || hasDocs) && (
                        <div className="work-actions">
                          {p.links && (
                            <Button size="sm" asChild>
                              <a href={p.links} target="_blank" rel="noreferrer">
                                {' '}
                                <span>{isEn ? 'View project' : 'Lihat proyek'}</span>
                                <span className="arw" aria-hidden="true">
                                  ↗
                                </span>
                              </a>
                            </Button>
                          )}
                          {p.githubUrl && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={p.githubUrl} target="_blank" rel="noreferrer">
                                {' '}
                                <span>GitHub</span>
                                <span className="arw" aria-hidden="true">
                                  ↗
                                </span>
                              </a>
                            </Button>
                          )}
                          {hasDocs && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setActiveDocumentItem({ item: p, kind: 'document' })}
                            >
                              <span>{isEn ? 'View documents' : 'Lihat dokumen'}</span>
                              <span className="arw" aria-hidden="true">
                                ↗
                              </span>
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    {hasMedia && (
                      <div className="work-media">
                        <img src={resolveImageSrc(p.imageUrl)} alt={displayTitle} loading="lazy" />
                      </div>
                    )}
                  </Card>
                )
              })}
          </div>

          <StaticPagination
            currentPage={projectPage}
            totalPages={projects ? projectPages : 0}
            onPageChange={changeProjectPage}
          />
        </div>
      </section>

      {/* ────────────────────── 03 · EXPERIENCE ────────────────────── */}
      <section className="section section-divider" id="experience">
        <div className="wrap">
          <div className="shead sr">
            <div className="shead-left">
              <Badge variant="secondary" className="self-start uppercase tracking-[0.14em]">
                <span className="text-brand">03</span>
                <span>/ {isEn ? 'Journey' : 'Perjalanan'}</span>
              </Badge>
              <h2>{isEn ? 'Experience' : 'Pengalaman'}</h2>
            </div>
            <p className="shead-sub">
              {isEn
                ? 'Professional certifications, field operations leadership, data apprenticeships, and engineering internships.'
                : 'Sertifikasi profesional, manajemen operasional lapangan, magang analitik data, dan rekayasa perangkat lunak.'}
            </p>
          </div>

          {!experiences && (
            <Loading label={loadingLabel} className="timeline">
              <TimelineSkeleton />
            </Loading>
          )}
          <div className="timeline">
            {experiences &&
              visibleExperiences.map((ex, i) => {
                const periodText = !isEn && ex.periodId ? ex.periodId : ex.period
                const roleText = !isEn && ex.titleId ? ex.titleId : ex.title
                const orgText = !isEn && ex.companyId ? ex.companyId : ex.company
                const descText = !isEn && ex.descId ? ex.descId : ex.desc
                const hasCerts = Array.isArray(ex.documents) && ex.documents.some((doc) => doc?.url)

                return (
                  <div className="timeline-item group sr" key={ex.id || `${ex.title}-${i}`}>
                    <div className="timeline-when">
                      <Badge
                        variant="secondary"
                        className="tabular-nums group-hover:border-brand group-hover:bg-accent group-hover:text-brand"
                      >
                        {periodText}
                      </Badge>
                    </div>

                    <div className="timeline-rail" aria-hidden="true">
                      <span className="timeline-dot" />
                    </div>

                    <Card className="timeline-card">
                      <div className="timeline-mobile-when">
                        <Badge
                          variant="secondary"
                          className="tabular-nums group-hover:border-brand group-hover:bg-accent group-hover:text-brand"
                        >
                          {periodText}
                        </Badge>
                      </div>
                      <h3 className="timeline-role">{roleText}</h3>
                      <div className="timeline-org">{orgText}</div>
                      <p className="timeline-desc">{descText}</p>

                      {hasCerts && (
                        <div className="experience-actions">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setActiveDocumentItem({ item: ex, kind: 'certificate' })}
                          >
                            <span>{isEn ? 'View certificate' : 'Lihat sertifikat'}</span>
                            <span className="arw" aria-hidden="true">
                              ↗
                            </span>
                          </Button>
                        </div>
                      )}
                    </Card>
                  </div>
                )
              })}
          </div>

          <StaticPagination
            currentPage={experiencePage}
            totalPages={experiences ? experiencePages : 0}
            onPageChange={changeExperiencePage}
          />
        </div>
      </section>

      {/* ────────────────────── 04 · WRITING ────────────────────── */}
      {(!articles || latest.length > 0) && (
        <section className="section section-divider" id="writing">
          <div className="wrap">
            <div className="shead sr">
              <div className="shead-left">
                <Badge variant="secondary" className="self-start uppercase tracking-[0.14em]">
                  <span className="text-brand">04</span>
                  <span>/ {isEn ? 'Notes' : 'Catatan'}</span>
                </Badge>
                <h2>{isEn ? 'Writing' : 'Tulisan'}</h2>
              </div>
              <Button variant="outline" asChild>
                <Link to="/blog">
                  <span>{isEn ? 'Read all writing' : 'Baca semua tulisan'}</span>
                  <span className="arw" aria-hidden="true">
                    →
                  </span>
                </Link>
              </Button>
            </div>

            {!articles && (
              <Loading label={loadingLabel} className="journal-grid">
                <JournalSkeleton />
              </Loading>
            )}
            <div className="journal-grid">
              {latest.map((a) => {
                const readMins = parseInt(String(a.readTime || '').match(/\d+/)?.[0] || '0', 10)
                return (
                  <Card className="journal-card sr" key={a.slug} asChild>
                    <Link to={`/blog/${a.slug}`}>
                      <div>
                        <div className="journal-card-top">
                          <Badge variant="tag" className={tagColorClass(a.tagColor)}>
                            {isEn && a.tagEn ? a.tagEn : a.tag}
                          </Badge>
                          {readMins > 0 && (
                            <span className="text-[0.74rem] text-ink-muted">
                              {readMins} {isEn ? 'min read' : 'menit baca'}
                            </span>
                          )}
                        </div>

                        <h3>{isEn && a.titleEn ? a.titleEn : a.title}</h3>
                        <p className="journal-excerpt">
                          {getExcerpt(isEn && a.bodyEn?.length ? a.bodyEn : a.body, 135)}
                        </p>
                      </div>

                      <div className="journal-card-foot">
                        <span>{dateTimeLabel(a, language)}</span>
                        <span className="read-cta">
                          <span>{isEn ? 'Read' : 'Baca'}</span>
                          <span aria-hidden="true">↗</span>
                        </span>
                      </div>
                    </Link>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ────────────────────── 05 · CONTACT ────────────────────── */}
      <section className="contact section-divider" id="contact">
        <div className="wrap">
          <Card className="contact-stage sr">
            <div className="contact-stage-inner">
              {resolvedProfileImage && (
                <div className="avatar-ring">
                  <Avatar className="size-full border-[3px] border-card bg-muted">
                    <img
                      className="size-full object-cover"
                      src={resolvedProfileImage}
                      alt="Tyo Pratama Priyanto Putra"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  </Avatar>
                </div>
              )}

              <span className="eyebrow">{localized(contact, 'eyebrow')}</span>

              <h2>
                {localized(contact, 'titleLead')} <em>{localized(contact, 'titleEmphasis')}</em>
              </h2>

              <div className="contact-email-bar">
                <a href={`mailto:${contact.email}`} className="contact-email-link">
                  {contact.email}
                </a>
                <Button
                  variant={copiedEmail ? 'default' : 'outline'}
                  size="icon"
                  onClick={handleCopyEmail}
                  aria-label={copyLabel}
                  title={copyLabel}
                >
                  {copiedEmail ? <Check /> : <Copy />}
                </Button>
              </div>

              <div className="contact-cta-row">
                <Button className={ctaClass} asChild>
                  <a href={`mailto:${contact.email}`}>
                    <span>{isEn ? 'Send an email' : 'Kirim email'}</span>
                    <span className="arw" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </Button>

                {(isEn ? contact.resumeEnUrl : contact.resumeIdUrl) && (
                  <Button
                    variant="outline"
                    className={ctaClass}
                    onClick={() =>
                      setActiveDocumentItem({
                        kind: 'resume',
                        item: {
                          title: 'Resume',
                          documentTitleEn: 'Resume',
                          documentTitleId: 'Resume',
                          documents: [
                            {
                              titleEn: 'Resume preview',
                              titleId: 'Pratinjau resume',
                              url: isEn ? contact.resumeEnUrl : contact.resumeIdUrl,
                            },
                          ],
                        },
                      })
                    }
                  >
                    <span>{isEn ? 'View Resume' : 'Lihat Resume'}</span>
                    <span className="arw" aria-hidden="true">
                      ↗
                    </span>
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      </section>

      {activeDocumentItem && (
        <DocumentModal
          key={`${activeDocumentItem.kind}-${
            activeDocumentItem.item?.id ?? activeDocumentItem.item?.title ?? ''
          }`}
          item={activeDocumentItem.item}
          kind={activeDocumentItem.kind}
          language={language}
          onClose={handleDocumentClose}
        />
      )}
    </>
  )
}
