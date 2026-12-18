import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function NotFound() {
  const { language } = useLanguage()
  const isId = language === 'id'

  const content = {
    id: {
      eyebrow: 'Kesalahan 404',
      title: 'Halaman tidak ditemukan.',
      description: 'Halaman yang Anda cari tidak ada atau sudah dipindahkan.',
      back: '← Kembali ke beranda',
    },
    en: {
      eyebrow: 'Error 404',
      title: 'Page not found.',
      description: 'The page you are looking for does not exist or has been moved.',
      back: '← Back to home',
    },
  }

  const text = content[isId ? 'id' : 'en']

  return (
    <main className="relative flex min-h-[82vh] flex-col items-center justify-center overflow-hidden px-5 py-28 text-center">
      <div className="arch-backdrop" aria-hidden="true" />

      <Card className="relative z-10 mx-auto max-w-[580px] p-8 shadow-card sm:p-12">
        <div className="relative mx-auto mb-6 w-full max-w-[320px]">
          <div
            aria-hidden="true"
            className="absolute left-[14%] top-[12%] h-[72%] w-[78%] bg-[#efece4]"
            style={{
              borderRadius: '63% 37% 48% 52% / 42% 48% 52% 58%',
              transform: 'rotate(-12deg)',
            }}
          />
          <div
            className="relative z-10 aspect-[4/3] w-full bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/assets/404error.svg')" }}
            role="img"
            aria-label="404 error illustration"
          />
        </div>

        <span className="eyebrow text-brand">{text.eyebrow}</span>

        <div className="mt-2 text-[clamp(4.2rem,10vw,6rem)] leading-none tracking-[-0.045em] text-ink">
          404
        </div>

        <h1 className="mt-3 text-[1.6rem] tracking-[-0.025em] text-ink">{text.title}</h1>

        <p className="mt-2.5 text-[0.95rem] text-ink-secondary">{text.description}</p>

        <Button className="mt-7" asChild>
          <Link to="/">{text.back}</Link>
        </Button>
      </Card>
    </main>
  )
}
