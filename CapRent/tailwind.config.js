/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          pink:      '#dd0985',
          purple:    '#7c277d',
          blue:      '#4a94d0',
          deepblue:  '#3953a3',
          dark:      '#000000',
          darkbg:    '#060412',
          card:      '#0d0820',
        },
      },
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        body:    ['Inter', 'sans-serif'],
      },
      animation: {
        'float':        'float 6s ease-in-out infinite',
        'glow-pulse':   'glowPulse 3s ease-in-out infinite',
        'spin-slow':    'spin 20s linear infinite',
        'counter-up':   'counterUp 0.5s ease-out forwards',
        'slide-up':     'slideUp 0.6s ease-out forwards',
        'fade-in':      'fadeIn 0.8s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-20px)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%':      { opacity: '1',   transform: 'scale(1.05)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(40px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
      },
      backgroundImage: {
        'hero-gradient':   'radial-gradient(ellipse 80% 80% at 50% -20%, #3953a3 0%, transparent 50%), radial-gradient(ellipse 60% 60% at 80% 50%, #7c277d22 0%, transparent 60%), radial-gradient(ellipse 60% 60% at 20% 60%, #dd098522 0%, transparent 60%)',
        'card-gradient':   'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
        'brand-gradient':  'linear-gradient(135deg, #dd0985 0%, #7c277d 50%, #3953a3 100%)',
        'brand-gradient2': 'linear-gradient(135deg, #3953a3 0%, #7c277d 50%, #dd0985 100%)',
      },
      boxShadow: {
        'glow-pink':   '0 0 40px rgba(221,9,133,0.3)',
        'glow-purple': '0 0 40px rgba(124,39,125,0.3)',
        'glow-blue':   '0 0 40px rgba(74,148,208,0.3)',
        'glass':       '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
      },
    },
  },
  plugins: [],
}
