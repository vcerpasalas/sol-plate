import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' makes the site work under any GitHub Pages path. The build goes to docs/, which Pages can serve.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'docs' },
  server: { host: true, port: 5173 },
})
