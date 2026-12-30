import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative links, so a build also works from a subfolder
  base: './',
  resolve: {
    // Use the engine's source, so changes to a game show up without a rebuild
    alias: { engine: fileURLToPath(new URL('../engine/src/index.ts', import.meta.url)) }
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  }
})
