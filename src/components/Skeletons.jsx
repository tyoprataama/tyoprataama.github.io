import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const times = (n, render) => Array.from({ length: n }, (_, i) => render(i))

// Wraps placeholders for screen readers: one "loading" message, no noise.
export function Loading({ label, className, children }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

export function TextLines({ lines = 3, className }) {
  return (
    <div className={cn('space-y-2.5', className)}>
      {times(lines, (i) => (
        <Skeleton key={i} className={cn('h-4', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}

export function WorkSkeleton() {
  return times(3, (i) => (
    <Card className="work-card" key={i}>
      <div className="work-index-col">
        <Skeleton className="h-6 w-9" />
        <Skeleton className="size-9 rounded-full" />
      </div>
      <div>
        <Skeleton className="mb-4 h-6 w-32 rounded-full" />
        <Skeleton className="h-8 w-4/5" />
        <TextLines lines={4} className="mt-5 max-w-[650px]" />
        <div className="mt-6 flex gap-2">
          {times(3, (j) => (
            <Skeleton key={j} className="h-7 w-24 rounded-full" />
          ))}
        </div>
      </div>
    </Card>
  ))
}

export function TimelineSkeleton() {
  return times(3, (i) => (
    <div className="timeline-item" key={i}>
      <div className="timeline-when">
        <Skeleton className="ml-auto h-7 w-32 rounded-full" />
      </div>
      <div className="timeline-rail">
        <span className="timeline-dot" />
      </div>
      <Card className="timeline-card">
        <Skeleton className="h-7 w-3/5" />
        <Skeleton className="mt-3 h-4 w-2/5" />
        <TextLines className="mt-5 max-w-[660px]" />
      </Card>
    </div>
  ))
}

export function JournalSkeleton() {
  return times(3, (i) => (
    <Card className="journal-card" key={i}>
      <div>
        <div className="journal-card-top">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-6 w-full" />
        <Skeleton className="mt-2 h-6 w-3/5" />
        <TextLines className="mt-4" />
      </div>
      <div className="journal-card-foot">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-12" />
      </div>
    </Card>
  ))
}

export function BlogListSkeleton() {
  return times(5, (i) => (
    <Card className="p-6 sm:p-8" key={i}>
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-32 rounded-full" />
      </div>
      <Skeleton className="h-7 w-4/5" />
      <TextLines lines={2} className="mt-4 max-w-[600px]" />
    </Card>
  ))
}

export function ArticleSkeleton() {
  return (
    <>
      <div className="mb-10 flex items-center gap-3">
        <Skeleton className="size-9 rounded-full" />
        <Skeleton className="h-4 w-44" />
      </div>
      <div className="mb-10 border-b pb-10">
        <div className="mb-6 flex gap-2.5">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-36 rounded-full" />
        </div>
        <Skeleton className="h-11 w-full" />
        <Skeleton className="mt-3 h-11 w-3/4" />
        <TextLines lines={2} className="mt-7" />
      </div>
      <Skeleton className="mb-11 aspect-video w-full rounded-[22px]" />
      <div className="space-y-8">
        {times(3, (i) => (
          <TextLines lines={4} key={i} />
        ))}
      </div>
    </>
  )
}

export function AdminListSkeleton() {
  return times(5, (i) => (
    <Card className="flex items-center justify-between gap-4 p-5" key={i}>
      <div className="flex-1">
        <Skeleton className="mb-2.5 h-5 w-40 rounded-full" />
        <Skeleton className="h-5 w-4/5" />
      </div>
      <Skeleton className="h-8 w-32 rounded-full" />
    </Card>
  ))
}

export function AdminFallback() {
  return (
    <main className="relative z-[1] mx-auto max-w-[900px] px-6 pb-24 pt-28">
      <Loading label="Memuat…" className="flex flex-col gap-2.5">
        <AdminListSkeleton />
      </Loading>
    </main>
  )
}
