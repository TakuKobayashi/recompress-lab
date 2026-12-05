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
    host: '127.0.0.1',
    port: 8787,
    strictPort: true,
    proxy: {
      '/api/analyze': 'http://127.0.0.1:8080',
      '/api/': 'http://127.0.0.1:8788',
    },
  },
});
