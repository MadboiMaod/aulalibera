import type { IncomingMessage, ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { handleReports } from './server/reports.js'
import { MemoryStore } from './server/store.js'

/** Serves /api/reports during development with an in-memory store, so no Redis is needed. */
function devApi(): Plugin {
  const store = new MemoryStore()
  return {
    name: 'aulalibera-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/reports', async (req: IncomingMessage, res: ServerResponse) => {
        const chunks: Buffer[] = []
        for await (const chunk of req) chunks.push(chunk as Buffer)
        const request = new Request(`http://localhost${(req as IncomingMessage & { originalUrl?: string }).originalUrl ?? req.url}`, {
          method: req.method,
          headers: { 'x-forwarded-for': req.socket.remoteAddress ?? 'local' },
          body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
        })
        try {
          const response = await handleReports(request, { store, salt: 'dev' })
          res.statusCode = response.status
          response.headers.forEach((value: string, key: string) => res.setHeader(key, value))
          res.end(await response.text())
        } catch (e) {
          server.config.logger.error(`[api] ${(e as Error).stack ?? e}`)
          res.statusCode = 500
          res.end(JSON.stringify({ error: 'internal' }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    devApi(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'AulaLibera',
        short_name: 'AulaLibera',
        description: 'Quanta gente c’è nelle aule studio di Bologna',
        lang: 'it',
        theme_color: '#1d3557',
        background_color: '#1d3557',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // the API must always come from the network, never from the app shell cache
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            // map tiles: keep the last ones seen so the map works offline
            urlPattern: /^https:\/\/tile\.openstreetmap\.org\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'osm-tiles',
              expiration: { maxEntries: 300, maxAgeSeconds: 7 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
