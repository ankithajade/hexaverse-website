import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // The only chunk over the default 500 kB is the lazy-loaded admin console
    // (spreadsheet export + charts), which public visitors never download.
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'motion': ['motion'],
          'supabase': ['@supabase/supabase-js'],
        },
      },
    },
  },
});

