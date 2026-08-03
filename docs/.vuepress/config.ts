import { defineUserConfig } from 'vuepress'
import { defaultTheme } from '@vuepress/theme-default'
import { registerComponentsPlugin } from '@vuepress/plugin-register-components'
import { getDirname, path } from '@vuepress/utils'
import { viteBundler } from '@vuepress/bundler-vite'

import { description } from '../../package.json'
import { generateContentIndex } from '../../scripts/generate-content-index.mjs'

const __dirname = getDirname(import.meta.url)
const siteUrl = 'https://lame.eco.br'

const contentIndexPlugin = {
  name: 'content-index',
  onInitialized: generateContentIndex,
  onPageUpdated: generateContentIndex,
}

export default defineUserConfig({
  lang: 'pt-BR',
  title: 'LAME',
  description: description,

  // Prefetch apenas dos componentes das páginas principais. Evita dezenas de
  // requisições concorrentes para páginas de detalhe que talvez nem sejam abertas.
  shouldPrefetch: (file, type) =>
    type === 'script' &&
    /(?:README|Home|About|Pesquisas|PostsList|Publications|Researchers)-/.test(file),

  head: [
    ['link', { rel: 'icon', href: '/imgs/header/icon_lame.svg', type: 'image/svg+xml' }],
    ['meta', { name: 'theme-color', content: '#ffffff' }],
    ['meta', { name: 'robots', content: 'index, follow, max-image-preview:large' }],
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${siteUrl}/#website`,
            name: 'LAME',
            alternateName: 'Laboratório do Manuscrito Escolar',
            url: siteUrl,
          },
          {
            '@type': 'ResearchOrganization',
            '@id': `${siteUrl}/#organization`,
            name: 'Laboratório do Manuscrito Escolar',
            alternateName: 'LAME',
            url: siteUrl,
            logo: `${siteUrl}/imgs/header/full_logo.png`,
            description,
            parentOrganization: {
              '@type': 'CollegeOrUniversity',
              name: 'Universidade Federal de Alagoas',
            },
          },
        ],
      }),
    ],
    // ─ Preconnect: Google Fonts (evita DNS + TLS em cascata) ─
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'prefetch', as: 'image', href: '/imgs/about/background.webp' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
      },
    ],
    // ─ Netlify Identity: defer para não bloquear render ─
    [
      'script',
      {
        src: 'https://identity.netlify.com/v1/netlify-identity-widget.js',
        defer: true,
      },
    ],
  ],

  theme: defaultTheme({
    hostname: siteUrl,
    logo: '/imgs/header/icon_lame.svg',
    notFound: ['Página não encontrada. Acesse /admin para o painel do CMS.'],
    navbar: false,
    sidebar: false,
    contributors: false,
    lastUpdated: false,
    themePlugins: {
      seo: {
        author: {
          name: 'Laboratório do Manuscrito Escolar',
          url: siteUrl,
        },
        autoDescription: true,
        fallBackImage: `${siteUrl}/imgs/home/home_02.webp`,
        canonical: (page) => `${siteUrl}${page.path}`,
        isArticle: (page) =>
          /^\/(?:publicacoes|noticias|materiais|videos|pesquisas)\/[^/]+\/$/.test(
            page.path
          ),
      },
      sitemap: {
        changefreq: 'weekly',
        excludePaths: ['/404.html'],
      },
    },
  }),

  alias: {
    '@theme/HomeFooter.vue': path.resolve(__dirname, './components/CustomFooter.vue'),
  },

  plugins: [
    contentIndexPlugin,
    registerComponentsPlugin({
      componentsDir: path.resolve(__dirname, './components'),
      componentsPatterns: [
        'About.vue',
        'Home.vue',
        'Pesquisas.vue',
        'PostsList.vue',
        'Publications.vue',
        'Researchers.vue',
      ],
    }),
  ],

  bundler: viteBundler({
    viteOptions: {
      ssr: {
        noExternal: ['vuetify'],
      },
      optimizeDeps: {
        include: ['vuetify'],
      },
      build: {
        // Deixar Vite decidir a divisão de chunks automaticamente
        // manualChunks removido — causava "Cannot access 'fe' before initialization"
        // devido a dependências circulares entre vuetify e vue internals
      },
    },
  }),
})
