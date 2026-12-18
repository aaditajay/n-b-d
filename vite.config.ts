import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { backstagePlugin } from './vite-plugin-backstage';

export default defineConfig({
  plugins: [react(), backstagePlugin()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
  },
});
