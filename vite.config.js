import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'

/** What a hospital's own address (star.localhost:5173) asks goes on to the backend, which must see that address: hence no `changeOrigin`. */
function passOnApi(mode) {
  const { VITE_API_URL } = loadEnv(mode, process.cwd())
  const target = /^https?:/.test(VITE_API_URL) ? new URL(VITE_API_URL).origin : 'http://localhost:5000'
  return { '/api': { target, changeOrigin: false } }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: { proxy: passOnApi(mode) },
  build: {
    rolldownOptions: {
      output: {
        // What every page needs and a new version rarely changes: browsers keep this file.
        codeSplitting: { groups: [{ name: 'base', test: /node_modules[\\/](react|react-dom|react-router|scheduler|axios|@tanstack|@emotion|stylis)[\\/]/ }] },
      },
    },
  },
}))
