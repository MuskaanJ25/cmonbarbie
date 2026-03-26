/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        barbie: {
          50: '#fff2fb',
          100: '#ffd9f5',
          200: '#ffb3ec',
          300: '#ff88e2',
          400: '#f95dd2',
          500: '#ec3cbe',
          600: '#ce259f',
          700: '#a71c80',
        },
        glam: {
          100: '#f3e5ff',
          200: '#dfc0ff',
          300: '#c49bff',
          400: '#a874ff',
          500: '#8b4dff',
          600: '#7036df',
          700: '#5729b5',
        },
      },
    },
  },
  plugins: [],
}
