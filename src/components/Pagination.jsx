import { useEffect, useState } from 'react'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}) {
  const { language } = useLanguage()
  const [pageInput, setPageInput] = useState(String(currentPage))

  useEffect(() => {
    setPageInput(String(currentPage))
  }, [currentPage])

  if (totalItems === 0) return null

  const startItem = (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  const goToPage = (page) => {
    const nextPage = Math.min(Math.max(page, 1), totalPages)
    onPageChange(nextPage)
    setPageInput(String(nextPage))
  }

  const handleInputChange = (event) => {
    const value = event.target.value
    if (!/^\d*$/.test(value)) return
    setPageInput(value)
  }

  const handleInputSubmit = () => {
    if (pageInput === '') {
      setPageInput(String(currentPage))
      return
    }
    const requestedPage = Number(pageInput)
    if (!Number.isFinite(requestedPage)) {
      setPageInput(String(currentPage))
      return
    }
    goToPage(requestedPage)
  }

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.currentTarget.blur()
    }
    if (event.key === 'Escape') {
      setPageInput(String(currentPage))
      event.currentTarget.blur()
    }
  }

  const btnClass =
    'flex h-9 w-9 items-center justify-center rounded-full text-[0.95rem] text-ink-secondary transition-all duration-200 hover:bg-panel hover:text-ink active:scale-95 disabled:pointer-events-none disabled:opacity-30'

  return (
    <div className="mt-10 flex flex-col items-center gap-3">
      {totalPages > 1 && (
        <div className="inline-flex items-center gap-1 rounded-full border border-line bg-surface/90 p-1.5 shadow-soft backdrop-blur-xl">
          <button
            type="button"
            onClick={() => goToPage(1)}
            disabled={currentPage === 1}
            aria-label="First page"
            className={btnClass}
          >
            «
          </button>

          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
            className={btnClass}
          >
            ‹
          </button>

          <div className="flex h-9 items-center gap-1.5 rounded-full px-1.5">
            <div className="relative flex h-7 min-w-[40px] items-center justify-center rounded-full border border-line bg-paper px-1.5 transition-colors focus-within:border-accent">
              <input
                type="text"
                inputMode="numeric"
                value={pageInput}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                onBlur={handleInputSubmit}
                aria-label="Page number"
                title="Go to page"
                className="h-full w-full min-w-0 cursor-text bg-transparent text-center text-[0.78rem] tabular-nums text-ink outline-none placeholder:text-ink-muted"
              />
            </div>

            <span className="select-none text-[0.72rem] text-ink-muted">
              {language === 'en' ? 'of' : '/'}
            </span>

            <span className="min-w-[20px] select-none text-center text-[0.78rem] tabular-nums text-ink-secondary">
              {totalPages}
            </span>
          </div>

          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
            className={btnClass}
          >
            ›
          </button>

          <button
            type="button"
            onClick={() => goToPage(totalPages)}
            disabled={currentPage === totalPages}
            aria-label="Last page"
            className={btnClass}
          >
            »
          </button>
        </div>
      )}

      <div className="text-[0.72rem] tracking-wide text-ink-muted">
        {language === 'en'
          ? `Showing ${startItem}–${endItem} of ${totalItems}`
          : `Menampilkan ${startItem}–${endItem} dari ${totalItems}`}
      </div>
    </div>
  )
}
