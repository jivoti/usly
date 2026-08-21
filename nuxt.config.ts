import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

const serverDir = fileURLToPath(new URL('./server', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-08-21',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  app: {
    head: {
      htmlAttrs: {
        lang: 'fa',
        dir: 'rtl',
      },
      title: 'Usly',
      meta: [
        {
          name: 'description',
          content: 'دعوت‌نامه‌های آنلاین شکیل برای عروسی، تولد و مهمانی.',
        },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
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
    '/login': { ssr: true },
    '/register': { ssr: true },
    '/app/**': { ssr: false },
    '/admin/**': { ssr: false },
    '/i/**': { swr: 60 },
  },
  alias: {
    '#server': serverDir,
  },
})
