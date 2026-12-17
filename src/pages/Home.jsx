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
import { useLanguage } from '../context/LanguageContext.jsx'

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

  const [articles, setArticles] = useState([])
  const [content, setContent] = useState(DEFAULT_HOME_CONTENT)
  const [projects, setProjects] = useState(staticProjects)
  const [experiences, setExperiences] = useState(staticExperiences)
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
    fetchArticles().then(setArticles).catch(console.error)
    fetchHomeContent().then(setContent).catch(console.error)
    fetchProjects({ includeHidden: false })
      .then((rows) => {
        if (rows.length) {
          setProjects(
            rows
              .filter((p) => p.isVisible)
              .map((p) => ({
                id: p.id,
                title: p.title,
                titleId: p.titleId,
                desc: p.description,
                descId: p.descriptionId,
                category: p.category,
                categoryId: p.categoryId,
                tech: p.stack || [],
                links: p.projectUrl,
                githubUrl: p.githubUrl,
                documents: Array.isArray(p.documents)
                  ? p.documents
                      .filter((doc) =>
                        typeof doc === 'string'
                          ? !!doc
                          : !!(doc?.url || doc?.publicUrl || doc?.fileUrl || doc?.href),
                      )
                      .map((doc) =>
                        typeof doc === 'string'
                          ? { title: '', url: doc, source: 'link' }
                          : {
                              ...doc,
                              url: doc.url || doc.publicUrl || doc.fileUrl || doc.href,
                            },
                      )
                  : [],
                documentTitle: p.documentTitle || '',
                documentTitleId: p.documentTitleId || p.documentTitle || '',
                documentTitleEn: p.documentTitleEn || '',
                imageUrl: p.imageUrl,
                isPinned: p.isPinned,
                sortOrder: p.sortOrder,
              })),
          )
          setProjectPage(1)
        }
      })
      .catch(console.error)

    fetchExperiences({ includeHidden: false })
      .then((rows) => {
        if (rows.length) {
          setExperiences(
            rows
              .filter((e) => e.isVisible)
              .map((e) => ({
                id: e.id,
                title: e.role,
                titleId: e.roleId,
                company: e.company,
                companyId: e.companyId,
                period: e.period,
                periodId: e.periodId,
                desc: e.description,
                descId: e.descriptionId,
                documents: Array.isArray(e.documents)
                  ? e.documents
                      .filter((doc) =>
                        typeof doc === 'string'
                          ? !!doc
                          : !!(doc?.url || doc?.publicUrl || doc?.fileUrl || doc?.href),
                      )
                      .map((doc) =>
                        typeof doc === 'string'
                          ? { title: '', url: doc, source: 'link' }
                          : {
                              ...doc,
                              url: doc.url || doc.publicUrl || doc.fileUrl || doc.href,
                            },
                      )
                  : [],
                documentTitle: e.documentTitle || '',
                documentTitleId: e.documentTitleId || e.documentTitle || '',
                documentTitleEn: e.documentTitleEn || '',
                isPinned: e.isPinned,
                sortOrder: e.sortOrder,
              })),
          )
          setExperiencePage(1)
        }
      })
      .catch(console.error)
  }, [])

  const latest = sortPinnedThenDate(articles).slice(0, 3)
  const orderedProjects = [...projects].sort(
    (a, b) => Number(!!b.isPinned) - Number(!!a.isPinned) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  )
  const orderedExperiences = sortExperiencesPinnedThenDate(experiences)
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

  const { hero, about, facts, contact } = content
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

  const disciplinePillars = isEn ?
    [
      'OHS / SMK3 & Risk Management',
      'Industrial & Field Operations',
      'Supply Chain & Procurement',
      'Cost Control & Operational Reporting',
    ] :
    [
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
            {/* <div
              className="lead-eyebrow fade"
              aria-label={isEn ? 'Portfolio owner identity' : 'Identitas pemilik portofolio'}
            >
              <span className="dot" />
              <span className="eyebrow">
                Tyo Pratama Priyanto Putra · {localized(hero, 'eyebrow')}
              </span>
            </div> */}

            <h1 className="fade fade-d1 hero-title">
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
            </h1>

            <p className="sub fade fade-d2">{localized(hero, 'subtitle')}</p>

            <div className="actions fade fade-d3">
              <a href="#work" className="btn btn-solid" onClick={scrollTo('contact')}>
                <span>{localized(hero, 'workButton')}</span>
                <span className="arw" aria-hidden="true">
                  ↗
                </span>
              </a>
              <Link to="/blog" className="btn btn-line">
                <span>{localized(hero, 'blogButton')}</span>
              </Link>
            </div>
          </div>

          <aside className="hero-dossier fade fade-d2" aria-label={isEn ? 'Profile summary' : 'Ringkasan profil'}>
            <div>
              <div className="dossier-top">
                <div className="dossier-profile">
                  <div className="dossier-avatar">
                    {resolvedProfileImage && (
                      <img
                        src={resolvedProfileImage}
                        alt="Tyo Pratama Priyanto Putra"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    )}
                  </div>
                  <div>
                    <div className="dossier-name">Tyo Pratama Priyanto Putra</div>
                    <div className="dossier-role">
                      {isEn ? 'K3 Safety · Data · Operations' : 'Ahli K3 Umum · Data · Operasional'}
                    </div>
                  </div>
                </div>
                {/* <span className="dossier-code">ID // 01</span> */}
              </div>

              <div className="dossier-meta-list">
                <div className="dossier-meta-item">
                  <span className="k">{isEn ? 'Based in' : 'Berlokasi di'}</span>
                  <span className="v">{localized(hero, 'basedIn')}</span>
                </div>
                <div className="dossier-meta-item">
                  <span className="k">{isEn ? 'Target Sector' : 'Fokus Industri'}</span>
                  <span className="v">{localized(hero, 'focus')}</span>
                </div>
                <div className="dossier-meta-item">
                  <span className="k">{isEn ? 'Availability' : 'Ketersediaan'}</span>
                  <span className="v">{localized(hero, 'eyebrow')}</span>
                </div>
              </div>
            </div>

            <div className="dossier-footer">
              <span className="dossier-cert-badge">
                <span aria-hidden="true">✦</span>
                <span>AK3 Umum Certified</span>
              </span>
              <a href="#about" onClick={scrollTo('about')} className="dossier-link">
                {isEn ? 'Profile ↓' : 'Profil ↓'}
              </a>
            </div>
          </aside>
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
              <span className="section-index">
                <span className="idx-num">01</span>
                <span>/ {isEn ? 'Profile' : 'Profil'}</span>
              </span>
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
              <div className="eyebrow">
                {isEn ? 'Core Pillars' : 'Pilar Kompetensi'}
              </div>
              <div className="about-pillars">
                {disciplinePillars.map((pillar) => (
                  <span key={pillar} className="about-pillar-chip">
                    {pillar}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="about-narrative sr">
                <p className="lead-copy">{localized(about, 'profile')}</p>
                <p className="detail-copy">{localized(about, 'details')}</p>
              </div>

              <div className="bento-facts sr">
                {facts.map((f, i) => (
                  <div className="bento-fact-card" key={f.k || i}>
                    <div className="bento-fact-top">
                      <span className="k">{!isEn && f.kId ? f.kId : f.k}</span>
                      <span className="idx">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <div className="bento-fact-value">
                      {!isEn && f.vId ? f.vId : f.v}
                      <span className="bento-fact-sub">
                        {!isEn && f.sId ? f.sId : f.s}
                      </span>
                    </div>
                  </div>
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
              <span className="section-index">
                <span className="idx-num">02</span>
                <span>/ {isEn ? 'Projects' : 'Proyek'}</span>
              </span>
              <h2>{isEn ? 'Selected work' : 'Pekerjaan pilihan'}</h2>
            </div>
            <p className="shead-sub">
              {isEn
                ? 'Case studies across financial tracking, farm operations analytics, OHS field audits, and web systems.'
                : 'Studi kasus terpilih di bidang pelacakan keuangan, analitik operasional pertanian, audit K3 lapangan, dan sistem web.'}
            </p>
          </div>

          <div className="work-list">
            {visibleProjects.map((p, i) => {
              const displayTitle = !isEn && p.titleId ? p.titleId : p.title
              const displayDesc = !isEn && p.descId ? p.descId : p.desc
              const displayCategory =
                (!isEn && p.categoryId ? p.categoryId : p.category) ||
                (Array.isArray(p.tags) ? p.tags.map((t) => t.label).join(' · ') : '')
              const hasDocs = Array.isArray(p.documents) && p.documents.some((doc) => doc?.url)
              const hasMedia = Boolean(p.imageUrl)
              const indexLabel = String((projectPage - 1) * ITEMS_PER_PAGE + i + 1).padStart(2, '0')

              return (
                <article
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
                        {displayCategory && (
                          <span className="work-cat-pill">{displayCategory}</span>
                        )}
                        {p.isPinned && (
                          <span className="work-pin-pill">
                            {isEn ? 'Featured' : 'Unggulan'}
                          </span>
                        )}
                      </div>
                    )}

                    <h3>{displayTitle}</h3>
                    <p className="work-desc">{displayDesc}</p>

                    {(p.tech || []).length > 0 && (
                      <div className="work-stack">
                        {(p.tech || []).map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    )}

                    {(p.links || p.githubUrl || hasDocs) && (
                      <div className="work-actions">
                        {p.links && (
                          <a
                            className="btn btn-solid wbtn"
                            href={p.links}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span>{isEn ? 'View project' : 'Lihat proyek'}</span>
                            <span className="arw" aria-hidden="true">
                              ↗
                            </span>
                          </a>
                        )}
                        {p.githubUrl && (
                          <a
                            className="btn btn-line wbtn"
                            href={p.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span>GitHub</span>
                            <span className="arw" aria-hidden="true">
                              ↗
                            </span>
                          </a>
                        )}
                        {hasDocs && (
                          <button
                            type="button"
                            className="btn btn-line wbtn"
                            onClick={() => setActiveDocumentItem({ item: p, kind: 'document' })}
                          >
                            <span>{isEn ? 'View documents' : 'Lihat dokumen'}</span>
                            <span className="arw" aria-hidden="true">
                              ↗
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {hasMedia && (
                    <div className="work-media">
                      <img
                        src={resolveImageSrc(p.imageUrl)}
                        alt={displayTitle}
                        loading="lazy"
                      />
                    </div>
                  )}
                </article>
              )
            })}
          </div>

          <StaticPagination
            currentPage={projectPage}
            totalPages={projectPages}
            onPageChange={changeProjectPage}
          />
        </div>
      </section>

      {/* ────────────────────── 03 · EXPERIENCE ────────────────────── */}
      <section className="section section-divider" id="experience">
        <div className="wrap">
          <div className="shead sr">
            <div className="shead-left">
              <span className="section-index">
                <span className="idx-num">03</span>
                <span>/ {isEn ? 'Journey' : 'Perjalanan'}</span>
              </span>
              <h2>{isEn ? 'Experience' : 'Pengalaman'}</h2>
            </div>
            <p className="shead-sub">
              {isEn
                ? 'Professional certifications, field operations leadership, data apprenticeships, and engineering internships.'
                : 'Sertifikasi profesional, manajemen operasional lapangan, magang analitik data, dan rekayasa perangkat lunak.'}
            </p>
          </div>

          <div className="timeline">
            {visibleExperiences.map((ex, i) => {
              const periodText = !isEn && ex.periodId ? ex.periodId : ex.period
              const roleText = !isEn && ex.titleId ? ex.titleId : ex.title
              const orgText = !isEn && ex.companyId ? ex.companyId : ex.company
              const descText = !isEn && ex.descId ? ex.descId : ex.desc
              const hasCerts = Array.isArray(ex.documents) && ex.documents.some((doc) => doc?.url)

              return (
                <div className="timeline-item sr" key={ex.id || `${ex.title}-${i}`}>
                  <div className="timeline-when">
                    <span className="timeline-period-pill">{periodText}</span>
                  </div>

                  <div className="timeline-rail" aria-hidden="true">
                    <span className="timeline-dot" />
                  </div>

                  <div className="timeline-card">
                    <div className="timeline-mobile-when">
                      <span className="timeline-period-pill">{periodText}</span>
                    </div>
                    <h3 className="timeline-role">{roleText}</h3>
                    <div className="timeline-org">{orgText}</div>
                    <p className="timeline-desc">{descText}</p>

                    {hasCerts && (
                      <div className="experience-actions">
                        <button
                          type="button"
                          className="btn btn-line wbtn"
                          onClick={() =>
                            setActiveDocumentItem({ item: ex, kind: 'certificate' })
                          }
                        >
                          <span>{isEn ? 'View certificate' : 'Lihat sertifikat'}</span>
                          <span className="arw" aria-hidden="true">
                            ↗
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <StaticPagination
            currentPage={experiencePage}
            totalPages={experiencePages}
            onPageChange={changeExperiencePage}
          />
        </div>
      </section>

      {/* ────────────────────── 04 · WRITING ────────────────────── */}
      {latest.length > 0 && (
        <section className="section section-divider" id="writing">
          <div className="wrap">
            <div className="shead sr">
              <div className="shead-left">
                <span className="section-index">
                  <span className="idx-num">04</span>
                  <span>/ {isEn ? 'Notes' : 'Catatan'}</span>
                </span>
                <h2>{isEn ? 'Writing' : 'Tulisan'}</h2>
              </div>
              <Link to="/blog" className="btn btn-line">
                <span>{isEn ? 'Read all writing' : 'Baca semua tulisan'}</span>
                <span className="arw" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>

            <div className="journal-grid">
              {latest.map((a) => {
                const readMins = parseInt(String(a.readTime || '').match(/\d+/)?.[0] || '0', 10)
                return (
                  <Link className="journal-card sr" key={a.slug} to={`/blog/${a.slug}`}>
                    <div>
                      <div className="journal-card-top">
                        <span
                          className={`rounded-full px-3 py-1 text-[0.68rem] uppercase tracking-[0.08em] ${tagColorClass(
                            a.tagColor,
                          )}`}
                        >
                          {isEn && a.tagEn ? a.tagEn : a.tag}
                        </span>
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
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ────────────────────── 05 · CONTACT ────────────────────── */}
      <section className="contact section-divider" id="contact">
        <div className="wrap">
          <div className="contact-stage sr">
            <div className="contact-stage-inner">
              {resolvedProfileImage && (
                <div className="avatar-ring">
                  <div className="avatar">
                    <img
                      src={resolvedProfileImage}
                      alt="Tyo Pratama Priyanto Putra"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  </div>
                </div>
              )}

              <span className="eyebrow">{localized(contact, 'eyebrow')}</span>

              <h2>
                {localized(contact, 'titleLead')}{' '}
                <em>{localized(contact, 'titleEmphasis')}</em>
              </h2>

              <div className="contact-email-bar">
                <a href={`mailto:${contact.email}`} className="contact-email-link">
                  {contact.email}
                </a>
                <button
  type="button"
  onClick={handleCopyEmail}
  className={`copy-pill${copiedEmail ? ' copied' : ''}`}
  aria-label={copiedEmail ? (isEn ? 'Email copied' : 'Email tersalin') : (isEn ? 'Copy email' : 'Salin email')}
  title={copiedEmail ? (isEn ? 'Email copied' : 'Email tersalin') : (isEn ? 'Copy email' : 'Salin email')}
>
  {copiedEmail ? (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="copy-icon"
    >
      <path d="M5 12.5 9.5 17 19 7.5" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="copy-icon"
    >
      <rect x="8" y="8" width="11" height="11" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </svg>
  )}
</button>
              </div>

              <div className="contact-cta-row">
                <a href={`mailto:${contact.email}`} className="btn btn-solid">
                  <span>{isEn ? 'Send an email' : 'Kirim email'}</span>
                  <span className="arw" aria-hidden="true">
                    ↗
                  </span>
                </a>

                {(isEn ? contact.resumeEnUrl : contact.resumeIdUrl) && (
                  <button
                    type="button"
                    className="btn btn-line"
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
                  </button>
                )}
              </div>
            </div>
          </div>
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
