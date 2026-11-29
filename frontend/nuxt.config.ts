// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/i18n', '@nuxtjs/color-mode', 'vuetify-nuxt-module'],
  colorMode: {
    classSuffix: '',
    preference: 'light',
    fallback: 'light'
  },
  vuetify: {
    vuetifyOptions: {
      locale: {
        rtl: {
          ar: true
        }
      }
    }
  },

  i18n: {
    locales: [
      { code: 'ar', name: 'العربية', dir: 'rtl', file: 'ar.json' },
      { code: 'en', name: 'English', dir: 'ltr', file: 'en.json' }
    ],
    defaultLocale: 'ar',
    lazy: true,
    langDir: 'locales/',
    strategy: 'no_prefix',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'erp_i18n_locale',
      alwaysRedirect: true,
      fallbackLocale: 'ar',
    }
  },
  app: {
    head: {
      titleTemplate: '%s - Alaqra ERP',
      title: 'Home'
    },
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'layout', mode: 'out-in' }
  }
})
