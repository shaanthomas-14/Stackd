import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handleStorage } from './server/storage-api.js';

// Serves the shared storage API from the dev server too, so `npm run dev` works end to end.
const storageApi = {
  name: 'stackd-storage-api',
  configureServer(server) {
    server.middlewares.use((req, res, next) => { if (!handleStorage(req, res)) next(); });
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), storageApi],
});
