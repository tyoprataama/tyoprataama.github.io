import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { resolveImageSrc } from '../lib/helpers.js'
import { uploadImage } from '../lib/storage.js'

const MAX_BYTES = 5 * 1024 * 1024 // 5 MB
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

// Image field: upload to the Supabase bucket (the database keeps only the URL) or paste a link (e.g. Google Drive).
// `preview` replaces the default thumbnail (project art, round profile photo). Bucket clean-up is the caller's job.
export default function ImageInput({ value, onChange, onUploaded, onRemove, note = 'JPG, PNG, atau WebP, maks. 5 MB.', preview, allowLink = true }) {
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setErr('')
    // SVG is refused on purpose: it can carry scripts when opened from the bucket URL.
    if (!TYPES.includes(file.type)) return setErr('File harus JPG, PNG, WebP, atau GIF.')
    if (file.size > MAX_BYTES) return setErr(`Ukuran ${(file.size / 1024 / 1024).toFixed(2)} MB melebihi batas 5 MB.`)
    setBusy(true)
    try {
      const url = await uploadImage(file)
      onChange(url)
      if (onUploaded) await onUploaded(url)
    } catch (e2) {
      setErr('Gagal upload: ' + (e2?.message || e2))
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setErr('')
    try {
      if (onRemove) await onRemove(value)
      else onChange('')
    } catch (removeError) {
      setErr('Gagal menghapus gambar: ' + (removeError?.message || removeError))
    }
  }

  const src = value && !/^(https?:|data:|blob:|\/)/i.test(value) ? `${import.meta.env.BASE_URL}${value}` : resolveImageSrc(value)

  return (
    <div className="drop">
      <div className="drop-prev">{preview || (value ? <img src={src} alt="" /> : <Icon name="img" />)}</div>
      <div className="drop-txt">
        <p>{note}</p>
        <div className="row">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
            <Icon name="upload" />
            {busy ? 'Mengupload…' : value ? 'Ganti file' : 'Pilih file'}
          </Button>
          {value && <Button type="button" variant="outline" size="sm" disabled={busy} onClick={remove}>Hapus</Button>}
          <input ref={fileRef} type="file" accept={TYPES.join(',')} onChange={onFile} hidden />
        </div>
        {allowLink && (
          <Input
            className="mt-2.5"
            aria-label="Link gambar"
            placeholder="atau tempel link gambar (mis. Google Drive)"
            value={value || ''}
            onChange={(e) => onChange(e.target.value.trim())}
          />
        )}
        {err && <p role="alert" className="mt-2 text-destructive">{err}</p>}
      </div>
    </div>
  )
}
