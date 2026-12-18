import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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

  return (
    <div className="mt-10 flex flex-col items-center gap-3">
      {totalPages > 1 && (
        <div className="inline-flex items-center gap-1 rounded-full border bg-card/90 p-1.5 shadow-soft backdrop-blur-xl">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => goToPage(1)}
            disabled={currentPage === 1}
            aria-label="First page"
          >
            <ChevronsLeft />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </Button>

          <div className="flex h-9 items-center gap-1.5 rounded-full px-1.5">
            <Input
              type="text"
              inputMode="numeric"
              value={pageInput}
              onChange={handleInputChange}
              onKeyDown={handleInputKeyDown}
              onBlur={handleInputSubmit}
              aria-label="Page number"
              title="Go to page"
              className="h-7 w-11 rounded-full bg-background px-1.5 text-center tabular-nums md:text-[0.78rem]"
            />

            <span className="select-none text-[0.72rem] text-ink-muted">
              {language === 'en' ? 'of' : '/'}
            </span>

            <span className="min-w-[20px] select-none text-center text-[0.78rem] tabular-nums text-ink-secondary">
              {totalPages}
            </span>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            <ChevronRight />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => goToPage(totalPages)}
            disabled={currentPage === totalPages}
            aria-label="Last page"
          >
            <ChevronsRight />
          </Button>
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
