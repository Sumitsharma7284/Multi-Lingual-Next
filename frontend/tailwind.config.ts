import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          50: '#f0f5ff',
          100: '#e0ebff',
          200: '#c7dbfe',
          300: '#a0c2fd',
          400: '#709ffb',
          500: '#4778f6',
          600: '#2f57eb',
          700: '#2240d4',
          800: '#1e35ac',
          900: '#1e3a8a', // Deep Government Navy Blue
          950: '#172554',
        },
        seal: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          500: '#14b8a6',
          700: '#0f766e', // Official Teal Accent
          800: '#115e59',
        }
      },
    },
  },
  plugins: [],
};
export default config;
