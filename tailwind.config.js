/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        'low-stock': '#ef4444',
        'in-stock': '#10b981',
      }
    },
  },
  plugins: [],
}
