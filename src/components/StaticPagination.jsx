import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function StaticPagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const step = (page, label, Icon, disabled) => (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => onPageChange(page)}
      disabled={disabled}
      aria-label={label}
    >
      <Icon />
    </Button>
  )

  return (
    <nav aria-label="Pagination" className="mt-10 flex justify-center">
      <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border bg-card/90 p-1.5 shadow-soft backdrop-blur-xl">
        {step(1, 'First page', ChevronsLeft, currentPage === 1)}
        {step(currentPage - 1, 'Previous page', ChevronLeft, currentPage === 1)}
        {pages.map((page) => (
          <Button
            key={page}
            variant={page === currentPage ? 'default' : 'ghost'}
            size="icon"
            className="text-[0.8rem] tabular-nums"
            aria-current={page === currentPage ? 'page' : undefined}
            onClick={() => onPageChange(page)}
          >
            {page}
          </Button>
        ))}
        {step(currentPage + 1, 'Next page', ChevronRight, currentPage === totalPages)}
        {step(totalPages, 'Last page', ChevronsRight, currentPage === totalPages)}
      </div>
    </nav>
  )
}
