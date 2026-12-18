import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  build: isSsrBuild
    ? {}
    : { rollupOptions: { output: { manualChunks: { geography: ['d3-geo', './src/components/earth.json'] } } } },
  server: { port: 5174 },
}))
