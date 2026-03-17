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
        // Viridis palette (encoding colors — unchanged)
        viridis: {
          purple: '#7e4e90',
          teal: '#21918c',
          green: '#5ec962',
          yellow: '#fde725',
        },
        // Shared cyberpunk design system
        bg: {
          primary: '#0a0a0f',
          panel: 'rgba(12, 12, 20, 0.88)',
        },
        border: {
          panel: 'rgba(255, 255, 255, 0.08)',
        },
        text: {
          primary: '#e0e0e8',
          muted: '#888899',
        },
        accent: '#00f0ff',
      },
      fontFamily: {
        mono: ['Share Tech Mono', 'monospace'],
        display: ['Orbitron', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 12px rgba(0, 240, 255, 0.4)',
        'glow-cyan-sm': '0 0 6px rgba(0, 240, 255, 0.3)',
      },
    },
  },
  plugins: [],
};
