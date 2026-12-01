// Leonida — guia não oficial de GTA VI. SPA estática (progresso no aparelho) + PWA offline.
const SITE_URL = (process.env.NUXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/$/, '')
const OG_TITLE = 'Leonida · Guia de GTA VI'
const OG_DESC = 'Missões, mapa interativo de Leonida, troféus, checklist de 100%, segredos e códigos de GTA VI. Funciona offline.'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  ssr: false,
  devtools: { enabled: false },
  css: ['leaflet/dist/leaflet.css', '~/assets/css/app.css'],
  modules: ['@vite-pwa/nuxt'],
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: OG_TITLE,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: OG_DESC },
        { name: 'color-scheme', content: 'dark light' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'apple-mobile-web-app-title', content: 'Leonida' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Leonida' },
        { property: 'og:locale', content: 'pt_BR' },
        { property: 'og:title', content: OG_TITLE },
        { property: 'og:description', content: OG_DESC },
        { property: 'og:image', content: `${SITE_URL}/og.jpg` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        ...(SITE_URL ? [{ property: 'og:url', content: SITE_URL }] : []),
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: `${SITE_URL}/og.jpg` }
      ],
      link: [
        { rel: 'icon', href: '/icons/icon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap' }
      ],
      script: [
        {
          // aplica o tema salvo antes do primeiro paint (padrão: escuro)
          innerHTML: "try{var t=(JSON.parse(localStorage.getItem('leonida:v1')||'{}').prefs||{}).theme||'auto';var d=t==='dark'||(t==='auto'&&!matchMedia('(prefers-color-scheme: light)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){document.documentElement.dataset.theme='dark'}"
        }
      ]
    }
  },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Leonida · Guia de GTA VI',
      short_name: 'Leonida',
      description: OG_DESC,
      lang: 'pt-BR',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      background_color: '#140d2b',
      theme_color: '#140d2b',
      categories: ['games', 'entertainment', 'utilities'],
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ],
      shortcuts: [
        { name: 'Mapa de Leonida', short_name: 'Mapa', url: '/mapa' },
        { name: 'Missões', short_name: 'Guia', url: '/guia' },
        { name: 'Troféus', short_name: 'Troféus', url: '/trofeus' }
      ]
    },
    workbox: {
      navigateFallback: '/',
      // blocos do mapa ficam fora do precache e entram no cache conforme você navega
      globPatterns: ['**/*.{js,css,html,svg,png,ico,json}', 'tiles/leonida/overview.webp', 'personagens/*.webp'],
      globIgnores: ['tiles/jogo/**', 'tiles/atlas/**', 'veiculos/*.webp'],
      maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      runtimeCaching: [
        {
          urlPattern: ({ url }: { url: URL }) => url.pathname.startsWith('/tiles/') || url.pathname.startsWith('/veiculos/'),
          handler: 'CacheFirst',
          options: { cacheName: 'leonida-tiles', expiration: { maxEntries: 4000, maxAgeSeconds: 60 * 60 * 24 * 180 } }
        },
        {
          urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'google-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } }
        }
      ]
    },
    client: { installPrompt: true },
    devOptions: { enabled: false }
  },
  nitro: { prerender: { routes: ['/'] } }
})
