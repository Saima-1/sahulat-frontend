/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#0E5C4E', dark: '#0A4439', soft: '#E3EFEB' },
        saffron: { DEFAULT: '#E3A008', soft: '#FBF1D6' },
        paper: '#F5F6F2',
        ink: '#17302B',
        line: '#DDE2DA',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
