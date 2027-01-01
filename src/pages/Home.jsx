import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useReveal from '../hooks/useReveal.js'
import { fetchArticles } from '../api/articles.js'
import { fetchHomeContent, DEFAULT_HOME_CONTENT, fetchProjects, fetchExperiences } from '../api/homeContent.js'
import { projects as staticProjects, experiences as staticExperiences } from '../data/portfolio.js'
import {
  sortPinnedThenDate,
  sortExperiencesPinnedThenDate,
  getExcerpt,
  resolveImageSrc,
  tagColorClass,
  localizedArticleDate,
  parseReadMinutes,
  badgeClass,
  splitCats,
  projArt,
  safeHref,
} from '../lib/helpers.js'
import Pagination from '../components/Pagination.jsx'
import DocumentModal from '../components/DocumentModal.jsx'
import Icon, { Words } from '../components/Icon.jsx'
import { AboutSkeleton, HeroSkeleton, LatestSkeleton, Sk, WorkSkeleton, XpSkeleton } from '../components/Skeletons.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { pageData } from '../lib/pageData.js'
import { useOnlineCount } from '../lib/presence.js'
import { useLanguage } from '../context/LanguageContext.jsx'

const PER_PAGE = 3
const LATEST = 6
const pad = (n) => String(n).padStart(2, '0')

// Static copy (kept in code on purpose; move to home_content only if it must be editable from admin).
const SKILLS = {
  en: ['OHS / SMK3', 'Hazard Identification & Risk Assessment', 'Industrial Operations', 'Operations Administration', 'Logistics & Procurement', 'Cost Control', 'Data Analysis & Reporting'],
  id: ['K3 / SMK3', 'Identifikasi & Penilaian Risiko', 'Operasional Industri', 'Administrasi Operasional', 'Logistik & Procurement', 'Cost Control', 'Analisis Data & Pelaporan'],
}
const HL = { en: ['OHS & risk control', 'field operations', 'procurement', 'cost control'], id: ['K3 & kendali risiko', 'operasional lapangan', 'pengadaan', 'pengendalian biaya'] }
const STEP_C = ['c-coral', 'c-pink', 'c-mint', 'c-blue', 'c-amber', 'c-lime', 'c-violet']
const RISK = ['#3d8f4a', '#8fb83a', '#e0b22b', '#e07a2b', '#c93b3b']
const bars = (h) => h.flatMap((n, c) => Array.from({ length: n }, (_, k) => (4 - k) * 5 + c)) // column heights → cells, bottom-up
// Heat map for the risk areas: top-left = highest risk.
const heat = (i) => RISK[Math.round((4 - Math.floor(i / 5) + (4 - (i % 5))) / 2)]
// Cells lit on the 5×5 grid per area; colour null = risk heat-map colours.
const AREA_GRID = [
  [[0, 6, 12, 18, 24], null],
  [[0, 1, 2, 5, 6, 10], null],
  [[0, 1, 2, 7, 8, 9, 12, 13, 16, 17, 18, 23, 24], '#3d8f4a'],
  [[0, 1, 2, 3, 5, 6, 7, 10, 11, 12, 13, 15, 16, 20, 21, 22], '#2f3cff'],
  [[0, 1, 2, 7, 12, 13, 14, 19, 24], '#c97a12'],
  [bars([5, 4, 3, 3, 2]), '#c25b5b'],
  [bars([1, 2, 3, 4, 5]), '#8a55d0'],
]
const STEPS = {
  en: [
    ['OHS / SMK3', 'Run site inspections and safety briefings, and keep SMK3 records complete and ready for audit. Certified AK3 Umum by Kemnaker.', 'safety first'],
    ['Risk assessment', 'Identify hazards, score each one by likelihood and severity, and put controls where the risk is highest.', 'likelihood × severity'],
    ['Operations', 'Plan the daily work, brief the crew, check equipment, and track progress against schedule. Three years of it, on four plots.', 'show up early'],
    ['Administration', 'Keep letters, permits, approvals, and reports in order, on time, and easy to find when someone asks.', 'leave a paper trail'],
    ['Logistics & procurement', 'Compare vendors, plan purchases, and track stock in and out so the job never waits for materials.', 'in → out, no gaps'],
    ['Cost control', 'Track cost per site, per item, and per week, compare budget with actual, and find where money leaks.', 'budget vs actual'],
    ['Data & reporting', 'Turn field records into clear tables and charts a manager can act on. 218 transactions, one annual report.', 'numbers, not guesses'],
  ],
  id: [
    ['K3 / SMK3', 'Menjalankan inspeksi dan safety briefing, serta menjaga dokumen SMK3 lengkap dan siap diaudit. Bersertifikat AK3 Umum dari Kemnaker.', 'safety first'],
    ['Penilaian risiko', 'Mengidentifikasi bahaya, menilai peluang dan keparahannya, lalu memasang pengendalian di titik risiko tertinggi.', 'peluang × keparahan'],
    ['Operasional', 'Merencanakan kerja harian, memberi arahan kru, mengecek alat, dan memantau progres terhadap jadwal. Tiga tahun di empat lahan.', 'datang lebih awal'],
    ['Administrasi', 'Menjaga surat, izin, persetujuan, dan laporan tetap rapi, tepat waktu, dan mudah ditemukan saat dibutuhkan.', 'semua tercatat'],
    ['Logistik & procurement', 'Membandingkan vendor, merencanakan pembelian, dan memantau stok masuk-keluar supaya pekerjaan tidak pernah menunggu material.', 'masuk → keluar, tanpa bolong'],
    ['Cost control', 'Memantau biaya per lokasi, per barang, dan per minggu, membandingkan anggaran dengan realisasi, lalu menemukan kebocoran.', 'anggaran vs realisasi'],
    ['Data & laporan', 'Mengubah catatan lapangan menjadi tabel dan grafik yang bisa langsung dipakai atasan. 218 transaksi, satu laporan tahunan.', 'angka, bukan tebakan'],
  ],
}
const DECK_COLORS = ['#4763d6', '#b5483f', '#8a55d0', '#2e7a3c', '#a8600b']
const DECK_ART = ['p0 s1', 'p1 s0', 'p0 s2', 'p2 s3', 'p1 s4']
const FACT_C = ['c-blue', 'c-pink', 'c-lime', 'c-violet']

const T = {
  en: {
    hi: "Hi, I'm Tyo", note: 'AK3 Umum certified', focusOn: 'Skilled in', viewResume: 'View resume', writing: 'Writing',
    about: 'About', work: 'Work', xp: 'Experience', contact: 'Contact', sections: 'Sections',
    projectsN: (n) => `${n} projects`, rolesN: (n) => `${n} roles & certificates`, articlesN: (n) => `${n} articles`, sayHello: 'Let’s talk',
    sayA: 'On site, I bring', sayB: 'and', sayC: 'every call backed by numbers.',
    howK: 'How I work', howH: 'Seven skills, ready from week one.', howSub: 'From the morning safety briefing to the monthly cost report: the work I can take on for an operations team.',
    workH: 'Proof of work', workSub: 'Real projects with real numbers: field records, annual reports, and the systems I built to run a working farm.',
    featured: 'Featured', viewProject: 'View project', docs: 'Documents',
    xpH: 'Track record', xpSub: 'National OHS certification from Kemnaker and BNSP, three years of daily field operations, plus data and software internships.',
    cert: 'Certificate', current: 'Current',
    writeH2: 'How I think, in writing', readAll: 'Read all writing', minRead: 'min read', read: 'Read', pinned: 'pinned', prev: 'Previous', next: 'Next',
    sendEmail: 'Email me', copyAria: 'Copy email', copied: 'Email copied', target: 'Looking for', online: 'online', awake: 'awake', asleep: 'asleep', visitorsNow: 'people on this site right now', localTime: 'Local time · WIB',
    loading: 'Loading content…',
  },
  id: {
    hi: 'Halo, saya Tyo', note: 'Bersertifikat AK3 Umum', focusOn: 'Menguasai', viewResume: 'Lihat resume', writing: 'Tulisan',
    about: 'Tentang', work: 'Pekerjaan', xp: 'Pengalaman', contact: 'Kontak', sections: 'Bagian',
    projectsN: (n) => `${n} proyek`, rolesN: (n) => `${n} peran & sertifikat`, articlesN: (n) => `${n} tulisan`, sayHello: 'Mari bicara',
    sayA: 'Di lokasi kerja, saya membawa', sayB: 'dan', sayC: 'setiap keputusan didukung angka.',
    howK: 'Cara saya bekerja', howH: 'Tujuh keahlian, siap sejak minggu pertama.', howSub: 'Dari safety briefing pagi sampai laporan biaya bulanan: pekerjaan yang bisa saya pegang di tim operasional.',
    workH: 'Bukti kerja', workSub: 'Proyek nyata dengan angka nyata: catatan lapangan, laporan tahunan, dan sistem yang saya bangun untuk menjalankan usaha tani.',
    featured: 'Unggulan', viewProject: 'Lihat proyek', docs: 'Dokumen',
    xpH: 'Rekam jejak', xpSub: 'Sertifikasi K3 nasional dari Kemnaker dan BNSP, tiga tahun operasional lapangan harian, serta magang data dan perangkat lunak.',
    cert: 'Sertifikat', current: 'Saat ini',
    writeH2: 'Cara saya berpikir, lewat tulisan', readAll: 'Baca semua tulisan', minRead: 'menit baca', read: 'Baca', pinned: 'disematkan', prev: 'Sebelumnya', next: 'Berikutnya',
    sendEmail: 'Kirim email', copyAria: 'Salin email', copied: 'Email tersalin', target: 'Mencari', online: 'online', awake: 'terjaga', asleep: 'tidur', visitorsNow: 'orang sedang membuka situs ini', localTime: 'Waktu lokal · WIB',
    loading: 'Memuat konten…',
  },
}

const normalizeDocs = (documents) =>
  (Array.isArray(documents) ? documents : [])
    .map((doc) => (typeof doc === 'string' ? { title: '', url: doc, source: 'link' } : { ...doc, url: doc?.url || doc?.publicUrl || doc?.fileUrl || doc?.href }))
    .filter((doc) => safeHref(doc.url))

// Database rows and the static fallback in data/portfolio.js share one shape from here on.
const toProject = (p) => ({
  ...p,
  isPinned: p.isPinned ?? p.featured,
  description: p.description ?? p.desc,
  descriptionId: p.descriptionId ?? p.descId,
  stack: p.stack ?? p.tech ?? [],
  projectUrl: safeHref(p.projectUrl ?? p.links),
  githubUrl: safeHref(p.githubUrl),
  documents: normalizeDocs(p.documents),
})
const toExperience = (e) => ({
  ...e,
  role: e.role ?? e.title,
  roleId: e.roleId ?? e.titleId,
  description: e.description ?? e.desc,
  descriptionId: e.descriptionId ?? e.descId,
  documents: normalizeDocs(e.documents),
})

function heroTitle(text) {
  return String(text || '')
    .split(/(#.*?#|\*.*?\*)/g)
    .filter(Boolean)
    .map((part, i) =>
      part.length > 2 && part[0] === '#' && part.endsWith('#') ? <em key={i}>{part.slice(1, -1)}</em>
      : part.length > 2 && part[0] === '*' && part.endsWith('*') ? <em key={i} className="u">{part.slice(1, -1)}</em>
      : <span key={i}>{part}</span>,
    )
}

const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Skill pill that slides to the next word every 2.4 s. Its words are static constants, never user input.
function Rotor({ words }) {
  const ref = useRef(null)
  useEffect(() => {
    const r = ref.current
    if (!r) return undefined
    const size = () => { r.style.width = r.firstElementChild.offsetWidth + 3 + 'px' }
    size()
    let rot = 0
    const id = setInterval(() => {
      if (document.hidden) return
      rot = (rot + 1) % words.length
      const old = r.firstElementChild
      const nu = document.createElement('span')
      nu.textContent = words[rot]
      nu.className = 'in'
      r.append(nu)
      r.style.width = nu.offsetWidth + 3 + 'px'
      old.classList.add('out')
      nu.classList.add('go') // offsetWidth above flushed layout, so this transitions
      setTimeout(() => { old.remove(); nu.className = '' }, reducedMotion() ? 0 : 500)
    }, 2400)
    window.addEventListener('resize', size)
    return () => {
      clearInterval(id)
      window.removeEventListener('resize', size)
    }
  }, [words])
  // The effect swaps the children itself; the key remounts the pill when the language changes.
  return <span className="rotor" ref={ref} aria-hidden="true" key={words[0]}><span>{words[0]}</span></span>
}

// Card fan: 7 fixed cards (grey ends). A click gathers them, zooms in with the card colour, then jumps to the section.
function Deck({ cards, label }) {
  const [vw, setVw] = useState(1280) // SSR default; real width after mount
  const [gather, setGather] = useState(null)
  const zoneRef = useRef(null)
  const wipeRef = useRef(null)
  const busy = useRef(false)

  useEffect(() => {
    // Watch the zone itself: window 'resize' misses some width changes (embedded panes, zoom), leaving cards spread for the old width.
    const ro = new ResizeObserver(([e]) => setVw(e.contentRect.width))
    ro.observe(zoneRef.current)
    return () => ro.disconnect()
  }, [])

  const m = vw < 680
  // Card size and tilt match .dcard in index.css. Phones drop the grey end cards: there is no room for them.
  const [W, H, tilt, dMax] = m ? [120, 200, 4, 2] : [230, 340, 6, 3]
  const rad = (dMax * tilt * Math.PI) / 180
  const outerHalf = (W * Math.cos(rad) + H * Math.sin(rad)) / 2 // half width of the tilted outer card
  const step = Math.min(m ? 62 : 150, (vw / 2 - 14 - outerHalf) / dMax) // widest spread that keeps every card on screen
  const k = m ? 5 : 10

  const open = async (i, target, btn) => {
    const sec = document.getElementById(target)
    if (!sec || busy.current) return
    if (reducedMotion()) return sec.scrollIntoView()
    busy.current = true
    setGather(i)
    await new Promise((r) => setTimeout(r, 420))
    const r = btn.getBoundingClientRect()
    const floor = zoneRef.current.getBoundingClientRect().bottom
    const w = wipeRef.current
    w.style.background = DECK_COLORS[i - 1]
    w.textContent = cards[i - 1][1]
    w.hidden = false
    const from = `inset(${r.top}px ${window.innerWidth - r.right}px ${Math.max(0, window.innerHeight - Math.min(r.bottom, floor))}px ${r.left}px round 26px)`
    await w.animate([{ clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 560, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' }).finished
    sec.scrollIntoView({ behavior: 'instant' })
    setGather(null)
    await w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }).finished
    w.getAnimations().forEach((a) => a.cancel())
    w.hidden = true
    busy.current = false
  }

  return (
    <>
      <div className="deck-zone" ref={zoneRef}>
        <div className="deck" role="group" aria-label={label}>
          {Array.from({ length: 7 }, (_, i) => {
            const d = i - 3
            const style = gather !== null
              ? { '--x': '0px', '--y': '16px', '--r': `${((i % 3) - 1) * 4}deg`, zIndex: i === gather ? 30 : 10 - Math.abs(d) }
              : { '--x': `${d * step}px`, '--y': `${d * d * k}px`, '--r': `${d * tilt}deg`, zIndex: 10 - Math.abs(d) }
            const c = cards[i - 1]
            if (Math.abs(d) > dMax) return null
            if (!c) return <div className="dcard blank" style={style} aria-hidden="true" key={i} />
            return (
              <button type="button" className={`dcard${i > 3 ? ' r' : ''}`} style={{ ...style, '--c': DECK_COLORS[i - 1] }} key={i} onClick={(e) => open(i, c[0], e.currentTarget)}>
                <span className="top"><span>{c[1]}</span><span className="n num">{pad(i)}</span></span>
                <span className="sub">{c[2]}</span>
                <span className={`art ${DECK_ART[i - 1]}`} aria-hidden="true" />
              </button>
            )
          })}
        </div>
      </div>
      <div className="wipe" ref={wipeRef} hidden aria-hidden="true" />
    </>
  )
}

function useWib() {
  const [now, setNow] = useState(null) // null during SSR so the prerendered HTML never shows a stale time
  useEffect(() => {
    const tick = () => {
      const time = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false })
      const h = +time.slice(0, 2)
      setNow({ time, h, awake: h >= 7 && h < 18 }) // 07:00–17:59 WIB; .clock .bar b in index.css draws the same range
    }
    tick()
    const id = setInterval(tick, 30000)
    return () => clearInterval(id)
  }, [])
  return now
}

export default function Home() {
  const { language } = useLanguage()
  const isEn = language === 'en'
  const t = T[language]
  const L = (obj, key) => obj?.[isEn ? key : `${key}Id`] || obj?.[key] || ''

  // undefined = still loading (skeleton); an empty table falls back to the static content.
  const [articles, setArticles] = useState(() => pageData().articles)
  const [content, setContent] = useState(() => pageData().content)
  const [projects, setProjects] = useState(() => pageData().projects)
  const [experiences, setExperiences] = useState(() => pageData().experiences)
  const [projectPage, setProjectPage] = useState(1)
  const [experiencePage, setExperiencePage] = useState(1)
  const [step, setStep] = useState('0')
  const [doc, setDoc] = useState(null)
  const [copied, setCopied] = useState(false)
  const [trackIdx, setTrackIdx] = useState(1)
  const trackRef = useRef(null)
  const stepsRef = useRef(null)
  const wib = useWib()
  const online = useOnlineCount()
  const closeDoc = useCallback(() => setDoc(null), [])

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

  useReveal([articles, content, projects, experiences, projectPage, experiencePage, language])

  // Keep the active tab visible when the strip scrolls sideways on phones.
  useEffect(() => {
    const strip = stepsRef.current
    const tab = strip?.querySelector('[data-state="active"]')
    if (strip && tab && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
    }
  }, [step])

  const { hero, about, facts, contact } = content ?? DEFAULT_HOME_CONTENT
  const latest = sortPinnedThenDate(articles ?? []).slice(0, LATEST)
  const orderedProjects = (projects?.length ? projects : staticProjects)
    .map(toProject)
    .sort((a, b) => Number(!!b.isPinned) - Number(!!a.isPinned) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
  const orderedExperiences = sortExperiencesPinnedThenDate((experiences?.length ? experiences : staticExperiences).map(toExperience))
  const visibleProjects = orderedProjects.slice((projectPage - 1) * PER_PAGE, projectPage * PER_PAGE)
  const visibleExperiences = orderedExperiences.slice((experiencePage - 1) * PER_PAGE, experiencePage * PER_PAGE)

  const photo = contact.profileImage
    ? /^https?:/.test(contact.profileImage) ? resolveImageSrc(contact.profileImage) : `${import.meta.env.BASE_URL}${String(contact.profileImage).replace(/^\//, '')}`
    : ''
  const resumeUrl = isEn ? contact.resumeEnUrl : contact.resumeIdUrl
  const openResume = () => setDoc({ kind: 'resume', item: { title: 'Resume', documents: [{ url: resumeUrl }] } })

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${contact.email}`
    }
  }

  const changePage = (setter, id) => (n) => {
    setter(n)
    requestAnimationFrame(() => scrollToId(id))
  }

  const slide = (dir) => {
    const tr = trackRef.current
    tr?.scrollBy({ left: dir * (tr.firstElementChild.offsetWidth + 18), behavior: reducedMotion() ? 'auto' : 'smooth' })
  }
  const onTrackScroll = () => {
    const tr = trackRef.current
    const w = tr.firstElementChild.offsetWidth + 18
    const next = Math.min(tr.children.length, Math.round(tr.scrollLeft / w) + 1)
    if (next !== trackIdx) setTrackIdx(next)
  }

  const deckCards = [
    ['about', t.about, facts.slice(0, 2).map((f) => L(f, 'v')).join(' · ')],
    ['work', t.work, t.projectsN(orderedProjects.length)],
    ['experience', t.xp, t.rolesN(orderedExperiences.length)],
    ['writing', t.writing, t.articlesN(articles?.length ?? 0)],
    ['contact', t.contact, t.sayHello],
  ]
  const hl = HL[language]
  const [stepName, stepText, stepHand] = STEPS[language][+step]
  const [lit, litColor] = AREA_GRID[+step]

  return (
    <main>
      {/* ── Hero ── */}
      <section className="hero wrap" id="home">
        <div className="hello">
          <p className="note" aria-hidden="true">
            <span>{t.note}</span>
            <svg viewBox="0 0 70 26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 6c18 14 40 16 62 8" /><path d="m56 8 8 6-9 4" /></svg>
          </p>
          {photo && <img className="face" src={photo} alt="Tyo Pratama Priyanto Putra" width="92" height="92" />}
          <span className="bubble"><span>{t.hi}</span><Icon name="hand" className="ico wave" /></span>
        </div>

        {/* The full name is the h1: Google uses it as the result title. */}
        <h1><Words text="Tyo Pratama Priyanto Putra" className="rise" /></h1>
        {content ? (
          <>
            <p className="statement fade-up">{heroTitle(L(hero, 'titleText'))}</p>
            <p className="rotor-line fade-up">
              <span>{t.focusOn}</span>
              <Rotor words={SKILLS[language]} />
              <span className="sr-only">{SKILLS[language].join(', ')}</span>
            </p>
            <p className="hero-sub fade-up">{L(hero, 'subtitle')}</p>
          </>
        ) : (
          <HeroSkeleton label={t.loading} />
        )}
        <div className="hero-cta">
          <Button asChild>
            <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToId('contact') }}>{L(hero, 'workButton')}<Icon name="e" /></a>
          </Button>
          {/* Recruiters look for the resume first; the blog stays in the nav and the icon row. */}
          {resumeUrl
            ? <Button variant="outline" onClick={openResume}><Icon name="doc" />{t.viewResume}</Button>
            : <Button variant="outline" asChild><Link to="/blog">{L(hero, 'blogButton')}</Link></Button>}
        </div>
        <div className="socials">
          <a href="https://www.linkedin.com/in/tyo-pratama/" target="_blank" rel="me noreferrer" aria-label="LinkedIn"><Icon name="in" className="" /></a>
          <a href={`mailto:${contact.email}`} aria-label="Email"><Icon name="mail" className="" /></a>
          {resumeUrl && <button type="button" onClick={openResume} aria-label={t.viewResume}><Icon name="doc" className="" /></button>}
          <Link to="/blog" aria-label={t.writing}><Icon name="pen" className="" /></Link>
        </div>
        <Deck cards={deckCards} label={t.sections} />
      </section>

      {/* ── About ── */}
      <section className="sec wrap" id="about">
        <div className="sec-head"><div><Badge variant="eyebrow" className="c-blue">{t.about}</Badge></div></div>
        <p className="big-say sr">
          {t.sayA} <span className="hl b">{hl[0]}</span>, <span className="hl p">{hl[1]}</span>, <span className="hl l">{hl[2]}</span> {t.sayB} <span className="hl s">{hl[3]}</span> — {t.sayC}
        </p>
        <div className="about-cols sr">
          {content ? (
            <>
              <p className="lead">{L(about, 'profile')}</p>
              <p className="det">{L(about, 'details')}</p>
            </>
          ) : (
            <AboutSkeleton label={t.loading} />
          )}
        </div>
        <div className="facts">
          {facts.map((f, i) => (
            <Card className="fact sr" key={f.k || i}>
              <Badge className={`${FACT_C[i % 4]} num self-start`}>{pad(i + 1)}</Badge>
              <div className="k">{L(f, 'k')}</div>
              {content ? (
                <>
                  <div className="v num">{L(f, 'v')}</div>
                  <div className="s">{L(f, 's').trim()}</div>
                </>
              ) : (
                <Sk w="70%" h="36px" style={{ marginTop: 8 }} />
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* ── How I work ── */}
      <section className="sec wrap" id="process">
        <div className="sec-head">
          <div>
            <Badge variant="eyebrow" className="c-pink">{t.howK}</Badge>
            <h2 className="sr split-host"><Words text={t.howH} /></h2>
          </div>
          <p>{t.howSub}</p>
        </div>
        <Tabs value={step} onValueChange={setStep}>
          <TabsList className="steps" ref={stepsRef} aria-label={t.howK}>
            {STEPS[language].map(([name], i) => (
              <Fragment key={i}>
                {i > 0 && <i className="bar" aria-hidden="true" />}
                <TabsTrigger value={String(i)} className={STEP_C[i]}>{name}</TabsTrigger>
              </Fragment>
            ))}
          </TabsList>
          <TabsContent value={step} className="step-panel">
            <div>
              <div className="big num">{pad(+step + 1)}</div>
              <h3>{stepName}</h3>
              <p>{stepText}</p>
              <div className="hand">{stepHand}</div>
            </div>
            <div className="matrix" aria-hidden="true">
              {Array.from({ length: 25 }, (_, i) => (
                <i key={i} className={lit.includes(i) ? 'on' : ''} style={{ background: litColor || heat(i) }} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* ── Selected work ── */}
      <section className="sec wrap" id="work">
        <div className="sec-head">
          <div>
            <Badge variant="eyebrow" className="c-lime">{t.work}</Badge>
            <h2 className="sr split-host"><Words text={t.workH} /></h2>
          </div>
          <p>{t.workSub}</p>
        </div>
        <div className="work-list">
          {!projects ? (
            <WorkSkeleton label={t.loading} />
          ) : (
            visibleProjects.map((p, i) => {
              const title = L(p, 'title')
              const art = projArt(p.title)
              const cats = splitCats(isEn ? p.category : p.categoryId || p.category)
              return (
                <Card className="wcard sr" role="article" key={p.id || p.title}>
                  <div className="wmedia" style={{ '--c': art.color }}>
                    {p.imageUrl ? (
                      <img src={resolveImageSrc(p.imageUrl)} alt={title} loading="lazy" />
                    ) : (
                      <div className={`art ${art.cls}`} aria-hidden="true" />
                    )}
                    <span className="wn num">{pad((projectPage - 1) * PER_PAGE + i + 1)}</span>
                  </div>
                  <div className="wbody">
                    <div className="wmeta">
                      {p.isPinned && <Badge className="c-lime">{t.featured}</Badge>}
                      {cats.map((c) => <Badge key={c} className={badgeClass(c)}>{c}</Badge>)}
                    </div>
                    <h3>{title}</h3>
                    <p>{L(p, 'description')}</p>
                    {p.stack.length > 0 && (
                      <div className="stack">{p.stack.map((s) => <span key={s} className={badgeClass(s)}>{s}</span>)}</div>
                    )}
                    <div className="wlinks">
                      {p.projectUrl && (
                        <Button size="sm" asChild><a href={p.projectUrl} target="_blank" rel="noreferrer">{t.viewProject}<Icon name="ne" /></a></Button>
                      )}
                      {p.githubUrl && (
                        <Button variant="outline" size="sm" asChild><a href={p.githubUrl} target="_blank" rel="noreferrer">GitHub<Icon name="ne" /></a></Button>
                      )}
                      {p.documents.length > 0 && (
                        <Button variant="outline" size="sm" onClick={() => setDoc({ item: p, kind: 'document' })}><Icon name="doc" />{t.docs}</Button>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })
          )}
        </div>
        {projects && (
          <Pagination currentPage={projectPage} totalPages={Math.ceil(orderedProjects.length / PER_PAGE)} totalItems={orderedProjects.length} itemsPerPage={PER_PAGE} onPageChange={changePage(setProjectPage, 'work')} />
        )}
      </section>

      {/* ── Experience ── */}
      <section className="sec wrap" id="experience">
        <div className="sec-head">
          <div>
            <Badge variant="eyebrow" className="c-violet">{t.xp}</Badge>
            <h2 className="sr split-host"><Words text={t.xpH} /></h2>
          </div>
          <p>{t.xpSub}</p>
        </div>
        <Card className="xp">
          {!experiences ? (
            <XpSkeleton label={t.loading} />
          ) : (
            visibleExperiences.map((x) => (
              <div className="xrow sr" key={x.id || `${x.role}-${x.period}`}>
                <div className="xwhen">
                  <span className="num">{L(x, 'period')}</span>
                  {x.isPinned && <Badge className="c-lime">{t.current}</Badge>}
                </div>
                <div>
                  <h3>{L(x, 'role')}</h3>
                  <div className="xorg">{L(x, 'company')}</div>
                  <p>{L(x, 'description')}</p>
                </div>
                <div>
                  {x.documents.length > 0 && (
                    <Button variant="outline" size="sm" onClick={() => setDoc({ item: x, kind: 'certificate' })}><Icon name="doc" />{t.cert}</Button>
                  )}
                </div>
              </div>
            ))
          )}
        </Card>
        {experiences && (
          <Pagination currentPage={experiencePage} totalPages={Math.ceil(orderedExperiences.length / PER_PAGE)} totalItems={orderedExperiences.length} itemsPerPage={PER_PAGE} onPageChange={changePage(setExperiencePage, 'experience')} />
        )}
      </section>

      {/* ── Writing ── */}
      {(!articles || latest.length > 0) && (
        <section className="band" id="writing">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <Badge variant="eyebrow" className="c-sky">{t.writing}</Badge>
                <h2 className="sr split-host"><Words text={t.writeH2} /></h2>
              </div>
              <Button variant="outline" asChild><Link to="/blog">{t.readAll}<Icon name="e" /></Link></Button>
            </div>
            <div className="track" ref={trackRef} onScroll={articles ? onTrackScroll : undefined} role="region" aria-label={t.writing}>
              {!articles ? (
                <LatestSkeleton label={t.loading} />
              ) : (
                latest.map((a) => {
                  const mins = parseReadMinutes(a.readTime)
                  // No picture: same pattern generator as projects, seeded by slug so each article keeps its look. Pure CSS, no extra request.
                  const art = a.urlPicture ? null : projArt(a.slug)
                  return (
                    <Link to={`/blog/${a.slug}`} className="acard" key={a.slug}>
                      {art
                        ? <div className="img gen" style={{ '--c': art.color }} aria-hidden="true"><div className={`art ${art.cls}`} /></div>
                        : <div className="img"><img src={resolveImageSrc(a.urlPicture)} alt="" loading="lazy" /></div>}
                      <div className="lbl">
                        <Badge className={tagColorClass(a.tagColor)}><Icon name="check" />{a.tag}</Badge>
                        {a.isPinned && <b>{t.pinned}</b>}
                      </div>
                      <h3>{isEn && a.titleEn ? a.titleEn : a.title}</h3>
                      <p>{getExcerpt(isEn && a.bodyEn?.length ? a.bodyEn : a.body, 180)}</p>
                      <div className="meta">
                        <span className="num">{localizedArticleDate(a.date, language)}{mins ? ` · ${mins} ${t.minRead}` : ''}</span>
                        <b>{t.read} →</b>
                      </div>
                    </Link>
                  )
                })
              )}
            </div>
            {articles && latest.length > 1 && (
              <div className="track-nav">
                <Button variant="round" onClick={() => slide(-1)} aria-label={t.prev}><Icon name="w" /></Button>
                <span className="num">{trackIdx} / {latest.length}</span>
                <Button variant="round" onClick={() => slide(1)} aria-label={t.next}><Icon name="e" /></Button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Contact ── */}
      <section className="blue contact" id="contact">
        <div className="wrap contact-grid">
          <div>
            <Badge variant="eyebrow" className="c-lime">{L(contact, 'eyebrow')}</Badge>
            <h2>{L(contact, 'titleLead')} <em>{L(contact, 'titleEmphasis')}</em></h2>
            <p className="say"><b>{L(hero, 'basedIn')}.</b> {t.target}: {L(hero, 'focus')}.</p>
            <div className="mailrow">
              <Button variant="lime" asChild><a href={`mailto:${contact.email}`}>{t.sendEmail}<Icon name="ne" /></a></Button>
              <Button variant="outline" onClick={copyEmail} aria-label={copied ? t.copied : t.copyAria}>
                <Icon name={copied ? 'check' : 'copy'} />
                <span>{contact.email}</span>
              </Button>
              {resumeUrl && <Button variant="outline" onClick={openResume}><Icon name="doc" />{t.viewResume}</Button>}
            </div>
          </div>
          <div className="clocks">
            <div className="clock lime">
              <div className="row"><span>Kediri, ID</span><Badge className="c-blue">{L(hero, 'eyebrow')}</Badge></div>
              <div className="time num">{wib?.time ?? '--:--'}</div>
              <div className="row" style={{ marginTop: 6 }}>
                <span style={{ fontWeight: 500 }}>{t.localTime}</span>
                {wib && <Badge className={wib.awake ? 'c-mint' : 'c-violet'}>{wib.awake ? t.awake : t.asleep}</Badge>}
              </div>
              <div className="bar" aria-hidden="true"><b />{wib && <i style={{ left: `${(wib.h / 24) * 100}%` }} />}</div>
            </div>
            <div className="clock visitors" aria-live="polite">
              <div className="time num">{online ?? '–'}</div>
              <div className="row" style={{ marginTop: 6 }}>
                <span style={{ fontWeight: 500 }}>{t.visitorsNow}</span>
                <Badge className="c-mint"><i className="live-dot" aria-hidden="true" />{t.online}</Badge>
              </div>
            </div>
            <div className="clock">
              <div className="row"><span>AK3 Umum</span><Badge className="c-amber">BNSP · Kemnaker</Badge></div>
              <div className="time" style={{ fontSize: '1.55rem', marginTop: 10, lineHeight: 1.1 }}>{L(hero, 'focus')}</div>
            </div>
          </div>
        </div>
      </section>

      {doc && <DocumentModal key={`${doc.kind}-${doc.item?.id ?? doc.item?.title ?? ''}`} item={doc.item} kind={doc.kind} language={language} onClose={closeDoc} />}
    </main>
  )
}
