import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import Icon from './Icon.jsx'
import { safeHref } from '../lib/helpers.js'
import { Skeleton } from '@/components/ui/skeleton'
import { Loading } from './Skeletons.jsx'

function googleDrivePreview(url) {
  if (!/drive\.google\.com|docs\.google\.com/i.test(url || '')) {
    return null
  }

  const fileMatch = url.match(/\/file\/d\/([^/]+)/) || url.match(/[?&]id=([^&]+)/)

  if (fileMatch) {
    return `https://drive.google.com/file/d/${fileMatch[1]}/preview`
  }

  return url.replace(/\/edit(?:\?.*)?$/, '/preview')
}

function googleDriveDownload(url) {
  if (!/drive\.google\.com|docs\.google\.com/i.test(url || '')) {
    return url
  }

  const fileMatch = url.match(/\/file\/d\/([^/]+)/) || url.match(/[?&]id=([^&]+)/)

  if (fileMatch) {
    return `https://drive.google.com/uc?export=download&id=${fileMatch[1]}`
  }

  return url
}

function isImage(url, title = '') {
  const imageExtension = /\.(png|jpe?g|webp|gif)(?:[?#].*)?$/i

  return imageExtension.test(url || '') || imageExtension.test(title || '')
}

function DocumentPreview({ doc, heading, language }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const previewUrl = googleDrivePreview(doc.url)
  const image = isImage(doc.url, doc.fileName || doc.title)
  const isPdf = /\.pdf(?:[?#].*)?$/i.test(doc.url) || doc.source === 'upload'

  const handleLoad = () => {
    setLoading(false)
  }

  const handleError = () => {
    setLoading(false)
    setError(true)
  }

  return (
    <article className="document-preview">
      {error ? (
        <div className="document-link-fallback">
          <p>
            {language === 'en'
              ? 'The document preview could not be loaded.'
              : 'Pratinjau dokumen gagal dimuat.'}
          </p>

          <a href={doc.url} target="_blank" rel="noreferrer">
            {language === 'en' ? 'Open document in a new tab' : 'Buka dokumen di tab baru'}
          </a>
        </div>
      ) : (
        <>
          {loading && (
            <Loading label={language === 'en' ? 'Loading document...' : 'Memuat dokumen...'}>
              <Skeleton className="h-[66vh] max-h-[740px] min-h-[340px] w-full" style={{ borderRadius: 18 }} />
            </Loading>
          )}

          {image ? (
            <img
              className="document-preview-image"
              src={doc.url}
              alt={doc.title || heading}
              loading="eager"
              onLoad={handleLoad}
              onError={handleError}
              style={{ display: loading ? 'none' : 'block' }}
            />
          ) : previewUrl || isPdf ? (
            <iframe
              className="document-preview-frame"
              src={previewUrl || doc.url}
              title={doc.title || heading}
              loading="eager"
              allow="autoplay"
              onLoad={handleLoad}
              onError={handleError}
              style={{ display: loading ? 'none' : 'block' }}
            />
          ) : (
            <div className="document-link-fallback">
              <p>
                {language === 'en'
                  ? 'This document cannot be previewed inline.'
                  : 'Pratinjau inline tidak tersedia untuk tautan ini.'}
              </p>

              <a href={doc.url} target="_blank" rel="noreferrer">
                {language === 'en' ? 'Open document in a new tab' : 'Buka dokumen di tab baru'}
              </a>
            </div>
          )}
        </>
      )}
    </article>
  )
}

export default function DocumentModal({ item, kind = 'document', onClose, language = 'id' }) {
  // Opened without a DialogTrigger, so Radix does not know where to return the focus.
  const [opener] = useState(() => document.activeElement)
  if (!item) return null

  const docs = Array.isArray(item.documents) ? item.documents.filter((doc) => safeHref(doc?.url)) : []

  if (!docs.length) return null

  const heading =
    kind === 'certificate'
      ? language === 'en'
        ? 'Certificates'
        : 'Sertifikat'
      : kind === 'resume'
        ? language === 'en'
          ? 'Resume'
          : 'Daftar riwayat hidup'
        : language === 'en'
          ? 'Project documents'
          : 'Dokumen proyek'

  const title =
    kind === 'resume'
      ? 'Tyo Pratama Priyanto Putra'
      : (language === 'en'
          ? item.documentTitleEn || item.documentTitle || item.title || item.role || item.company
          : item.documentTitleId ||
            item.documentTitle ||
            item.titleId ||
            item.roleId ||
            item.companyId ||
            item.title ||
            item.role ||
            item.company) || heading

  const first = docs[0].url
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        onCloseAutoFocus={() => opener?.focus({ preventScroll: true })}
        closeLabel={language === 'en' ? 'Close' : 'Tutup'}
        className="doc-dialog"
      >
        <header className="doc-head" style={{ paddingRight: 80 }}>
          <div>
            <Badge variant="eyebrow" className="c-amber">{heading}</Badge>
            <DialogTitle asChild><h2>{title}</h2></DialogTitle>
          </div>
        </header>

        <div className="doc-body" style={{ flexDirection: 'column' }}>
          {docs.map((doc, index) => (
            <DocumentPreview key={`${doc.url}-${index}`} doc={doc} heading={heading} language={language} />
          ))}
        </div>

        <footer className="doc-foot">
          <a className="link" href={first} target="_blank" rel="noopener noreferrer">
            {language === 'en' ? 'Open in a new tab' : 'Buka di tab baru'}
          </a>
          <Button asChild>
            <a href={googleDriveDownload(first)} target="_blank" rel="noopener noreferrer">
              {language === 'en' ? 'Download' : 'Unduh'}
              <Icon name="dl" />
            </a>
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  )
}
