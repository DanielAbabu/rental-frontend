/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Geez Pro"', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary:"#1e40af",
        accent: "#f59e0b",
      }
    },
  },
  plugins: [],
}