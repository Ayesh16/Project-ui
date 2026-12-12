import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API = process.env.API_PROXY_TARGET ?? 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // The browser talks only to http://localhost:5173; Vite forwards /api calls
    // to the API server. To the browser everything is ONE origin, so the login
    // cookie is first-party and no CORS preflight requests are needed.
    // In production a reverse proxy (e.g. Nginx) or the same domain does this job.
    proxy: {
      '/api': API,
      '/uploads': API,
    },
  },
  test: {
    environment: 'node',
  },
});
