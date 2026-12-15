import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** Answers /api/youtube during development with the function that Vercel runs in production. */
const youtubeApi = (): Plugin => ({
  name: 'youtube-api',
  configureServer(server) {
    Object.assign(process.env, loadEnv(server.config.mode, server.config.root, 'YOUTUBE_'))
    server.middlewares.use('/api/youtube', (req, res, next) => {
      void (async () => {
        const { GET } = (await server.ssrLoadModule('/api/youtube.ts')) as { GET: (request: Request) => Promise<Response> }
        const answer = await GET(new Request(new URL(req.originalUrl ?? '/', 'http://localhost')))
        res.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text())
      })().catch(next)
    })
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), youtubeApi()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'jsdom', include: ['test/**/*.test.ts'] },
})
