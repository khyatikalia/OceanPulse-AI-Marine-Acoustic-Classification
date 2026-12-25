/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },

      // ── Premium Blue-first Ocean Identity ──────────────────────────────────
      colors: {
        // Main brand colors - crisp, ocean-inspired
        primary: {
          50:  '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB', // Core Primary Blue
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A', // Deep Navy
        },
        // Bright cyan for highlights and energetic touches
        accent: {
          50:  '#F0F9FF',
          100: '#E0F2FE',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#38BDF8',
          500: '#0EA5E9', // Core Accent Cyan
          600: '#0284C7',
          700: '#0369A1',
        },
        // Crisp cool neutrals
        slate: {
          25:  '#FAFCFF', // App background
          50:  '#F8FAFC', // Very subtle secondary surface
          100: '#F1F5F9', // Standard secondary surface
          200: '#E2E8F0', // Borders
          300: '#CBD5E1', // Heavy borders / disabled
          400: '#94A3B8', // Placeholder
          500: '#64748B', // Muted text
          600: '#475569', // Secondary text
          700: '#334155', // Body text
          800: '#1E293B', // Headings
          900: '#0F172A', // Max contrast
        },
        // Semantic status colors
        emerald: {
          50:  '#ECFDF5',
          100: '#D1FAE5',
          500: '#10B981',
          600: '#059669',
        },
        amber: {
          50:  '#FFFBEB',
          100: '#FEF3C7',
          500: '#F59E0B',
          600: '#D97706',
        },
        rose: {
          50:  '#FFF1F2',
          100: '#FFE4E6',
          500: '#F43F5E',
          600: '#E11D48',
        },
        
        // Logical Surface Mapping
        surface: {
          base:   '#F4F8FC', // Deep cool app background requested by user
          wash:   '#EEF5FF', // Secondary layer
          panel:  '#FFFFFF', // Primary card surface
          raised: '#FFFFFF', 
          border: '#E2E8F0', 
          divider:'#F1F5F9', 
          hover:  '#F8FAFC', 
          active: '#F1F5F9', 
        },
        
        // Logical text mapping
        ink: {
          900: '#0F172A',
          800: '#1E293B',
          700: '#334155',
          600: '#475569',
          500: '#64748B',
          400: '#94A3B8',
          300: '#CBD5E1',
          200: '#E2E8F0',
        },
        status: {
          success: '#059669',
          warning: '#D97706',
          danger:  '#E11D48',
          info:    '#2563EB',
        },
        // Legacy compat
        ocean: {
          50: '#F0F9FF', 100: '#E0F2FE', 200: '#BAE6FD', 300: '#7DD3FC',
          400: '#38BDF8', 500: '#0EA5E9', 600: '#0284C7', 700: '#0369A1',
        },
        brand: {
          50: '#EFF6FF', 100: '#DBEAFE', 200: '#BFDBFE', 300: '#93C5FD',
          400: '#60A5FA', 500: '#3B82F6', 600: '#2563EB', 700: '#1D4ED8',
        },
        sonar: {
          50: '#F0F9FF', 100: '#E0F2FE', 300: '#7DD3FC', 500: '#0EA5E9', 700: '#0369A1',
        },
        op: {
          bg: '#F4F8FC', card: '#FFFFFF', text: '#0F172A', muted: '#64748B', border: '#E2E8F0',
        },
        dark: {
          bg: '#0F172A', card: '#1E293B', border: 'rgba(255,255,255,0.08)', text: '#F8FAFC', muted: '#94A3B8',
        }
      },

      // ── Elevation / Shadow System ──────────────────────────────────────────
      boxShadow: {
        // Large soft shadows for premium feel
        'ws-1':  '0 1px 2px rgba(15,23,42,0.03)',
        'ws-2':  '0 4px 12px -2px rgba(15,23,42,0.05), 0 2px 4px rgba(15,23,42,0.03)',
        'ws-3':  '0 12px 32px -8px rgba(15,23,42,0.08), 0 4px 8px rgba(15,23,42,0.04)',
        'ws-4':  '0 24px 64px -12px rgba(15,23,42,0.12), 0 8px 16px rgba(15,23,42,0.04)',
        // Glows
        'ws-focus': '0 0 0 3px rgba(37,99,235,0.2)',
        'glow-primary': '0 4px 20px -2px rgba(37,99,235,0.25)',
        'glow-accent': '0 4px 20px -2px rgba(14,165,233,0.3)',
        'ws-inset': 'inset 0 1px 2px rgba(15,23,42,0.04)',
      },

      // ── Border Radius ──────────────────────────────────────────────────────
      borderRadius: {
        '2xs': '4px',
        'xs':  '6px',
        'sm':  '8px',
        'md':  '12px',
        'lg':  '16px',
        'xl':  '20px',
        '2xl': '24px',
        '3xl': '32px',
        panel: '16px',
        inner: '12px',
      },

      // ── Keyframes ─────────────────────────────────────────────────────────
      keyframes: {
        fadeIn:      { from: { opacity: '0' }, to: { opacity: '1' } },
        fadeInUp:    { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        fadeInDown:  { from: { opacity: '0', transform: 'translateY(-8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideUp:     { from: { opacity: '0', transform: 'translateY(24px) scale(0.98)' }, to: { opacity: '1', transform: 'translateY(0) scale(1)' } },
        slideInRight:{ from: { opacity: '0', transform: 'translateX(100%)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        slideOutRight:{ from: { opacity: '1', transform: 'translateX(0)' }, to: { opacity: '0', transform: 'translateX(100%)' } },
        slideInLeft: { from: { opacity: '0', transform: 'translateX(-16px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        scaleIn:     { from: { opacity: '0', transform: 'scale(0.96)' }, to: { opacity: '1', transform: 'scale(1)' } },
        shimmer:     { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        sonarPing:   { '0%': { transform: 'scale(0.8)', opacity: '0.6' }, '100%': { transform: 'scale(2)', opacity: '0' } },
        drawLine:    { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
      },
      animation: {
        'fade-in':      'fadeIn 0.4s ease-out both',
        'fade-in-up':   'fadeInUp 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in-down': 'fadeInDown 0.4s ease-out both',
        'slide-up':     'slideUp 0.6s cubic-bezier(0.16,1,0.3,1) both',
        'slide-in-right':'slideInRight 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'slide-out-right':'slideOutRight 0.4s cubic-bezier(0.16,1,0.3,1) forwards',
        'slide-in-left': 'slideInLeft 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'scale-in':     'scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
        'shimmer':      'shimmer 2s ease-in-out infinite',
        'sonar-ping':   'sonarPing 2s cubic-bezier(0,0,0.2,1) infinite',
        'draw-line':    'drawLine 0.6s ease-out forwards',
      },
    },
  },
  plugins: [],
}
