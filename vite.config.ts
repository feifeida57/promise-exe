import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

// base './' keeps asset paths relative, so the same build works on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [preact()],
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
