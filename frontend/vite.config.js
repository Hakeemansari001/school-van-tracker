import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Exposes Vite dev server to local network (Wi-Fi) for mobile devices
    port: 5173,
  },
})
