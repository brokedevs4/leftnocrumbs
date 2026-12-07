/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#C2410C',
        'primary-hover': '#832600',
        'primary-bright': '#F97316',
        'primary-soft': '#FFEDE8',
        'warm-cream': '#FFF7ED',
        charcoal: '#262626',
        'charcoal-muted': '#ADABAA',
        outline: '#E4E2E1',
        'outline-warm': '#E9E1D8',
        success: '#16A34A',
        'success-soft': '#C5FFC8',
        error: '#DC2626',
        'error-soft': '#FFEDEA',
        warning: '#D97706',
        'sunny-yellow': '#FACC15',
      },
      borderRadius: { sm: '8px', md: '12px', lg: '16px', xl: '24px' },
      fontFamily: { body: ['DM Sans', 'sans-serif'], headline: ['Manrope', 'sans-serif'] },
      maxWidth: { app: '1280px' },
    },
  },
  plugins: [],
}
