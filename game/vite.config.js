import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_PROXY_TARGET || 'http://localhost:3000'
  return {
    plugins: [vue()],
    server: {
      proxy: {
        // 前端使用相对地址 /api/*，开发时由 Vite 代理到后端
        '/api': {
          target,
          changeOrigin: true,
          secure: false
        }
      }
    }
  }
})
