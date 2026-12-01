export default function StaticPagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const buttonBase =
    'flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-[0.8rem] tabular-nums transition-all duration-200 disabled:pointer-events-none disabled:opacity-30'

  return (
    <nav aria-label="Pagination" className="mt-10 flex justify-center">
      <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-line bg-surface/90 p-1.5 shadow-soft backdrop-blur-xl">
        <button
          type="button"
          className={`${buttonBase} text-ink-secondary hover:bg-panel hover:text-ink`}
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          aria-label="First page"
        >
          «
        </button>
        <button
          type="button"
          className={`${buttonBase} text-ink-secondary hover:bg-panel hover:text-ink`}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
        >
          ‹
        </button>
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            aria-current={page === currentPage ? 'page' : undefined}
            onClick={() => onPageChange(page)}
            className={`${buttonBase} ${
              page === currentPage
                ? 'bg-ink text-paper shadow-sm'
                : 'text-ink-secondary hover:bg-panel hover:text-ink'
            }`}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          className={`${buttonBase} text-ink-secondary hover:bg-panel hover:text-ink`}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
        >
          ›
        </button>
        <button
          type="button"
          className={`${buttonBase} text-ink-secondary hover:bg-panel hover:text-ink`}
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          aria-label="Last page"
        >
          »
        </button>
      </div>
    </nav>
  )
}
