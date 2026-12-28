import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true, // the backend accepts requests only from this address
    // Sends /api requests to the backend, as Nginx will do on AWS.
    // The browser sees one address, so the login cookie works without CORS.
    proxy: {
      '/api': process.env.API_URL ?? 'http://127.0.0.1:5000',
    },
  },
});
