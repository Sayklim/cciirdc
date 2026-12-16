/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'meirdc-blue': '#1a365d',
        'meirdc-grey': '#4a5568',
        'meirdc-dark': '#2d3748',
      },
      fontFamily: {
        'english': ['Inter', 'sans-serif'],
        'amharic': ['Noto Sans Ethiopic', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
