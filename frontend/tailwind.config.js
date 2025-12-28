/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // ✏️ CUSTOMIZE THIS: Modify color scheme
      colors: {
        primary: '#EC6E4D',
        secondary: '#f1f1f2',
        success: '#198754',
        danger: '#fA73A3F',
      },
    },
  },
  plugins: [],
}
