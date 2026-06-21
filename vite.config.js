import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// For GitHub Pages **project** sites the app is served from
//   https://<user>.github.io/<repo>/
// so the production `base` must match the repo name. The deploy workflow sets
// VITE_BASE=/<repo>/ automatically.
//
// Base is keyed off `mode` so that:
//   • `npm run dev`     (development) serves cleanly from  '/'
//   • `npm run build`   (production)  builds for           '/cozy-stays/'
//   • `npm run preview` (production)  serves from the same '/cozy-stays/'
// This keeps `preview` matching the real production paths.
// For a custom domain or a <user>.github.io root repo, set base to '/'.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? process.env.VITE_BASE || '/cozy-stays/' : '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          dates: ['date-fns'],
        },
      },
    },
  },
}))
