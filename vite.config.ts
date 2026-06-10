import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // DEPLOY_BASE se usa para publicar bajo un subpath (ej: GitHub Pages)
  base: process.env.DEPLOY_BASE ?? '/',
  plugins: [react(), tailwindcss()],
})
