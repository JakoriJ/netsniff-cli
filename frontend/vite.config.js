import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")

  const apiTarget =
    env.NETSNIFF_API_TARGET ||
    "http://127.0.0.1:8000"

  return {
    plugins: [react()],

    server: {
      host: "0.0.0.0",
      port: 5173,

      proxy: {
        "/events": {
          target: apiTarget,
          changeOrigin: true
        },

        "/health": {
          target: apiTarget,
          changeOrigin: true
        },

        "/devices": {
          target: apiTarget,
          changeOrigin: true
        },

        "/traffic": {
          target: apiTarget,
          changeOrigin: true
        },

        "/rules": {
          target: apiTarget,
          changeOrigin: true
        },

        "/admin": {
          target: apiTarget,
          changeOrigin: true
        },

        "/responses": {
          target: apiTarget,
          changeOrigin: true
        },

        "/firewall": {
          target: apiTarget,
          changeOrigin: true
        },

        "/docs": {
          target: apiTarget,
          changeOrigin: true
        },

        "/openapi.json": {
          target: apiTarget,
          changeOrigin: true
        }
      }
    }
  }
})