/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plumb Medium"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Plumb Medium"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plumb Medium"', 'system-ui', '-apple-system', 'sans-serif'],
        lora: ['"Plumb Medium"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Plumb Medium"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        paper: 'var(--bg)',
        panel: 'var(--bg-2)',
        surface: 'var(--surface)',
        line: 'var(--line)',
        line2: 'var(--line-2)',
        ink: {
          DEFAULT: 'var(--ink)',
          secondary: 'var(--ink-2)',
          muted: 'var(--ink-3)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-2)',
          soft: 'var(--accent-soft)',
        },
      },
      borderRadius: {
        card: '20px',
        sm2: '12px',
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
  plugins: [require('@tailwindcss/typography')],
}
