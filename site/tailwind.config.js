/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Sampled directly out of the committed matplotlib SVGs so the page
        // and the charts share one palette.
        ink: '#1a1a1a',
        rule: '#b9b6ac',
        accent: '#1f2cd1',
        paper: '#f0eee7',
        plate: '#faf9f6',
        deep: '#12110f',
      },
      fontFamily: {
        sans: ['Satoshi', 'Satoshi-Variable', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.05em',
      },
    },
  },
  plugins: [],
}
