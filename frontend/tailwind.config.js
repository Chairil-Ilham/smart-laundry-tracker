/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          primary: '#0284C7', // sky-600
        },
        status: {
          normalBg: '#E0F2FE',    // sky-100
          normalText: '#0369A1',  // sky-700
          warningBg: '#FEF3C7',   // amber-100
          warningText: '#B45309', // amber-700
          successBg: '#DCFCE7',   // emerald-100
          successText: '#15803D', // emerald-700
          dangerBg: '#FEE2E2',    // rose-100
          dangerText: '#B91C1C',  // rose-700
        },
      },
    },
  },
  plugins: [],
};