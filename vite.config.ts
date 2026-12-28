import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // .tools にはプロジェクト専用のNode.js本体が入っている
  server: { host: '127.0.0.1', watch: { ignored: ['**/.tools/**'] } },
  // 30階層の航海を最後まで進めるテストが多いので、既定の5秒より長くする
  test: { include: ['src/**/*.test.ts'], testTimeout: 30_000 },
})
