/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class', // <--- THIS IS THE MAGIC SWITCH
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0f172a',    
          light: '#f8fafc',   
          primary: '#3b82f6', 
          accent: '#ec4899',  
        }
      }
    },
  },
  plugins: [],
}