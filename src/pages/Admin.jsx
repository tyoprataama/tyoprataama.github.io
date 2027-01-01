import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import {
  tagColorClass,
  colorForTag,
  TAGS,
  parseReadMinutes,
  formatReadTime,
  sortPinnedThenDate,
  dateTimeLabel,
  resolveImageSrc,
} from '../lib/helpers.js'
import { AdminFallback, AdminListSkeleton, Loading } from '../components/Skeletons.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import ImageInput from '../components/ImageInput.jsx'
import CodeBlock, { CODE_LANGUAGES } from '../components/CodeBlock.jsx'
import Icon from '../components/Icon.jsx'
import { AdminHead, Check, Field, LangSwitch, OptionSelect, RowActions, chipsOf } from '../components/AdminKit.jsx'
import { fetchArticles, createArticle, updateArticle, deleteArticle } from '../api/articles.js'
import Pagination from '../components/Pagination.jsx'
import HomeManager from './HomeManager.jsx'

const EMPTY = {
  title: '', slug: '', subtitle: '', date: '', time: '', readTime: '',
  tag: 'Career', tagColor: 'blue', isPinned: false, picture: false,
  urlPicture: '', body: [{ type: 'paragraph', text: '' }],
  titleEn: '', slugEn: '', subtitleEn: '', tagEn: '', bodyEn: [],
}

const NEW_TAG = '+ Kategori baru'
const BLOCK_TYPES = ['paragraph', 'heading', 'blockquote', 'pullquote', 'image', 'code', 'link']
const ITEMS_PER_PAGE = 5
const pad = (n) => String(n).padStart(2, '0')
const LOGIN_CARDS = [['#4763d6', 'translateX(-150px) rotate(-14deg)'], ['#8a55d0', 'translateX(150px) rotate(14deg)'], ['#c25b5b', 'translateY(-30px)']]

// Field wrapper for controls that are not text inputs (Radix Select); a <div> because Select is not labelable.
function SelectField({ text, hint, children }) {
  return (
    <div className="field">
      <span>{text}</span>
      {children}
      {hint && <small>{hint}</small>}
    </div>
  )
}

// ── Login ───────────────────────────────────────────────
function LoginForm() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    const res = await login(email.trim(), pass)
    if (!res.ok) setError(res.error)
    setBusy(false)
  }

  return (
    <main className="page wrap adm">
      <div className="login-wrap">
        <div className="login-cards" aria-hidden="true">
          {LOGIN_CARDS.map(([c, t]) => <span key={c} style={{ '--c': c, transform: t }} />)}
        </div>
        <form className="login" onSubmit={submit}>
          <Badge variant="eyebrow" className="c-amber">Admin</Badge>
          <h1>Masuk</h1>
          <p>Kelola artikel dan konten beranda.</p>
          <Field label="Email / ID" value={email} onChange={setEmail} placeholder="Email / ID" autoComplete="username" required maxLength={254} />
          <Field label="Password" type="password" value={pass} onChange={setPass} placeholder="Password" autoComplete="current-password" required maxLength={128} />
          {error && <p role="alert" className="text-[0.86rem] text-destructive">{error}</p>}
          <Button type="submit" disabled={busy}>{busy ? 'Memproses…' : 'Masuk'}<Icon name="e" /></Button>
        </form>
      </div>
    </main>
  )
}

// ── Editor form ─────────────────────────────────────────
function ArticleForm({ initial, onSave, onCancel, categories }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...initial,
    body: Array.isArray(initial?.body) && initial.body.length ? initial.body : [{ type: 'paragraph', text: '' }],
    bodyEn: Array.isArray(initial?.bodyEn) ? initial.bodyEn : [],
  }))
  const [busy, setBusy] = useState(false)
  const [newTag, setNewTag] = useState(false)
  const [language, setLanguage] = useState('id')
  const en = language === 'en'
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const titleKey = en ? 'titleEn' : 'title'
  const subtitleKey = en ? 'subtitleEn' : 'subtitle'
  const bodyKey = en ? 'bodyEn' : 'body'
  const blocks = Array.isArray(form[bodyKey]) ? form[bodyKey] : []

  const setBlocks = (fn) => setForm((current) => ({ ...current, [bodyKey]: fn(Array.isArray(current[bodyKey]) ? current[bodyKey] : []) }))
  const setBlock = (index, patch) => setBlocks((list) => list.map((block, i) => (i === index ? { ...block, ...patch } : block)))
  const addBlock = () => setBlocks((list) => [...list, { type: 'paragraph', text: '' }])
  const removeBlock = (index) => setBlocks((list) => list.filter((_, i) => i !== index))
  const copyIndonesianStructure = () => {
    setForm((current) => ({
      ...current,
      bodyEn: (Array.isArray(current.body) ? current.body : []).map((block) =>
        block.type === 'image'
          ? { type: 'image', url: block.url || '', caption: '' }
          : block.type === 'link'
            ? { type: 'link', url: block.url || '', text: '' }
            : block.type === 'code'
              ? { ...block } // code reads the same in both languages
              : { type: block.type || 'paragraph', text: '' }
      ),
    }))
  }

  const save = async () => {
    const tag = String(form.tag || '').trim()
    if (!tag) return alert('Isi nama kategori dulu.')
    setBusy(true)
    try {
      await onSave({ ...form, tag, body: Array.isArray(form.body) ? form.body : [], bodyEn: Array.isArray(form.bodyEn) ? form.bodyEn : [] })
    } catch (error) {
      alert('Gagal menyimpan: ' + (error?.message || error))
    } finally {
      setBusy(false)
    }
  }

  const tagClass = (t) => tagColorClass(colorForTag(t))

  return (
    <main className="page wrap adm">
      <AdminHead title={form.id ? 'Edit artikel' : 'Artikel baru'} sub={form.id ? form.title : 'Isi judul, kategori, lalu tambahkan blok.'}>
        <Button variant="outline" onClick={onCancel}>Batal</Button>
        <Button onClick={save} disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</Button>
      </AdminHead>
      <LangSwitch value={language} onChange={setLanguage} />
      {en && (
        <div className="adm-note" style={{ marginTop: 16 }}>
          Isi terjemahan Inggris di tab ini. Data Indonesia dan metadata bersama tidak berubah saat berpindah tab.{' '}
          <Button type="button" variant="link" onClick={copyIndonesianStructure}>
            {blocks.length ? 'Salin ulang struktur blok Indonesia' : 'Salin struktur blok Indonesia'}
          </Button>
        </div>
      )}

      <div className="editor">
        <div className="ed-main">
          <Field label={en ? 'English title' : 'Judul'} value={form[titleKey]} onChange={(v) => set(titleKey, v)} />
          <Field label={en ? 'English subtitle' : 'Subtitle'} area rows={2} value={form[subtitleKey]} onChange={(v) => set(subtitleKey, v)} />
          <div className="ed-label">
            <span>{en ? 'Article content (blocks)' : 'Isi artikel (blok)'}</span>
            <Badge className="c-sky num">{blocks.length} blok</Badge>
          </div>
          {blocks.length === 0 ? (
            <p className="adm-empty">Belum ada blok konten. Tekan “Tambah blok” untuk mulai menulis.</p>
          ) : blocks.map((block, index) => {
            const text = typeof block.text === 'string' ? block.text : ''
            return (
              <div key={`${bodyKey}-${index}`} className="blk">
                <div className="blk-head">
                  <span className="blk-n num">{pad(index + 1)}</span>
                  <OptionSelect label="Jenis blok" value={block.type || 'paragraph'} onChange={(type) => setBlock(index, { type })} options={BLOCK_TYPES} />
                  <Button type="button" variant="danger" className="sm" onClick={() => removeBlock(index)} aria-label={`Hapus blok ${index + 1}`}><Icon name="trash" /></Button>
                </div>
                {block.type === 'image' ? (
                  <>
                    <ImageInput note="Gambar blok. JPG, PNG, atau WebP." value={block.url || ''} onChange={(url) => setBlock(index, { url })} />
                    <Field label={en ? 'English caption' : 'Keterangan gambar'} value={block.caption} onChange={(caption) => setBlock(index, { caption })} />
                  </>
                ) : block.type === 'link' ? (
                  <div className="two">
                    <Field label="URL" type="url" placeholder="https://…" value={block.url} onChange={(url) => setBlock(index, { url })} />
                    <Field label={en ? 'Link text (optional)' : 'Teks tautan (opsional)'} placeholder="Kosongkan = tampilkan URL" value={text} onChange={(v) => setBlock(index, { text: v })} />
                  </div>
                ) : block.type === 'code' ? (
                  <>
                    <div className="two">
                      <SelectField text="Bahasa kode">
                        <OptionSelect label="Bahasa kode" value={CODE_LANGUAGES.includes(block.lang) ? block.lang : 'plaintext'} onChange={(lang) => setBlock(index, { lang })} options={CODE_LANGUAGES} />
                      </SelectField>
                      <Field label="Label (opsional)" placeholder="mis. App.jsx, terminal" value={block.caption} onChange={(caption) => setBlock(index, { caption })} />
                    </div>
                    <Field label="Kode" area rows={6} mono value={text} onChange={(v) => setBlock(index, { text: v })} />
                    {text && <div className="blk-prev"><span>Pratinjau</span><CodeBlock code={text} lang={block.lang} label={block.caption} /></div>}
                  </>
                ) : block.type === 'heading' ? (
                  <Field label="Teks" value={text} onChange={(v) => setBlock(index, { text: v })} />
                ) : (
                  <Field label="Teks" area rows={block.type === 'paragraph' ? 4 : 2} value={text} onChange={(v) => setBlock(index, { text: v })} />
                )}
              </div>
            )
          })}
          <Button type="button" variant="outline" size="sm" style={{ justifySelf: 'start' }} onClick={addBlock}><Icon name="plus" />Tambah blok</Button>
        </div>

        <aside className="ed-side">
          <Card className="panel">
            <h3>Detail</h3>
            {!en && <Field label="Slug" placeholder="mis. siapakah-saya" value={form.slug} onChange={(v) => set('slug', v)} />}
            {!en && <Field label="Tanggal" placeholder="18 April 2026" value={form.date} onChange={(v) => set('date', v)} />}
            <div className="two">
              <Field label="Waktu upload" placeholder="19:00 WIB" value={form.time} onChange={(v) => set('time', v)} />
              <Field label="Lama baca (menit)" type="number" min="1" value={parseReadMinutes(form.readTime)} onChange={(v) => set('readTime', formatReadTime(v))} />
            </div>
            {newTag ? (
              <div className="field">
                <span>Kategori baru</span>
                <div className="inline-row">
                  <Input autoFocus aria-label="Nama kategori baru" placeholder="Nama kategori baru" value={form.tag || ''} onChange={(e) => setForm((current) => ({ ...current, tag: e.target.value, tagColor: colorForTag(e.target.value) }))} />
                  <Button type="button" variant="outline" size="sm" onClick={() => { setNewTag(false); setForm((current) => ({ ...current, tag: initial?.tag || 'Career', tagColor: colorForTag(initial?.tag || 'Career') })) }}>Batal</Button>
                </div>
                <small>Warna badge dipilih otomatis dari nama kategori.</small>
              </div>
            ) : (
              <SelectField text="Kategori" hint={chipsOf([form.tag || 'Career'], tagClass)}>
                <OptionSelect
                  label="Kategori"
                  value={form.tag || 'Career'}
                  onChange={(tag) => tag === NEW_TAG
                    ? (setNewTag(true), setForm((current) => ({ ...current, tag: '' })))
                    : setForm((current) => ({ ...current, tag, tagColor: colorForTag(tag) }))}
                  options={[...new Set([...categories, form.tag].filter(Boolean)), NEW_TAG]}
                />
              </SelectField>
            )}
            <Check label="Pinned" checked={form.isPinned} onChange={(v) => set('isPinned', v)} />
          </Card>
          <Card className="panel">
            <h3>Gambar hero</h3>
            <ImageInput note="Berlaku untuk kedua bahasa. JPG, PNG, atau WebP." value={form.urlPicture || ''} onChange={(value) => setForm((current) => ({ ...current, urlPicture: value, picture: !!value }))} />
          </Card>
        </aside>
      </div>
    </main>
  )
}

// ── Dashboard ───────────────────────────────────────────
function Dashboard() {
  const { logout } = useAuth()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [showHomeManager, setShowHomeManager] = useState(false)
  const [filter, setFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  const load = () => {
    setLoading(true)
    fetchArticles()
      .then(setList)
      .catch((error) => alert('Gagal memuat artikel: ' + (error?.message || error)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleSave = async (form) => {
    if (form.id) await updateArticle(form.id, form)
    else await createArticle(form)
    setEditing(null)
    setCurrentPage(1)
    load()
  }

  const handleDelete = async (a) => {
    if (!confirm(`Hapus "${a.title}"?`)) return
    try {
      await deleteArticle(a.id)
    } catch (error) {
      alert('Gagal menghapus: ' + (error?.message || error))
    }
    load()
  }

  // Kategori hanya yang masih dipakai artikel; kategori tanpa artikel otomatis hilang.
  const usedTags = useMemo(() => [...new Set(list.map((a) => a.tag).filter(Boolean))], [list])

  useEffect(() => {
    if (filter !== 'all' && !usedTags.includes(filter)) setFilter('all')
  }, [filter, usedTags])

  const filteredList = useMemo(() => sortPinnedThenDate(filter === 'all' ? list : list.filter((a) => a.tag === filter)), [list, filter])
  const totalPages = Math.ceil(filteredList.length / ITEMS_PER_PAGE)
  const paginatedList = filteredList.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages)
  }, [currentPage, totalPages])

  if (showHomeManager) return <HomeManager onBack={() => setShowHomeManager(false)} onLogout={logout} />

  if (editing) {
    return <ArticleForm initial={editing} onSave={handleSave} onCancel={() => setEditing(null)} categories={[...new Set([...TAGS, ...usedTags])]} />
  }

  return (
    <main className="page wrap adm">
      <AdminHead title="Dashboard" sub={`${filteredList.length} artikel${filter !== 'all' ? ` · ${filter}` : ''}`}>
        <Button variant="outline" onClick={() => setShowHomeManager(true)}>Kelola Home</Button>
        <Button onClick={() => setEditing({ ...EMPTY })}><Icon name="plus" />Artikel baru</Button>
        <Button variant="outline" onClick={logout}>Keluar</Button>
      </AdminHead>

      <div className="filters" role="group" aria-label="Saring kategori">
        {[['all', list.length], ...usedTags.map((g) => [g, list.filter((a) => a.tag === g).length])].map(([g, n]) => (
          <Button key={g} variant="bare" className={g === 'all' ? 'c-blue' : tagColorClass(colorForTag(g))} aria-pressed={filter === g} onClick={() => { setFilter(g); setCurrentPage(1) }}>
            <i aria-hidden="true" />
            {g === 'all' ? 'Semua' : g}
            <sup>{n}</sup>
          </Button>
        ))}
      </div>

      {loading ? (
        <Loading label="Memuat artikel…" className="alist"><AdminListSkeleton /></Loading>
      ) : filteredList.length === 0 ? (
        <p className="adm-empty">Belum ada artikel di kategori ini.</p>
      ) : (
        <>
          <div className="alist">
            {paginatedList.map((a) => (
              <div key={a.id} className={`arow${a.urlPicture ? ' has-thumb' : ''}`}>
                {a.urlPicture && <div className="thumb"><img src={resolveImageSrc(a.urlPicture)} alt="" loading="lazy" /></div>}
                <div style={{ minWidth: 0 }}>
                  <div className="flags">
                    {a.isPinned && <Badge className="c-lime">Pinned</Badge>}
                    <Badge className={tagColorClass(colorForTag(a.tag))}>{a.tag}</Badge>
                    <span className="meta num">{dateTimeLabel(a)}</span>
                  </div>
                  <h3>{a.title}</h3>
                </div>
                <RowActions name={a.title} onEdit={() => setEditing(a)} onDelete={() => handleDelete(a)} />
              </div>
            ))}
          </div>
          <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={filteredList.length} itemsPerPage={ITEMS_PER_PAGE} onPageChange={setCurrentPage} />
        </>
      )}
    </main>
  )
}

export default function Admin() {
  const { isAuthed, loading } = useAuth()
  if (loading) return <AdminFallback />
  return isAuthed ? <Dashboard /> : <LoginForm />
}
