export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--color-canvas)',
        line: 'var(--color-border)',
        surface: {
          panel: 'var(--color-panel)',
          muted: 'var(--color-panel-muted)'
        },
        ink: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: 'var(--color-text-muted)'
        },
        brand: {
          DEFAULT: 'var(--color-brand)',
          hover: 'var(--color-brand-hover)',
          subtle: 'var(--color-brand-subtle)',
          contrast: 'var(--color-brand-contrast)'
        },
        semantic: {
          success: 'var(--color-success)',
          'success-subtle': 'var(--color-success-subtle)',
          warning: 'var(--color-warning)',
          'warning-subtle': 'var(--color-warning-subtle)',
          danger: 'var(--color-danger)',
          'danger-subtle': 'var(--color-danger-subtle)',
          info: 'var(--color-info)',
          'info-subtle': 'var(--color-info-subtle)'
        },
        navy: {
          50: 'var(--color-brand-subtle)',
          100: 'var(--color-brand-subtle)',
          200: 'var(--color-brand-subtle)',
          300: 'var(--color-text-muted)',
          400: 'var(--color-text-secondary)',
          500: 'var(--color-brand)',
          600: 'var(--color-brand)',
          700: 'var(--color-brand-hover)',
          800: 'var(--color-brand-hover)',
          900: 'var(--color-brand)'
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'monospace']
      },
      fontSize: {
        xs: '12px',
        '13': '13px',
        sm: '14px',
        base: '16px',
        lg: '20px',
        xl: '24px',
        '2xl': '32px',
        '3xl': '32px'
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '600'
      },
      borderRadius: {
        DEFAULT: '6px',
        sm: '6px',
        md: '8px',
        lg: '12px'
      },
      transitionDuration: {
        DEFAULT: '150ms'
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0, 0, 0.2, 1)'
      }
    }
  },
  plugins: []
}
