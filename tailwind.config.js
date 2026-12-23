/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/components/**/*.{ts,tsx}', './src/app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pine: '#0B3B2E',
        pink: '#F4B6CD',
        maple: '#E2A65A',
        ice: '#BFE0EE',
        red: '#C9201B',
      },
      fontFamily: {
        sans: ['var(--font-archivo)', 'Arial', 'sans-serif'],
        serif: ['var(--font-stix)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
