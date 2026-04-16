import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary:   '#004A99',
          secondary: '#E63946',
          accent:    '#F1FAEE',
          bg:        '#FFFFFF',
          surface:   '#EFEFEF',
          text:      '#1D3557',
          muted:     '#6C757D',
        }
      },
      fontFamily: {
        heading: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body:    ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      }
    }
  },
  plugins: [],
} satisfies Config;
