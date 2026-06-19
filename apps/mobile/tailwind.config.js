/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        midnight: '#1A1A2E',
        amber: '#E8A838',
        mint: '#4ECCA3',
        frost: '#F8F7FF',
      },
      fontFamily: {
        sans: ['Inter', 'System'],
        inter: ['Inter'],
      },
    },
  },
  plugins: [],
}
