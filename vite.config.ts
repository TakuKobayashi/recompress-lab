import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    tanstackStart({
      srcDirectory: 'src/frontend',
      prerender: { enabled: true, crawlLinks: false, failOnError: true },
    }),
    react(),
  ],
  server: {
    proxy: {
      '/api/': 'http://127.0.0.1:8787',
    },
  },
});
