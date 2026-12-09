import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  build: { chunkSizeWarningLimit: 900 },
  // Pre-bundle every runtime dependency at startup. Pages are lazy-loaded, so
  // without this Vite may discover a dependency only when a page is first
  // opened, re-optimise, and invalidate the chunk the browser is loading.
  optimizeDeps: {
    include: [
      'react', 'react-dom', 'react-dom/client', 'react-router-dom', 'axios', 'lucide-react', 'sonner',
      'recharts', 'clsx', 'tailwind-merge', 'class-variance-authority',
      '@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-slot',
    ],
  },
  server: {
    port: 5173,
    watch: { ignored: ['**/server/**'] },
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, ''),
      },
    },
  },
})
