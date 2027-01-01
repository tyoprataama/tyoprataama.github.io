import { useEffect, useState } from 'react'
import { DEFAULT_HOME_CONTENT, fetchHomeContent, saveHomeContent, fetchProjects, saveProject, deleteProject, fetchExperiences, saveExperience, deleteExperience } from '../api/homeContent.js'
import { projects as defaultProjects, experiences as defaultExperiences } from '../data/portfolio.js'
import { Loading, PanelSkeleton } from '../components/Skeletons.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ImageInput from '../components/ImageInput.jsx'
import DocumentManagerInput from '../components/DocumentManagerInput.jsx'
import Icon from '../components/Icon.jsx'
import { AdminHead, Check, Field, LangSwitch, RowActions, chipsOf } from '../components/AdminKit.jsx'
import { badgeClass, projArt, resolveImageSrc, sortExperiencesPinnedThenDate, splitCats } from '../lib/helpers.js'
import Pagination from '../components/Pagination.jsx'
import { deleteStorageUrls, isBucketUrl } from '../lib/storage.js'

const blankProject = { title: '', category: '', description: '', imageUrl: '', projectUrl: '', githubUrl: '', stack: [], documents: [], documentTitle: '', documentTitleId: '', documentTitleEn: '', sortOrder: 0, isPinned: false, isVisible: true }
const blankExperience = { company: '', role: '', period: '', description: '', achievements: [], documents: [], documentTitle: '', documentTitleId: '', documentTitleEn: '', sortOrder: 0, isPinned: false, isVisible: true }
const ITEMS_PER_PAGE = 5
const FACT_C = ['c-blue', 'c-pink', 'c-lime', 'c-violet']
const TABS = [['home', 'Hero, About & Kontak', 'c-blue'], ['projects', 'Proyek', 'c-lime'], ['experience', 'Pengalaman', 'c-violet']]
const pad = (n) => String(n).padStart(2, '0')
const toList = (v) => (Array.isArray(v) ? v : String(v || '').split(',').map((s) => s.trim()).filter(Boolean))

// Project image, or the generated art the site shows when there is none.
function ProjectThumb({ project }) {
  const art = projArt(project.title)
  return (
    <div className="thumb" style={{ '--c': art.color }}>
      {project.imageUrl ? <img src={resolveImageSrc(project.imageUrl)} alt="" loading="lazy" /> : <div className={`art ${art.cls}`} />}
    </div>
  )
}

function Panel({ title, count, countClass, actions, children }) {
  return (
    <Card className="panel">
      <div className="panel-head">
        <h2>{title}{count !== undefined && <Badge className={`${countClass} num`}>{count}</Badge>}</h2>
        {actions}
      </div>
      {children}
    </Card>
  )
}

export default function HomeManager({ onBack, onLogout }) {
  const [tab, setTab] = useState('home')
  const [editLanguage, setEditLanguage] = useState('id')
  const [content, setContent] = useState(DEFAULT_HOME_CONTENT)
  const [projectList, setProjectList] = useState([])
  const [experienceList, setExperienceList] = useState([])
  const [projectEdit, setProjectEdit] = useState(null)
  const [experienceEdit, setExperienceEdit] = useState(null)
  const [projectPage, setProjectPage] = useState(1)
  const [experiencePage, setExperiencePage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const en = editLanguage === 'en'

  const refresh = async () => {
    setLoading(true); setError('')
    try {
      const [c, p, e] = await Promise.all([fetchHomeContent(), fetchProjects(), fetchExperiences()])
      setContent(c); setProjectList(p); setExperienceList(e)
    } catch (err) { setError(err.message || 'Gagal memuat data.') }
    finally { setLoading(false) }
  }
  useEffect(() => { refresh() }, [])
  useEffect(() => {
    if (!notice) return undefined
    const timeoutId = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timeoutId)
  }, [notice])

  // Home content: no suffix = English, `Id` = Indonesian.
  const localizedKey = (key) => (en ? key : `${key}Id`)
  const getLocalized = (object, key) => object?.[localizedKey(key)] ?? object?.[key] ?? ''
  const setSection = (section, key, value) => setContent((old) => ({ ...old, [section]: { ...old[section], [localizedKey(key)]: value } }))
  const setSharedSection = (section, key, value) => setContent((old) => ({ ...old, [section]: { ...old[section], [key]: value } }))
  const setFact = (index, key, value) => setContent((old) => ({ ...old, facts: old.facts.map((f, i) => (i === index ? { ...f, [localizedKey(key)]: value } : f)) }))
  const setP = (key, value) => setProjectEdit((p) => ({ ...p, [key]: value }))
  const setX = (key, value) => setExperienceEdit((x) => ({ ...x, [key]: value }))

  const saveContent = async () => {
    setBusy(true); setError(''); setNotice('')
    try { await saveHomeContent(content); setNotice('Konten Home berhasil disimpan.') }
    catch (err) { setError(err.message || 'Gagal menyimpan konten Home.') }
    finally { setBusy(false) }
  }
  const submitProject = async () => {
    setBusy(true); setError(''); setNotice('')
    try {
      const sortOrder = projectEdit.id ? projectEdit.sortOrder : Math.min(0, ...projectList.map((p) => p.sortOrder ?? 0)) - 1
      const previousImage = projectList.find((p) => p.id === projectEdit.id)?.imageUrl
      await saveProject({ ...projectEdit, sortOrder, stack: toList(projectEdit.stack) })
      // The old upload is no longer referenced once the new row is saved.
      if (previousImage && previousImage !== projectEdit.imageUrl && isBucketUrl(previousImage)) await deleteStorageUrls([previousImage])
      setProjectEdit(null); setProjectPage(1); setProjectList(await fetchProjects()); setNotice('Proyek berhasil disimpan.')
    } catch (err) { setError(err.message || 'Gagal menyimpan proyek.') }
    finally { setBusy(false) }
  }
  const submitExperience = async () => {
    setBusy(true); setError(''); setNotice('')
    try {
      const sortOrder = experienceEdit.id ? experienceEdit.sortOrder : experienceList.length
      await saveExperience({ ...experienceEdit, sortOrder })
      setExperienceEdit(null); setExperiencePage(1); setExperienceList(await fetchExperiences()); setNotice('Pengalaman berhasil disimpan.')
    } catch (err) { setError(err.message || 'Gagal menyimpan pengalaman.') }
    finally { setBusy(false) }
  }
  const seedDefaults = async () => {
    if (!confirm('Masukkan proyek dan pengalaman bawaan ke database? Data yang sudah ada tidak akan ditimpa.')) return
    setBusy(true); setError(''); setNotice('')
    try {
      const [p, e] = await Promise.all([fetchProjects(), fetchExperiences()])
      if (!p.length) {
        for (const [i, item] of defaultProjects.entries()) await saveProject({ title: item.title, category: item.tags?.map((t) => t.label).join(', ') || '', description: item.desc, projectUrl: item.links || '', githubUrl: '', imageUrl: '', stack: item.tech || [], sortOrder: i, isPinned: !!item.featured, isVisible: true })
      }
      if (!e.length) {
        for (const [i, item] of defaultExperiences.entries()) await saveExperience({ company: item.company, role: item.title, period: item.period, description: item.desc, achievements: [], sortOrder: i, isPinned: false, isVisible: true })
      }
      await refresh(); setNotice('Konten bawaan dimuat. Data yang sudah ada tidak ditimpa.')
    } catch (err) { setError(err.message || 'Gagal memuat konten bawaan.') }
    finally { setBusy(false) }
  }
  const removeProject = async (item) => {
    if (!confirm(`Hapus proyek “${item.title}”?`)) return
    try {
      await deleteProject(item.id)
      if (isBucketUrl(item.imageUrl)) await deleteStorageUrls([item.imageUrl])
      const next = await fetchProjects()
      setProjectList(next)
      if ((projectPage - 1) * ITEMS_PER_PAGE >= next.length) setProjectPage(Math.max(1, projectPage - 1))
      setNotice('Proyek dihapus.')
    } catch (err) { setError(err.message) }
  }
  const removeExperience = async (item) => {
    if (!confirm(`Hapus pengalaman “${item.role}”?`)) return
    try {
      await deleteExperience(item.id)
      const next = await fetchExperiences()
      setExperienceList(next)
      if ((experiencePage - 1) * ITEMS_PER_PAGE >= next.length) setExperiencePage(Math.max(1, experiencePage - 1))
      setNotice('Pengalaman dihapus.')
    } catch (err) { setError(err.message) }
  }

  const uploadProfile = async (url) => {
    const previousUrl = content.contact.profileImage
    const updated = { ...content, contact: { ...content.contact, profileImage: url } }
    setContent(updated)
    try {
      await saveHomeContent(updated)
      if (previousUrl && previousUrl !== url && isBucketUrl(previousUrl)) {
        const removed = await deleteStorageUrls([previousUrl])
        if (!removed) { setNotice('Foto baru sudah tersimpan.'); setError('Foto lama sudah tidak ditampilkan, tetapi file lamanya gagal dihapus dari Storage.'); return }
      }
      setNotice('Foto profil berhasil diupload dan langsung diperbarui di Home.'); setError('')
    } catch (err) { setError('Foto terupload, tetapi gagal menyimpan perubahan Home: ' + (err.message || err)) }
  }
  const removeProfile = async (url) => {
    const updated = { ...content, contact: { ...content.contact, profileImage: '' } }
    await saveHomeContent(updated)
    setContent(updated)
    if (url && isBucketUrl(url)) {
      const removed = await deleteStorageUrls([url])
      if (!removed) { setNotice('Foto sudah dihapus dari Home dan database.'); setError('File foto gagal dihapus dari Storage. Periksa izin DELETE pada bucket article-images.'); return }
    }
    setNotice('Foto profil dihapus dari Home, database, dan Storage.'); setError('')
  }

  const saveButton = <Button size="sm" disabled={busy} onClick={saveContent}>{busy ? 'Menyimpan…' : 'Simpan konten Home'}</Button>
  const seedButton = <Button variant="outline" size="sm" disabled={busy} onClick={seedDefaults}>Muat konten bawaan</Button>
  const photo = content.contact.profileImage
  const photoSrc = photo && !/^(https?:|data:|blob:|\/)/i.test(photo) ? `${import.meta.env.BASE_URL}${photo}` : resolveImageSrc(photo)
  const docTitle = (item, setter) => (
    <Field
      wide
      label={en ? 'Document popup title (optional)' : 'Judul popup dokumen (opsional)'}
      value={en ? item.documentTitleEn : item.documentTitleId || item.documentTitle}
      onChange={(v) => setter((p) => ({ ...p, [en ? 'documentTitleEn' : 'documentTitleId']: v, ...(en ? {} : { documentTitle: v }) }))}
    />
  )
  const formButtons = (onSave, onCancel, label) => (
    <div className="row">
      <Button size="sm" disabled={busy} onClick={onSave}>{busy ? 'Menyimpan…' : label}</Button>
      <Button variant="outline" size="sm" onClick={onCancel}>Batal</Button>
    </div>
  )

  return (
    <main className="page wrap adm">
      <AdminHead title="Kelola konten Home" sub="Edit konten portfolio yang tampil di beranda.">
        <Button variant="outline" onClick={onBack}><Icon name="w" />Artikel</Button>
        <Button variant="outline" onClick={onLogout}>Keluar</Button>
      </AdminHead>

      <div className="adm-bar">
        <LangSwitch value={editLanguage} onChange={setEditLanguage} />
        <Tabs value={tab} onValueChange={(v) => { setTab(v); setError(''); setNotice('') }}>
          <TabsList className="adm-tabs" aria-label="Bagian">
            {TABS.map(([id, label, c]) => <TabsTrigger key={id} value={id} className={c}>{label}</TabsTrigger>)}
          </TabsList>
        </Tabs>
      </div>

      {notice && <p role="status" className="adm-note">{notice}</p>}
      {error && <p role="alert" className="adm-note text-destructive">{error}</p>}

      {loading ? (
        <Loading label="Memuat konten…"><PanelSkeleton /><PanelSkeleton /></Loading>
      ) : tab === 'home' ? (
        <>
          <Panel title="Hero" actions={saveButton}>
            <div className="grid2">
              <Field label="Status (badge di kartu jam, bagian Kontak)" value={getLocalized(content.hero, 'eyebrow')} onChange={(v) => setSection('hero', 'eyebrow', v)} />
              <Field label="Lokasi (Based in)" value={getLocalized(content.hero, 'basedIn')} onChange={(v) => setSection('hero', 'basedIn', v)} />
              <Field wide area rows={2} label="Judul hero" value={getLocalized(content.hero, 'titleText')} onChange={(v) => setSection('hero', 'titleText', v)} hint={<>Penekanan: <code>#teks#</code> italic, <code>*teks*</code> italic dengan sorotan.</>} />
              <Field wide label="Fokus industri" value={getLocalized(content.hero, 'focus')} onChange={(v) => setSection('hero', 'focus', v)} />
              <Field wide area label="Deskripsi hero" value={getLocalized(content.hero, 'subtitle')} onChange={(v) => setSection('hero', 'subtitle', v)} />
              <Field label="Teks tombol proyek" value={getLocalized(content.hero, 'workButton')} onChange={(v) => setSection('hero', 'workButton', v)} />
              <Field label="Teks tombol artikel" value={getLocalized(content.hero, 'blogButton')} onChange={(v) => setSection('hero', 'blogButton', v)} />
            </div>
          </Panel>

          <Panel title="About" actions={saveButton}>
            <div className="grid2">
              <Field area rows={4} label="Paragraf utama" value={getLocalized(content.about, 'profile')} onChange={(v) => setSection('about', 'profile', v)} />
              <Field area rows={4} label="Paragraf lanjutan" value={getLocalized(content.about, 'details')} onChange={(v) => setSection('about', 'details', v)} />
            </div>
            <h3 className="sub-h">Facts / statistik singkat</h3>
            <div className="facts-ed">
              {content.facts.map((fact, i) => (
                <div key={i} className="fact-ed">
                  <Badge className={`${FACT_C[i % 4]} num`}>{pad(i + 1)}</Badge>
                  <Field label="Label" value={getLocalized(fact, 'k')} onChange={(v) => setFact(i, 'k', v)} />
                  <div className="two">
                    <Field label="Nilai" value={getLocalized(fact, 'v')} onChange={(v) => setFact(i, 'v', v)} />
                    <Field label="Keterangan" value={getLocalized(fact, 's')} onChange={(v) => setFact(i, 's', v)} />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Kontak" actions={saveButton}>
            <div className="grid2">
              <Field label="Label kecil di atas judul Kontak" value={getLocalized(content.contact, 'eyebrow')} onChange={(v) => setSection('contact', 'eyebrow', v)} />
              <Field label="Email" type="email" value={content.contact.email} onChange={(v) => setSharedSection('contact', 'email', v)} />
              <Field label="Teks judul" value={getLocalized(content.contact, 'titleLead')} onChange={(v) => setSection('contact', 'titleLead', v)} />
              <Field label="Kata penekanan judul" value={getLocalized(content.contact, 'titleEmphasis')} onChange={(v) => setSection('contact', 'titleEmphasis', v)} />
              <Field label="Link Google Drive resume (Indonesia)" placeholder="Tempel link PDF Indonesia di sini" value={content.contact.resumeIdUrl} onChange={(v) => setSharedSection('contact', 'resumeIdUrl', v)} />
              <Field label="Google Drive resume link (English)" placeholder="Paste the English PDF link here" value={content.contact.resumeEnUrl} onChange={(v) => setSharedSection('contact', 'resumeEnUrl', v)} />
              <p className="field wide"><small>Setel akses file Google Drive ke “Siapa saja yang memiliki link — Viewer”. Tombol resume muncul kalau tautan bahasa itu sudah diisi.</small></p>
              <div className="field wide">
                <span>Foto profil (maks. 5 MB)</span>
                <ImageInput
                  note="Dipakai di hero dan kartu penulis artikel."
                  preview={photo ? <img className="face-sm" src={photoSrc} alt="" /> : null}
                  value={photo}
                  onChange={(v) => setSharedSection('contact', 'profileImage', v)}
                  onUploaded={uploadProfile}
                  onRemove={removeProfile}
                />
              </div>
            </div>
          </Panel>
        </>
      ) : tab === 'projects' ? (
        <Panel title="Proyek" count={projectList.length} countClass="c-lime" actions={<div className="row">{seedButton}<Button size="sm" onClick={() => setProjectEdit({ ...blankProject })}><Icon name="plus" />Proyek</Button></div>}>
          {projectEdit && (() => {
            const cats = en ? projectEdit.category : projectEdit.categoryId
            return (
              <div className="subform">
                <h3>{projectEdit.id ? 'Edit proyek' : 'Proyek baru'}</h3>
                <div className="grid2">
                  <Field label={en ? 'Title (English)' : 'Judul (Indonesia)'} value={en ? projectEdit.title : projectEdit.titleId} onChange={(v) => setP(en ? 'title' : 'titleId', v)} />
                  <Field label={en ? 'Category (English)' : 'Kategori (Indonesia)'} value={cats} onChange={(v) => setP(en ? 'category' : 'categoryId', v)} hint={chipsOf(splitCats(cats), badgeClass) || 'Pisahkan dengan koma.'} />
                  <Field wide area label={en ? 'Description (English)' : 'Deskripsi (Indonesia)'} value={en ? projectEdit.description : projectEdit.descriptionId} onChange={(v) => setP(en ? 'description' : 'descriptionId', v)} />
                  <Field wide label="Stack / teknologi (pisahkan koma)" value={Array.isArray(projectEdit.stack) ? projectEdit.stack.join(', ') : projectEdit.stack} onChange={(v) => setP('stack', v)} hint={chipsOf(toList(projectEdit.stack), badgeClass)} />
                  <Field label="URL proyek" type="url" placeholder="https://…" value={projectEdit.projectUrl} onChange={(v) => setP('projectUrl', v)} />
                  <Field label="URL GitHub" type="url" placeholder="https://github.com/…" value={projectEdit.githubUrl} onChange={(v) => setP('githubUrl', v)} />
                  <div className="field wide">
                    <span>Gambar proyek</span>
                    <ImageInput
                      note="Kosongkan untuk memakai gambar otomatis: warna dan corak dipilih dari judul proyek. JPG, PNG, atau WebP, maks. 5 MB."
                      preview={<ProjectThumb project={projectEdit} />}
                      value={projectEdit.imageUrl}
                      onChange={(v) => setP('imageUrl', v)}
                    />
                  </div>
                  <div className="field wide">
                    <span>{en ? 'Project documents (optional)' : 'Dokumen proyek (opsional)'}</span>
                    <DocumentManagerInput language={editLanguage} value={projectEdit.documents || []} onChange={(documents) => setP('documents', documents)} />
                  </div>
                  {docTitle(projectEdit, setProjectEdit)}
                  <div className="checks">
                    <Check label="Unggulan (pinned)" checked={projectEdit.isPinned} onChange={(v) => setP('isPinned', v)} />
                    <Check label="Tampil di beranda" checked={projectEdit.isVisible} onChange={(v) => setP('isVisible', v)} />
                  </div>
                </div>
                {formButtons(submitProject, () => setProjectEdit(null), 'Simpan proyek')}
              </div>
            )
          })()}
          {projectList.length === 0 && !projectEdit && <p className="adm-empty">Belum ada proyek di database. Tekan “Muat konten bawaan” untuk menyalin proyek dari portfolio.js.</p>}
          <div className="alist">
            {projectList.slice((projectPage - 1) * ITEMS_PER_PAGE, projectPage * ITEMS_PER_PAGE).map((p) => (
              <div key={p.id} className="arow has-thumb">
                <ProjectThumb project={p} />
                <div style={{ minWidth: 0 }}>
                  <div className="flags">
                    {p.isPinned && <Badge className="c-lime">Unggulan</Badge>}
                    {splitCats(p.category).map((c) => <Badge key={c} className={badgeClass(c)}>{c}</Badge>)}
                    <span className="meta">{p.imageUrl ? 'Gambar sendiri' : 'Gambar otomatis'} · {p.isVisible ? 'Tampil' : 'Disembunyikan'}</span>
                  </div>
                  <h3>{(en ? p.title : p.titleId) || p.title}</h3>
                </div>
                <RowActions name={p.title} onEdit={() => setProjectEdit({ ...p, stack: p.stack.join(', ') })} onDelete={() => removeProject(p)} />
              </div>
            ))}
          </div>
          <Pagination currentPage={projectPage} totalPages={Math.ceil(projectList.length / ITEMS_PER_PAGE)} totalItems={projectList.length} itemsPerPage={ITEMS_PER_PAGE} onPageChange={setProjectPage} />
        </Panel>
      ) : (
        <Panel title="Pengalaman" count={experienceList.length} countClass="c-violet" actions={<div className="row">{seedButton}<Button size="sm" onClick={() => setExperienceEdit({ ...blankExperience })}><Icon name="plus" />Pengalaman</Button></div>}>
          {experienceEdit && (
            <div className="subform">
              <h3>{experienceEdit.id ? 'Edit pengalaman' : 'Pengalaman baru'}</h3>
              <div className="grid2">
                <Field label={en ? 'Role (English)' : 'Jabatan / peran'} value={en ? experienceEdit.role : experienceEdit.roleId} onChange={(v) => setX(en ? 'role' : 'roleId', v)} />
                <Field label={en ? 'Company (English)' : 'Perusahaan / organisasi'} value={en ? experienceEdit.company : experienceEdit.companyId} onChange={(v) => setX(en ? 'company' : 'companyId', v)} />
                <Field label={en ? 'Period (English)' : 'Periode'} value={en ? experienceEdit.period : experienceEdit.periodId} onChange={(v) => setX(en ? 'period' : 'periodId', v)} />
                <Field wide area label={en ? 'Description (English)' : 'Deskripsi (Indonesia)'} value={en ? experienceEdit.description : experienceEdit.descriptionId} onChange={(v) => setX(en ? 'description' : 'descriptionId', v)} />
                <div className="field wide">
                  <span>{en ? 'Certificates / documents (optional)' : 'Sertifikat / dokumen (opsional)'}</span>
                  <DocumentManagerInput language={editLanguage} value={experienceEdit.documents || []} onChange={(documents) => setX('documents', documents)} />
                </div>
                {docTitle(experienceEdit, setExperienceEdit)}
                <div className="checks">
                  <Check label="Pinned (saat ini)" checked={experienceEdit.isPinned} onChange={(v) => setX('isPinned', v)} />
                  <Check label="Tampil di beranda" checked={experienceEdit.isVisible} onChange={(v) => setX('isVisible', v)} />
                </div>
              </div>
              {formButtons(submitExperience, () => setExperienceEdit(null), 'Simpan pengalaman')}
            </div>
          )}
          {experienceList.length === 0 && !experienceEdit && <p className="adm-empty">Belum ada pengalaman di database. Tekan “Muat konten bawaan” untuk menyalin pengalaman dari portfolio.js.</p>}
          <div className="alist">
            {sortExperiencesPinnedThenDate(experienceList).slice((experiencePage - 1) * ITEMS_PER_PAGE, experiencePage * ITEMS_PER_PAGE).map((x) => (
              <div key={x.id} className="arow">
                <div style={{ minWidth: 0 }}>
                  <div className="flags">
                    {x.isPinned && <Badge className="c-lime">Pinned</Badge>}
                    {x.documents?.length > 0 && <Badge className="c-amber">Sertifikat</Badge>}
                    <span className="meta">{x.company} · {x.period} · {x.isVisible ? 'Tampil' : 'Disembunyikan'}</span>
                  </div>
                  <h3>{(en ? x.role : x.roleId) || x.role}</h3>
                </div>
                <RowActions name={x.role} onEdit={() => setExperienceEdit(x)} onDelete={() => removeExperience(x)} />
              </div>
            ))}
          </div>
          <Pagination currentPage={experiencePage} totalPages={Math.ceil(experienceList.length / ITEMS_PER_PAGE)} totalItems={experienceList.length} itemsPerPage={ITEMS_PER_PAGE} onPageChange={setExperiencePage} />
        </Panel>
      )}
    </main>
  )
}
