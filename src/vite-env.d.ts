/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Prefixo das chamadas à API. Padrão: `/api` (servido pelo proxy do Vite). */
  readonly VITE_API_URL?: string
  /** Endereço do back Spring usado pelo proxy em dev. Padrão: `http://localhost:8080`. */
  readonly VITE_BACKEND_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
