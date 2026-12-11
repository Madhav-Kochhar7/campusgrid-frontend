/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        line: 'var(--line)',
        text: {
          DEFAULT: 'var(--text)',
          primary: 'var(--text)',
          2: 'var(--text-2)',
          secondary: 'var(--text-2)',
          3: 'var(--text-3)',
          muted: 'var(--text-3)',
          mono: 'var(--text-2)',
        },
        invert: {
          bg: 'var(--invert-bg)',
          text: 'var(--invert-text)',
        },
        orange: 'var(--orange)',
        mint: 'var(--mint)',
        blue: 'var(--blue)',
        red: 'var(--red)',
      },
      fontFamily: {
        sans: ['"Inter Tight"', '"Inter"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      borderRadius: {
        none: '0px',
        pill: '999px',
      },
    },
  },
  plugins: [],
}
