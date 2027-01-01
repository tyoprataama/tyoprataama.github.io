// Loading placeholders in the v4 style (shadcn Skeleton = .sk shimmer in index.css).
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const times = (n, render) => Array.from({ length: n }, (_, i) => render(i))

// One shimmer bar. w/h are CSS lengths.
export const Sk = ({ w, h, style }) => <Skeleton style={{ width: w, height: h, ...style }} />

// Wraps placeholders for screen readers: one "loading" message, no noise.
export function Loading({ label, className, style, children }) {
  return (
    <div role="status" className={className} style={style}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

export const SkCol = ({ label, children, style }) => (
  <Loading label={label} style={{ display: 'grid', gap: 10, ...style }}>{children}</Loading>
)

export const HeroSkeleton = ({ label }) => (
  <SkCol label={label} style={{ maxWidth: 560, margin: '28px auto 0' }}>
    <Sk w="100%" h="28px" />
    <Sk w="70%" h="28px" style={{ margin: '0 auto' }} />
    <Sk w="90%" h="14px" style={{ margin: '14px auto 0' }} />
  </SkCol>
)

export const AboutSkeleton = ({ label }) => (
  <>
    <SkCol label={label}><Sk w="100%" h="20px" /><Sk w="90%" h="20px" /><Sk w="70%" h="20px" /></SkCol>
    <SkCol label={label}><Sk w="100%" h="14px" /><Sk w="95%" h="14px" /><Sk w="80%" h="14px" /></SkCol>
  </>
)

export const WorkSkeleton = ({ label }) => times(3, (i) => (
  <div className="wcard" key={i}>
    <div className="wmedia" style={{ '--c': 'var(--soft)' }} />
    <div className="wbody">
      <SkCol label={label}><Sk w="30%" h="20px" /><Sk w="80%" h="28px" /><Sk w="100%" h="14px" /><Sk w="90%" h="14px" /></SkCol>
    </div>
  </div>
))

export const XpSkeleton = ({ label }) => times(3, (i) => (
  <div className="xrow" key={i}>
    <Sk w="70%" h="14px" />
    <SkCol label={label}><Sk w="55%" h="20px" /><Sk w="35%" h="14px" /><Sk w="100%" h="14px" /></SkCol>
    <Sk w="90px" h="36px" style={{ borderRadius: 999 }} />
  </div>
))

export const LatestSkeleton = ({ label }) => times(3, (i) => (
  <div className="acard" key={i}>
    <SkCol label={label}><Sk w="40%" h="18px" /><Sk w="90%" h="30px" /><Sk w="70%" h="30px" /><Sk w="100%" h="14px" style={{ marginTop: 10 }} /></SkCol>
  </div>
))

export const BlogListSkeleton = ({ label }) => times(5, (i) => (
  <div className="prow no-img" key={i}>
    <SkCol label={label}><Sk w="30%" h="20px" /><Sk w="80%" h="26px" /><Sk w="100%" h="14px" /></SkCol>
  </div>
))

export const ArticleSkeleton = ({ label }) => (
  <SkCol label={label} style={{ paddingTop: 36 }}>
    <Sk w="35%" h="16px" />
    <Sk w="95%" h="48px" />
    <Sk w="65%" h="48px" />
    <Sk w="100%" h="20px" style={{ marginTop: 10 }} />
    <Sk w="100%" h="340px" style={{ marginTop: 24, borderRadius: 24 }} />
  </SkCol>
)

export const AdminListSkeleton = ({ n = 4 }) => times(n, (i) => (
  <div className="arow" key={i}>
    <SkCol label="Memuat…"><Sk w="30%" h="20px" /><Sk w="70%" h="18px" /></SkCol>
    <Sk w="84px" h="36px" style={{ borderRadius: 999 }} />
  </div>
))

export const PanelSkeleton = () => times(2, (i) => (
  <Card key={i}>
    <SkCol label="Memuat konten…"><Sk w="200px" h="28px" /><Sk w="100%" h="46px" /><Sk w="100%" h="46px" /><Sk w="70%" h="46px" /></SkCol>
  </Card>
))

export function AdminFallback() {
  return (
    <main className="page wrap adm">
      <div className="alist"><AdminListSkeleton /></div>
    </main>
  )
}
