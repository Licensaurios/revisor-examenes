import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: { main: 'index.html', parcial2: 'parcial2.html' }
    }
  }
})
