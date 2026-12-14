import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// www.wpc.ncep.noaa.gov (basemap vector tiles, boundary/road overlay tiles,
// the MPD data) sends no CORS headers, so browser fetches are blocked
// cross-origin — fine in production (the site deploys under wpc.ncep.noaa.gov,
// same-origin), never on localhost. Proxying through the dev/preview server
// makes the requests same-origin in dev too; src/constants/externalOrigins.js
// is what points the app at these paths, and only on localhost. (Same setup as
// wpc-urrd / wpc-wssi.)
const localProxy = {
  '/proxy/wpc': {
    target: 'https://www.wpc.ncep.noaa.gov',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/proxy\/wpc/, ''),
  },
  '/proxy/maptiler': {
    target: 'https://api.maptiler.com',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/proxy\/maptiler/, ''),
  },
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  server: { proxy: localProxy },
  preview: { proxy: localProxy },
  // Vite 8 uses Rolldown for dep optimization + build. Its CJS default interop
  // returns the whole module.exports object for legacy CJS packages that lack an
  // `exports` map (e.g. react-datepicker@4, copy-to-clipboard), which breaks
  // `import X from 'pkg'`. This flag restores the pre-Vite-8 (esbuild-style)
  // interop those packages were authored against. See the Vite 8 migration guide.
  legacy: {
    inconsistentCjsInterop: true,
  },
})
