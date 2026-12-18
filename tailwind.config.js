// Wraps a CSS variable so Tailwind opacity modifiers (bg-card/80) work with it.
const token = (name) => `color-mix(in srgb, var(${name}) calc(<alpha-value> * 100%), transparent)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        // Site palette
        paper: token('--bg'),
        panel: token('--bg-2'),
        surface: token('--surface'),
        line: token('--line'),
        line2: token('--line-2'),
        ink: {
          DEFAULT: token('--ink'),
          secondary: token('--ink-2'),
          muted: token('--ink-3'),
        },
        brand: {
          DEFAULT: token('--accent'),
          foreground: token('--accent-ink'),
          soft: token('--accent-soft'),
        },
        // shadcn/ui tokens, mapped onto the site palette
        background: token('--bg'),
        foreground: token('--ink'),
        card: { DEFAULT: token('--surface'), foreground: token('--ink') },
        popover: { DEFAULT: token('--surface'), foreground: token('--ink') },
        primary: { DEFAULT: token('--ink'), foreground: token('--bg') },
        secondary: { DEFAULT: token('--bg-2'), foreground: token('--ink-2') },
        muted: { DEFAULT: token('--bg-2'), foreground: token('--ink-2') },
        accent: { DEFAULT: token('--accent-soft'), foreground: token('--accent') },
        destructive: { DEFAULT: token('--destructive'), foreground: '#ffffff' },
        border: token('--line'),
        input: token('--line-2'),
        ring: token('--accent'),
      },
      borderRadius: {
        card: '20px',
        sm2: '12px',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 8px)',
      },
      boxShadow: {
        card: '0 20px 50px -12px rgba(27, 26, 23, 0.08)',
        soft: '0 10px 30px -8px rgba(27, 26, 23, 0.05)',
        glow: '0 0 0 1px var(--accent), 0 18px 42px -12px var(--accent-soft)',
      },
      keyframes: {
        fadeUp: {
          from: {
            opacity: '0',
            transform: 'translateY(20px)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        marquee: {
          '0%': {
            transform: 'translateX(0%)'
          },
          '100%': {
            transform: 'translateX(-50%)'
          },
        },
        floatSlow: {
          '0%, 100%': {
            transform: 'translate3d(0, 0, 0)'
          },
          '50%': {
            transform: 'translate3d(0, -10px, 0)'
          },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.75s cubic-bezier(0.16, 1, 0.3, 1) both',
        marquee: 'marquee 32s linear infinite',
        floatSlow: 'floatSlow 7s ease-in-out infinite',
      },
    },
  },
  plugins: [require('@tailwindcss/typography'), require('tailwindcss-animate')],
}
