import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Source lives in web/. `npm run build` writes index.html + build/ into the
// repository root, which GitHub Pages already serves. Other root files
// (fly.html, assets/, vendor/ ...) are left untouched.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: '..',
    emptyOutDir: false,
    assetsDir: 'build',
    rollupOptions: {
      // keep three.js and React in their own long-cached chunks, downloaded in parallel with the app code
      output: {
        manualChunks: (id) =>
          id.includes('/node_modules/three/') ? 'three' : /\/node_modules\/(react|react-dom|scheduler)\//.test(id) ? 'react' : undefined,
      },
    },
  },
})
