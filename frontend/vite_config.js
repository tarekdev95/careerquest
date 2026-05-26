import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // ✅ FIX: Ajouter le proxy vers Flask API
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:9000',
        changeOrigin: true,
        rewrite: (path) => path, // Garder le chemin inchangé
      },
    },
    host: 'localhost',
    port: 5173,
  },
  
  // Configuration pour la production
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
