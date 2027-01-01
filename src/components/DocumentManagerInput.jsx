import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { uploadDocument } from '../lib/storage.js'
import Icon from './Icon.jsx'

export default function DocumentManagerInput({ value = [], onChange, language = 'id' }) {
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef(null)
  const documents = Array.isArray(value) ? value : []

  const addLink = () => {
    const cleanTitle = title.trim()
    const cleanUrl = url.trim()
    if (!cleanTitle || !cleanUrl) { setError((language === 'en' ? 'Enter a document title and link first.' : 'Isi judul dan tautan dokumen terlebih dahulu.')); return }
    if (!/^https?:\/\//i.test(cleanUrl)) { setError((language === 'en' ? 'The link must start with http:// or https://.' : 'Tautan harus diawali http:// atau https://.')); return }
    onChange([...documents, { title: cleanTitle, titleId: language === 'id' ? cleanTitle : '', titleEn: language === 'en' ? cleanTitle : '', url: cleanUrl, source: /drive\.google\.com|docs\.google\.com/i.test(cleanUrl) ? 'gdrive' : 'link' }])
    setTitle(''); setUrl(''); setError('')
  }

  const onFile = async event => {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) { setError((language === 'en' ? 'Supported formats: PDF, JPG, PNG, or WEBP.' : 'Format yang didukung: PDF, JPG, PNG, atau WEBP.')); event.target.value = ''; return }
    if (file.size > 20 * 1024 * 1024) { setError((language === 'en' ? 'Maximum file size is 20 MB.' : 'Ukuran file maksimal 20 MB.')); event.target.value = ''; return }
    setBusy(true)
    try {
      const fileUrl = await uploadDocument(file)
      onChange([...documents, { title: file.name.replace(/\.[^.]+$/, ''), titleId: language === 'id' ? file.name.replace(/\.[^.]+$/, '') : '', titleEn: language === 'en' ? file.name.replace(/\.[^.]+$/, '') : '', url: fileUrl, source: 'upload', fileName: file.name }])
    } catch (err) { setError(`${language === 'en' ? 'Upload failed' : 'Upload gagal'}: ${err?.message || err}. ${language === 'en' ? 'Make sure the Storage migration has been applied.' : 'Pastikan migrasi Storage sudah diterapkan.'}`) }
    finally { setBusy(false); event.target.value = '' }
  }

  const en = language === 'en'
  return <div className="docs">
    {documents.map((doc, index) => <div key={`${doc.url}-${index}`} className="doc-item">
      <Icon name="doc" />
      <Input className="min-h-[38px] py-1.5" value={en ? (doc.titleEn || '') : (doc.titleId || doc.title || '')} onChange={e => onChange(documents.map((item, i) => i === index ? { ...item, [en ? 'titleEn' : 'titleId']: e.target.value, title: item.title || e.target.value } : item))} placeholder={en ? 'Document title (English)' : 'Judul dokumen (Indonesia)'} aria-label={`${en ? 'Document title' : 'Judul dokumen'} ${index + 1}`} />
      <Button type="button" variant="danger" className="sm" onClick={() => onChange(documents.filter((_, i) => i !== index))} aria-label={`${en ? 'Remove document' : 'Hapus dokumen'} ${index + 1}`}><Icon name="trash" /></Button>
    </div>)}
    <div className="row">
      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}><Icon name="upload" />{busy ? (en ? 'Uploading…' : 'Mengupload…') : (en ? 'Add document' : 'Tambah dokumen')}</Button>
      <small className="text-ink-muted">{en ? 'PDF / image, max. 20 MB' : 'PDF / gambar, maks. 20 MB'}</small>
      <input ref={fileRef} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" hidden onChange={onFile} />
    </div>
    <div className="two w-full">
      <Input value={title} onChange={e => setTitle(e.target.value)} placeholder={en ? 'Document title (English)' : 'Judul dokumen (Indonesia)'} aria-label={en ? 'Link title' : 'Judul tautan'} />
      <div className="inline-row"><Input value={url} onChange={e => setUrl(e.target.value)} placeholder={en ? 'Google Drive link / URL' : 'Tautan Google Drive / URL'} aria-label={en ? 'Document link' : 'Tautan dokumen'} /><Button type="button" variant="outline" size="sm" onClick={addLink}><Icon name="plus" />{en ? 'Link' : 'Tautan'}</Button></div>
    </div>
    {error && <p role="alert" className="text-[0.84rem] text-destructive">{error}</p>}
  </div>
}
