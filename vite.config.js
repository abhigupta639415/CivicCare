import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Shown in the footer as the date of the last update
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString()) },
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
