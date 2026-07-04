/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        agri: {
          emerald: '#0f766e',
          forest: '#14532d',
          lime: '#84cc16',
          sky: '#38bdf8',
          orange: '#f59e0b',
          gold: '#facc15',
        },
      },
      boxShadow: {
        glow: '0 0 60px rgba(56, 189, 248, 0.18)',
      },
    },
  },
  plugins: [],
}
