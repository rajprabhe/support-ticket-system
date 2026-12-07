/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dark navy text scale used across the UI
        navy: {
          50: '#f5f7fb',
          100: '#e9edf6',
          200: '#d0d8ea',
          300: '#a7b4d1',
          400: '#7183ad',
          500: '#4e6190',
          600: '#3a4b75',
          700: '#2c3a5c',
          800: '#1c2845',
          900: '#0d1730',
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
        card: '0 1px 2px rgba(13, 23, 48, 0.04), 0 1px 3px rgba(13, 23, 48, 0.06)',
        pop: '0 12px 32px rgba(13, 23, 48, 0.16)',
      },
    },
  },
  plugins: [],
};
