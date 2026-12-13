/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: 'rgb(var(--color-accent) / <alpha-value>)',
          dark: 'rgb(var(--color-accent-dark) / <alpha-value>)',
        },
        engineer: 'rgb(var(--color-engineer) / <alpha-value>)',
        teammate: 'rgb(var(--color-teammate) / <alpha-value>)',
        research: 'rgb(var(--color-research) / <alpha-value>)',
        leadership: 'rgb(var(--color-leadership) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        chakra: 'rgb(var(--color-chakra) / <alpha-value>)',
        ki: 'rgb(var(--color-ki) / <alpha-value>)',
        ink: 'rgb(var(--color-bg-primary) / <alpha-value>)',
        paper: 'rgb(var(--color-text-primary) / <alpha-value>)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
