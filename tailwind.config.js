/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          amber: '#ecad0a',
          amberDark: '#c78f06',
          amberSoft: '#fdf3d7',
          blue: '#209dd7',
          blueDark: '#187cab',
          blueSoft: '#e3f2fa',
          purple: '#753991',
          purpleDark: '#5c2c73',
          purpleSoft: '#f1e7f5',
        },
        ink: {
          950: '#15171c',
          900: '#1e2128',
          800: '#2a2e37',
          700: '#3c414d',
          600: '#565c6b',
          500: '#6f7686',
          400: '#949bac',
          300: '#c0c5d0',
          200: '#dde0e7',
          100: '#eceef2',
          50: '#f6f7f9',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(21 23 28 / 0.05), 0 1px 3px 0 rgb(21 23 28 / 0.07)',
        pop: '0 4px 6px -2px rgb(21 23 28 / 0.08), 0 10px 24px -4px rgb(21 23 28 / 0.14)',
      },
    },
  },
  plugins: [],
}
