import type { Config } from 'tailwindcss';

const token = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: token('background'),
        foreground: token('foreground'),
        muted: token('muted'),
        line: token('line'),
        control: token('control'),
        raised: token('raised'),
        selected: token('selected'),
        primary: { DEFAULT: token('primary'), foreground: token('primary-foreground') },
        danger: token('danger'),
        removed: { DEFAULT: token('removed'), foreground: token('removed-foreground') },
      },
      fontFamily: {
        sans: ['Geist Variable', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono Variable', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config;
