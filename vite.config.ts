import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative base so the build works on GitHub Pages (/emoji-search/) and locally.
  // The app uses HashRouter, so no server-side routing is needed.
  base: './',
  build: {
    // Keep the previous behaviour of publishing from /docs
    outDir: 'docs',
    emptyOutDir: true,
  },
  server: {
    port: 3000,
  },
});
