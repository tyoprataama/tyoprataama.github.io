import {
  useEffect,
  useMemo,
  useState
} from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import {
  tagColorClass,
  colorForTag,
  TAGS,
  parseReadMinutes,
  formatReadTime,
  sortPinnedThenDate,
  dateTimeLabel,
} from '../lib/helpers.js'
import { AdminFallback, AdminListSkeleton, Loading } from '../components/Skeletons.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import ImageInput from '../components/ImageInput.jsx'
import CodeBlock, { CODE_LANGUAGES } from '../components/CodeBlock.jsx'
import {
  fetchArticles,
  createArticle,
  updateArticle,
  deleteArticle,
} from '../api/articles.js'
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

function OptionSelect({ value, onChange, options, label, className }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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
    setBusy(true); setError('')
    const res = await login(email.trim(), pass)
    if (!res.ok) setError(res.error)
    setBusy(false)
  }

  return (
    <main className="relative z-[1] mx-auto flex min-h-[80vh] max-w-[420px] flex-col justify-center px-6">
      <Card className="p-9 shadow-soft">
        <h1 className="mb-1 text-[1.8rem] text-ink">Admin Login</h1>
        <p className="mb-6 text-[0.85rem] text-ink-secondary">Masuk untuk mengelola artikel.</p>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email / ID" aria-label="Email / ID" autoComplete="username" className="h-12 px-4" />
          <Input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Password" aria-label="Password" autoComplete="current-password" className="h-12 px-4" />
          {error && <p className="text-[0.82rem] text-destructive">{error}</p>}
          <Button type="submit" disabled={busy} className="mt-1">
            {busy ? 'Memproses…' : 'Masuk'}
          </Button>
        </form>
      </Card>
    </main>
  )
}

// ── Editor form ─────────────────────────────────────────
function ArticleForm({ initial, onSave, onCancel, categories }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...initial,
    body: Array.isArray(initial?.body) && initial.body.length
      ? initial.body
      : [{ type: 'paragraph', text: '' }],
    bodyEn: Array.isArray(initial?.bodyEn) ? initial.bodyEn : [],
  }))
  const [busy, setBusy] = useState(false)
  const [newTag, setNewTag] = useState(false)
  const [language, setLanguage] = useState('id')
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const titleKey = language === 'id' ? 'title' : 'titleEn'
  const slugKey = language === 'id' ? 'slug' : 'slugEn'
  const subtitleKey = language === 'id' ? 'subtitle' : 'subtitleEn'
  const tagKey = language === 'id' ? 'tag' : 'tagEn'
  const bodyKey = language === 'id' ? 'body' : 'bodyEn'
  const blocks = Array.isArray(form[bodyKey]) ? form[bodyKey] : []

  const setBlock = (index, patch) => setForm((current) => ({
    ...current,
    [bodyKey]: (Array.isArray(current[bodyKey]) ? current[bodyKey] : []).map((block, i) =>
      i === index ? { ...block, ...patch } : block
    ),
  }))
  const addBlock = () => setForm((current) => ({
    ...current,
    [bodyKey]: [...(Array.isArray(current[bodyKey]) ? current[bodyKey] : []), { type: 'paragraph', text: '' }],
  }))
  const removeBlock = (index) => setForm((current) => ({
    ...current,
    [bodyKey]: (Array.isArray(current[bodyKey]) ? current[bodyKey] : []).filter((_, i) => i !== index),
  }))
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


  return (
    <Card className="p-6 shadow-card">
      <h2 className="mb-4 text-[1.3rem] text-ink">{form.id ? 'Edit Artikel' : 'Artikel Baru'}</h2>
      <Tabs value={language} onValueChange={setLanguage}>
        <TabsList className="mb-5 w-full">
          <TabsTrigger className="flex-1" value="id">🇮🇩 Indonesia</TabsTrigger>
          <TabsTrigger className="flex-1" value="en">🇺🇸 English</TabsTrigger>
        </TabsList>
      </Tabs>
      {language === 'en' && (
        <div className="mb-4 rounded-sm2 border border-line bg-panel p-3 text-sm text-ink-secondary">
          Isi terjemahan Inggris di tab ini. Data Indonesia dan metadata bersama tidak berubah saat berpindah tab.
          {blocks.length === 0 && <div className="mt-2 flex flex-wrap items-center gap-2"><span>Konten Inggris masih kosong.</span><Button type="button" variant="outline" size="xs" onClick={copyIndonesianStructure}>Salin struktur blok Indonesia</Button></div>}
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input placeholder={language === 'id' ? 'Judul' : 'English title'} value={form[titleKey] || ''} onChange={(e) => set(titleKey, e.target.value)} />
        {language === 'id' && <Input placeholder="Slug (mis. siapakah-saya)" value={form.slug || ''} onChange={(e) => set('slug', e.target.value)} />}
        {language === 'id' && <Input placeholder="Tanggal (18 April 2026)" value={form.date || ''} onChange={(e) => set('date', e.target.value)} />}
        <Input placeholder="Waktu upload (mis. 19:00 WIB)" value={form.time || ''} onChange={(e) => set('time', e.target.value)} />
        <Input type="number" min="1" placeholder="Lama baca (menit)" value={parseReadMinutes(form.readTime)} onChange={(e) => set('readTime', formatReadTime(e.target.value))} />
        
        {newTag ? (
          <div className="flex gap-2">
            <Input autoFocus aria-label="Nama kategori baru" placeholder="Nama kategori baru" value={form.tag || ''} onChange={(e) => setForm((current) => ({ ...current, tag: e.target.value, tagColor: colorForTag(e.target.value) }))} />
            <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={() => { setNewTag(false); setForm((current) => ({ ...current, tag: initial?.tag || 'Career', tagColor: colorForTag(initial?.tag || 'Career') })) }}>Batal</Button>
          </div>
        ) : (
          <OptionSelect
            label="Kategori"
            value={form.tag || 'Career'}
            onChange={(tag) => tag === NEW_TAG
              ? (setNewTag(true), setForm((current) => ({ ...current, tag: '' })))
              : setForm((current) => ({ ...current, tag, tagColor: colorForTag(tag) }))}
            options={[...new Set([...categories, form.tag].filter(Boolean)), NEW_TAG]}
          />
        )}

        <label className="flex items-center gap-2 text-[0.85rem] text-ink"><Checkbox checked={!!form.isPinned} onCheckedChange={(checked) => set('isPinned', checked === true)} /> Pinned</label>
      </div>
      <Textarea className="mt-3" rows={2} placeholder={language === 'id' ? 'Subtitle' : 'English subtitle'} value={form[subtitleKey] || ''} onChange={(e) => set(subtitleKey, e.target.value)} />
      <div className="mt-3">
        <ImageInput label="Gambar hero (berlaku untuk kedua bahasa)" value={form.urlPicture || ''} onChange={(value) => setForm((current) => ({ ...current, urlPicture: value, picture: !!value }))} />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <div className="text-[0.72rem] font-medium uppercase tracking-wider text-ink-muted">{language === 'id' ? 'Isi Artikel (blok)' : 'Article Content (blocks)'}</div>
        {language === 'en' && blocks.length > 0 && <Button type="button" variant="link" size="xs" onClick={copyIndonesianStructure}>Salin ulang struktur blok Indonesia</Button>}
      </div>
      <div className="mt-2 flex flex-col gap-3">
        {blocks.length === 0 ? (
          <p className="rounded-sm2 border border-dashed border-line p-4 text-sm text-ink-muted">Belum ada blok konten. Tekan “+ Tambah blok” untuk mulai menulis.</p>
        ) : blocks.map((block, index) => (
          <div key={`${bodyKey}-${index}`} className="rounded-sm2 border border-line bg-panel p-3">
            <div className="mb-2 flex items-center gap-2">
              <OptionSelect label="Jenis blok" className="w-40" value={block.type || 'paragraph'} onChange={(type) => setBlock(index, { type })} options={BLOCK_TYPES} />
              <Button type="button" variant="destructive" size="xs" className="ml-auto" onClick={() => removeBlock(index)}>Hapus blok</Button>
            </div>
            {block.type === 'image' ? (
              <div className="grid gap-2">
                <ImageInput label="Gambar blok" value={block.url || ''} onChange={(url) => setBlock(index, { url })} />
                <Input placeholder={language === 'id' ? 'Caption' : 'English caption'} value={block.caption || ''} onChange={(e) => setBlock(index, { caption: e.target.value })} />
              </div>
            ) : block.type === 'link' ? (
              <div className="grid gap-2">
                <Input type="url" placeholder="https://…" value={block.url || ''} onChange={(e) => setBlock(index, { url: e.target.value })} />
                <Input placeholder={language === 'id' ? 'Teks link (kosongkan = tampilkan URL)' : 'English link text (empty = show URL)'} value={typeof block.text === 'string' ? block.text : ''} onChange={(e) => setBlock(index, { text: e.target.value })} />
              </div>
            ) : block.type === 'code' ? (
              <div className="grid gap-2">
                <div className="flex gap-2">
                  <OptionSelect label="Bahasa kode" className="w-40 shrink-0" value={CODE_LANGUAGES.includes(block.lang) ? block.lang : 'plaintext'} onChange={(lang) => setBlock(index, { lang })} options={CODE_LANGUAGES} />
                  <Input placeholder="Label opsional (mis. App.jsx, terminal)" value={block.caption || ''} onChange={(e) => setBlock(index, { caption: e.target.value })} />
                </div>
                <Textarea rows={6} spellCheck={false} className="font-mono text-[0.82rem]" placeholder="Kode…" value={typeof block.text === 'string' ? block.text : ''} onChange={(e) => setBlock(index, { text: e.target.value })} />
                {block.text ? <CodeBlock className="my-0" code={block.text} lang={block.lang} label={block.caption} /> : null}
              </div>
            ) : (
              <Textarea rows={3} placeholder={language === 'id' ? 'Teks…' : 'English text…'} value={typeof block.text === 'string' ? block.text : ''} onChange={(e) => setBlock(index, { text: e.target.value })} />
            )}
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={addBlock}>+ Tambah blok</Button>
      </div>
      <div className="mt-5 flex gap-3">
        <Button type="button" size="sm" onClick={save} disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>Batal</Button>
      </div>
    </Card>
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

  const ITEMS_PER_PAGE = 5

  const load = () => {
    setLoading(true)

    fetchArticles()
      .then(setList)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleSave = async (form) => {
    if (form.id) {
      await updateArticle(form.id, form)
    } else {
      await createArticle(form)
    }

    setEditing(null)
    setCurrentPage(1)
    load()
  }

  const handleDelete = async (a) => {
    if (!confirm(`Hapus "${a.title}"?`)) return

    await deleteArticle(a.id)

    load()
  }

  // Kategori hanya yang masih dipakai artikel; kategori tanpa artikel otomatis hilang.
  const usedTags = useMemo(() => [...new Set(list.map((a) => a.tag).filter(Boolean))], [list])

  useEffect(() => {
    if (filter !== 'all' && !usedTags.includes(filter)) setFilter('all')
  }, [filter, usedTags])

  // Filter berdasarkan tema.
  const filteredList = useMemo(() => {
    const result =
      filter === 'all'
        ? list
        : list.filter((a) => a.tag === filter)

    return sortPinnedThenDate(result)
  }, [list, filter])

  // Hitung jumlah halaman.
  const totalPages = Math.ceil(
    filteredList.length / ITEMS_PER_PAGE,
  )

  // Ambil artikel sesuai halaman aktif.
  const paginatedList = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE

    return filteredList.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE,
    )
  }, [filteredList, currentPage])

  // Ketika filter berubah → kembali ke page 1.
  const handleFilterChange = (tag) => {
    setFilter(tag)
    setCurrentPage(1)
  }

  // Jika setelah delete artikel halaman aktif sudah tidak tersedia,
  // pindahkan user ke halaman terakhir yang masih valid.
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  if (showHomeManager) {
    return <HomeManager onBack={() => setShowHomeManager(false)} onLogout={logout} />
  }

  if (editing) {
    return (
      <main className="relative z-[1] mx-auto max-w-[760px] px-6 pb-24 pt-28">
        <ArticleForm
          initial={editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
          categories={[...new Set([...TAGS, ...usedTags])]}
        />
      </main>
    )
  }

  return (
    <main className="relative z-[1] mx-auto max-w-[900px] px-6 pb-24 pt-28">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[1.7rem] text-ink sm:text-[2rem]">
            Dashboard
          </h1>

          <p className="text-[0.9rem] text-ink-secondary">
            {filteredList.length} artikel
            {filter !== 'all' && ` · ${filter}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm"
            onClick={() => setShowHomeManager(true)}
>
            Kelola Home
          </Button>
          <Button size="sm"
            onClick={() => setEditing({ ...EMPTY })}
>
            + Artikel Baru
          </Button>

          <Button variant="outline" size="sm"
            onClick={logout}
>
            Keluar
          </Button>
        </div>
      </div>

      {/* Theme Filters */}
      <div className="mb-5 flex flex-wrap gap-2">
        {['all', ...usedTags].map((tag) => (
          <Button key={tag} size="sm" variant={filter === tag ? "default" : "outline"} aria-pressed={filter === tag}
            onClick={() => handleFilterChange(tag)}
>
            {tag === 'all' ? 'Semua' : tag}
          </Button>
        ))}
      </div>

      {loading ? (
        <Loading label="Memuat artikel…" className="flex flex-col gap-2.5"><AdminListSkeleton /></Loading>
      ) : filteredList.length === 0 ? (
        <Card className="py-16 text-center text-ink-muted">
          Belum ada artikel di kategori ini.
        </Card>
      ) : (
        <>
          {/* Article list */}
          <div className="flex flex-col gap-2.5">
            {paginatedList.map((a) => (
              <Card key={a.id} className="flex flex-col gap-3 p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    {a.isPinned && (
                      <span className="text-[0.72rem] text-brand">
                        📌 Pinned
                      </span>
                    )}

                    <Badge variant="tag" className={tagColorClass(colorForTag(a.tag))}>
                      {a.tag}
                    </Badge>

                    <span className="text-[0.75rem] text-ink-muted">
                      {dateTimeLabel(a)}
                    </span>
                  </div>

                  <h3 className="truncate text-[0.95rem] font-medium text-ink">
                    {a.title}
                  </h3>
                </div>

                <div className="flex flex-shrink-0 gap-2">
                  <Button variant="outline" size="xs"
                    onClick={() => setEditing(a)}
>
                    Edit
                  </Button>

                  <Button variant="destructive" size="xs"
                    onClick={() => handleDelete(a)}
>
                    Hapus
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredList.length}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={setCurrentPage}
/>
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