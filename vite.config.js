
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/671/',
  server: {
    host: '0.0.0.0'
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
