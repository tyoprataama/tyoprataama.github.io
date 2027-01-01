// Wraps a CSS variable so Tailwind opacity modifiers (bg-card/80) work with it.
const token = (name) => `color-mix(in srgb, var(${name}) calc(<alpha-value> * 100%), transparent)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        hand: ['Caveat', '"Comic Sans MS"', 'cursive'],
      },
      colors: {
        // Site palette (variables in index.css, light + dark)
        paper: token('--bg'),
        panel: token('--soft'),
        surface: token('--surface'),
        line: token('--line'),
        hair: token('--hair'),
        ink: {
          DEFAULT: token('--ink'),
          secondary: token('--ink-2'),
          muted: token('--ink-3'),
        },
        brand: {
          DEFAULT: token('--blue'),
          foreground: '#ffffff',
          soft: token('--blue-soft'),
        },
        lime: token('--lime'),
        coral: token('--coral'),
        pink: token('--pink'),
        badge: {
          blue: token('--badge-blue'),
          pink: token('--badge-pink'),
          lime: token('--badge-lime'),
          violet: token('--badge-violet'),
          mint: token('--badge-mint'),
          amber: token('--badge-amber'),
          sky: token('--badge-sky'),
          coral: token('--badge-coral'),
        },
        // shadcn/ui tokens, mapped onto the site palette
        background: token('--bg'),
        foreground: token('--ink'),
        card: { DEFAULT: token('--surface'), foreground: token('--ink') },
        popover: { DEFAULT: token('--surface'), foreground: token('--ink') },
        primary: { DEFAULT: token('--ink'), foreground: token('--bg') },
        secondary: { DEFAULT: token('--soft'), foreground: token('--ink-2') },
        muted: { DEFAULT: token('--soft'), foreground: token('--ink-2') },
        accent: { DEFAULT: token('--blue-soft'), foreground: token('--blue') },
        destructive: { DEFAULT: token('--destructive'), foreground: '#ffffff' },
        border: token('--hair'),
        input: token('--line'),
        ring: token('--blue'),
      },
      borderRadius: {
        card: '20px',
        sm2: '12px',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 8px)',
      },
      boxShadow: {
        hard: '3px 3px 0 var(--line)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
