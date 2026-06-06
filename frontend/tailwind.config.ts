/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          gold:    '#D4A843',
          'gold-light': '#F0C874',
          'gold-dark':  '#A07830',
          crimson: '#8B1A1A',
          'crimson-light': '#C0392B',
          black:   '#080808',
          'glass-dark': 'rgba(12,12,14,0.82)',
          'glass-mid':  'rgba(18,18,22,0.65)',
          'glass-light':'rgba(255,255,255,0.06)',
        },
      },
      fontFamily: {
        display: ['var(--font-cinzel)', 'Georgia', 'serif'],
        body:    ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-fira-code)', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
      },
      backgroundImage: {
        'polished-black':
          'radial-gradient(ellipse at 20% 50%, rgba(139,26,26,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(212,168,67,0.06) 0%, transparent 50%), linear-gradient(180deg, #0a0a0c 0%, #080808 100%)',
        'glass-gradient':
          'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
        'gold-shimmer':
          'linear-gradient(90deg, transparent 0%, rgba(212,168,67,0.4) 50%, transparent 100%)',
        'card-glow':
          'radial-gradient(ellipse at top, rgba(212,168,67,0.12) 0%, transparent 70%)',
      },
      boxShadow: {
        glass:    '0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)',
        'glass-hover': '0 16px 48px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.12)',
        gold:     '0 0 20px rgba(212,168,67,0.3)',
        'gold-lg':'0 0 40px rgba(212,168,67,0.4)',
        crimson:  '0 0 20px rgba(139,26,26,0.4)',
      },
      backdropBlur: { glass: '20px', 'glass-sm': '10px' },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      animation: {
        'shimmer':        'shimmer 2.5s linear infinite',
        'float':          'float 6s ease-in-out infinite',
        'pulse-gold':     'pulseGold 2s ease-in-out infinite',
        'slide-up':       'slideUp 0.5s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'fade-in':        'fadeIn 0.4s ease-out',
        'scale-in':       'scaleIn 0.2s ease-out',
        'marquee':        'marquee 30s linear infinite',
      },
      keyframes: {
        shimmer:       { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        float:         { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        pulseGold:     { '0%,100%': { boxShadow: '0 0 10px rgba(212,168,67,0.2)' }, '50%': { boxShadow: '0 0 30px rgba(212,168,67,0.5)' } },
        slideUp:       { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideInRight:  { from: { opacity: 0, transform: 'translateX(20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        fadeIn:        { from: { opacity: 0 }, to: { opacity: 1 } },
        scaleIn:       { from: { opacity: 0, transform: 'scale(0.95)' }, to: { opacity: 1, transform: 'scale(1)' } },
        marquee:       { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '112': '28rem',
        '128': '32rem',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
  ],
};
