/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Viridis palette
        viridis: {
          purple: '#7e4e90',
          teal: '#21918c',
          green: '#5ec962',
          yellow: '#fde725',
        },
      },
    },
  },
  plugins: [],
};
