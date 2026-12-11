import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { DEFAULT_LOCALE, LOCALES } from './shared/config/locales'

const serverDir = fileURLToPath(new URL('./server', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-08-21',
  devtools: { enabled: true },
  devServer: {
    port: 4827,
  },
  modules: ['@nuxtjs/i18n'],
  hooks: {
    'pages:extend'(pages) {
      // Strip Component Playground from production routing/bundles.
      if (process.env.NODE_ENV !== 'production') return
      for (let index = pages.length - 1; index >= 0; index -= 1) {
        const path = pages[index]?.path ?? pages[index]?.file ?? ''
        if (String(path).includes('/_dev') || String(path).includes('_dev/')) {
          pages.splice(index, 1)
        }
      }
    },
  },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  app: {
    head: {
      meta: [
        {
          name: 'description',
          content: 'دعوت‌نامه‌های آنلاین شکیل برای عروسی، تولد و مهمانی.',
        },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      script: [
        {
          src: '/theme-init.js',
          tagPriority: 'critical',
        },
      ],
    },
  },
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    strategy: 'prefix_except_default',
    lazy: true,
    langDir: 'locales',
    locales: [...LOCALES],
    detectBrowserLanguage: false,
    vueI18n: './i18n.config.ts',
  },
  runtimeConfig: {
    databaseUrl: '',
    sessionSecret: '',
    public: {
      appName: 'Usly',
    },
  },
  routeRules: {
    '/': { prerender: true },
    '/en': { prerender: true },
    '/login': { ssr: true },
    '/register': { ssr: true },
    '/app': { redirect: '/panel' },
    '/app/**': { redirect: '/panel/**' },
    '/en/app': { redirect: '/en/panel' },
    '/en/app/**': { redirect: '/en/panel/**' },
    '/panel': { ssr: false },
    '/panel/**': { ssr: false },
    '/admin/**': { ssr: false },
    // Unlisted invitations: never SWR-cache Active→Closed transitions as stale public HTML.
    '/i/**': {
      ssr: true,
      headers: {
        'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    },
    '/en/i/**': {
      ssr: true,
      headers: {
        'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    },
    '/api/v1/invitations/public/**': {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
        Pragma: 'no-cache',
        Vary: 'Cookie',
      },
    },
  },
  alias: {
    '#server': serverDir,
  },
})
