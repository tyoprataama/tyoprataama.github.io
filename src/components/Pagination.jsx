import Icon from './Icon.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

// Mockup pager: "Showing a–b of n" + numbered circles with ellipses. `lang` forces a language (admin = 'id').
export default function Pagination({ currentPage, totalPages, totalItems, itemsPerPage, onPageChange, lang }) {
  const { language } = useLanguage()
  if (totalPages <= 1) return null
  const isEn = (lang || language) === 'en'
  const a = (currentPage - 1) * itemsPerPage + 1
  const b = Math.min(currentPage * itemsPerPage, totalItems)
  const nums = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) nums.push(i)
    else if (nums[nums.length - 1] !== '…') nums.push('…')
  }

  return (
    <div className="pager">
      <span className="info num">{isEn ? `Showing ${a}–${b} of ${totalItems}` : `Menampilkan ${a}–${b} dari ${totalItems}`}</span>
      <nav className="pages" aria-label={isEn ? 'Pagination' : 'Halaman'}>
        <button type="button" aria-label={isEn ? 'Previous' : 'Sebelumnya'} disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
          <Icon name="w" />
        </button>
        {nums.map((n, i) =>
          n === '…' ? (
            <button type="button" className="gap" disabled aria-hidden="true" key={`gap${i}`}>…</button>
          ) : (
            <button
              type="button"
              className="num"
              key={n}
              aria-label={isEn ? `Page ${n}` : `Halaman ${n}`}
              aria-current={n === currentPage ? 'page' : undefined}
              onClick={() => onPageChange(n)}
            >
              {n}
            </button>
          ),
        )}
        <button type="button" aria-label={isEn ? 'Next' : 'Berikutnya'} disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
          <Icon name="e" />
        </button>
      </nav>
    </div>
  )
}
