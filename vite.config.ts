import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ isPreview }) => ({
  // Preview serves the prerendered pages as the host does, without falling back to the home page.
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react()],
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
}));
