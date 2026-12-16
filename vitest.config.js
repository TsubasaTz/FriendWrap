import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Run UI tests in a browser-like DOM and load shared matchers.
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
});
