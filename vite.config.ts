import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({
  // GitHub Pages serves this project from /pathlab/ rather than the domain root.
  base: '/pathlab/',
  plugins: [react()],
  test: { environment: 'node', include: ['src/tests/**/*.test.ts'] },
});
