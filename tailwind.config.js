/** Colours are CSS variables defined in src/index.css, so light and dark share one set of names. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      page: token('page'),
      sheet: token('sheet'),
      edge: token('edge'),
      field: token('field'),
      ink: token('ink'),
      muted: token('muted'),
      line: token('line'),
      danger: token('danger'),
      // Brand colours stay the same in both themes.
      tomato: '#F9502F',
      sun: '#FFB700',
      cobalt: '#2547C2',
      coal: '#231D15',
      cream: '#FEF8EA',
    },
    fontSize: {
      sm: ['0.875rem', '1.25rem'],
      base: ['1rem', '1.5rem'],
      lg: ['1.1875rem', '1.625rem'],
      xl: ['1.5rem', '1.75rem'],
      '2xl': ['2rem', '2.125rem'],
      '3xl': ['2.75rem', '2.75rem'],
      '4xl': ['3.5rem', '3.375rem'],
    },
    borderRadius: {
      none: '0',
      DEFAULT: '0.5rem',
      lg: '0.875rem',
      full: '9999px',
    },
    extend: {
      fontFamily: {
        sans: ['"Outfit Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        ledge: '0 5px 0 0 rgb(var(--ledge))',
      },
    },
  },
  plugins: [],
}
