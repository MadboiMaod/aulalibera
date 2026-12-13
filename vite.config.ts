import type { IncomingMessage, ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { defineConfig, type Logger, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { handleReports } from './server/reports.js'
import { MemoryStore } from './server/store.js'

/**
 * Serves /api/reports from `vite` and `vite preview` with an in-memory store, so the app works
 * locally without Redis. On Vercel the same handler runs as a Function (api/reports.ts).
 */
function localApi(): Plugin {
  const store = new MemoryStore()

  const middleware = (logger: Logger) => async (req: IncomingMessage, res: ServerResponse) => {
    const chunks: Buffer[] = []
    for await (const chunk of req) chunks.push(chunk as Buffer)
    const url = (req as IncomingMessage & { originalUrl?: string }).originalUrl ?? req.url
    const request = new Request(`http://localhost${url}`, {
      method: req.method,
      headers: {
        'content-length': String(Buffer.concat(chunks).length),
        'x-forwarded-for': req.socket.remoteAddress ?? 'local',
      },
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
    })
    try {
      const response = await handleReports(request, { store, salt: 'local' })
      res.statusCode = response.status
      response.headers.forEach((value: string, key: string) => res.setHeader(key, value))
      res.end(await response.text())
    } catch (e) {
      logger.error(`[api] ${(e as Error).stack ?? e}`)
      res.statusCode = 500
      res.end(JSON.stringify({ error: 'internal' }))
    }
  }

  return {
    name: 'aulalibera-local-api',
    configureServer(server) {
      server.middlewares.use('/api/reports', middleware(server.config.logger))
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/reports', middleware(server.config.logger))
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    localApi(),
    VitePWA({
      registerType: 'autoUpdate',
      // register the service worker without blocking the first render
      injectRegister: 'script-defer',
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
