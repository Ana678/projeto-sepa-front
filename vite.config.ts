import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Back Spring em dev; o proxy evita CORS (o navegador só fala com o Vite)
  const backend = env.VITE_BACKEND_URL ?? 'http://localhost:8080'

  return {
    // o plugin do router precisa vir antes do react(): ele gera src/routeTree.gen.ts
    plugins: [tanstackRouter({ target: 'react', autoCodeSplitting: true }), react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      proxy: {
        '/api': { target: backend, changeOrigin: true },
      },
    },
  }
})
