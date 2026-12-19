import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  optimizeDeps: {
    include: ["leaflet", "leaflet.markercluster", "leaflet.heat"],
  },
  css: {
    postcss: {
      plugins: [],
    },
  },
})
