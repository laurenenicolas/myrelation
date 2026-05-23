import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#E63E5C', light: '#F08399', deep: '#C42D49' },
        warm: { DEFAULT: '#FFF8F0', dark: '#F3ECE4', darker: '#EBDFD0' },
        ink: { DEFAULT: '#2A2A2A', soft: '#5A5A5A' },
        sage: '#1D9E75',
        violet: '#7F77DD',
        coral: '#E68D6B',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Roboto', 'ui-serif', 'serif'],
        sans: ['Inter', 'Roboto', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'Roboto', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
