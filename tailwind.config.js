export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: 'var(--brand-primary)',
          secondary: 'var(--brand-secondary)',
          accent: 'var(--brand-accent)',
          background: 'var(--brand-background)',
          neutral: 'var(--brand-neutral)',
        }
      },
      fontFamily: {
        primary: ['var(--font-primary)', 'Inter', 'sans-serif'],
        secondary: ['var(--font-secondary)', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
