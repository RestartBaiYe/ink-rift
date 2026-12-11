import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Pure static frontend build: relative base works on GitHub Pages, Netlify, Vercel, or any subpath.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2019',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
})
