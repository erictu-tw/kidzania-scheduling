/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        kz: {
          blue:   '#0057A8',
          yellow: '#FFD200',
          red:    '#E63329',
          green:  '#00A651',
          orange: '#F7941D',
        },
      },
    },
  },
  plugins: [],
}
