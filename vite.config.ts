import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? (process.env.BASE_PATH ?? '/torre-dos-ecos/') : '/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
  },
}));
