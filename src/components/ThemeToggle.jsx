import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Toggles the `dark` class on <html> and persists the choice.
// The initial theme is applied pre-paint by a small script in index.html.
export default function ThemeToggle({ label }) {
  const toggle = () => {
    const next = document.documentElement.classList.toggle('dark')
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch (e) {
      /* ignore */
    }
  }

  return (
    <Button variant="secondary" size="icon" onClick={toggle} aria-label={label} title={label}>
      <Sun className="dark:hidden" />
      <Moon className="hidden dark:block" />
    </Button>
  )
}
