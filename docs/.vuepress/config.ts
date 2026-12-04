import { defineUserConfig, type HeadConfig } from 'vuepress'
import { defaultTheme } from '@vuepress/theme-default'
import { viteBundler } from '@vuepress/bundler-vite'

import { description } from '../../package.json'
import { generateContentIndex } from '../../scripts/generate-content-index.mjs'
import { DEFAULT_OG_IMAGE, SITE_URL, customHead, jsonLd, ogp } from './theme/seo'

const siteUrl = SITE_URL

const contentIndexPlugin = {
  name: 'content-index',
  onInitialized: generateContentIndex,
  onPageUpdated: generateContentIndex,
}

export default defineUserConfig({
  lang: 'pt-BR',
  title: 'LAME',
  description: description,

  // Prefetch apenas das páginas principais (README.md de cada seção). Evita dezenas
  // de requisições concorrentes para páginas de detalhe que talvez nem sejam abertas.
  shouldPrefetch: (file, type) => type === 'script' && /README/.test(file),

  head: [
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: 'any' }],
    ['link', { rel: 'icon', href: '/imgs/brand/favicon-64.png', type: 'image/png' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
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
    // Camadas do logo da tela de carregamento: precisam chegar antes da animação começar.
    ...['orange', 'green', 'blue'].map(
      (color): HeadConfig => [
        'link',
        { rel: 'preload', as: 'image', href: `/imgs/brand/lame-mark-${color}.webp`, fetchpriority: 'high' },
      ]
    ),
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap',
      },
    ],
    // Trava a rolagem enquanto a tela de carregamento (que vem no HTML) está visível.
    ['script', {}, "document.documentElement.classList.add('page-is-loading')"],
    // Sem JavaScript, a tela de carregamento nunca sairia: esconde e libera a rolagem.
    [
      'noscript',
      {},
      '<style>.lame-loader{display:none!important}html,body{overflow:auto!important}</style>',
    ],
    /*
     * Netlify Identity só é necessário quando alguém chega por um link de
     * convite/recuperação de senha (token no hash da URL). Antes o widget era
     * baixado em todas as páginas do site, para todos os visitantes.
     */
    [
      'script',
      {},
      `(function () {
        if (!/(invite|recovery|confirmation|email_change)_token=/.test(location.hash)) return;
        var s = document.createElement('script');
        s.src = 'https://identity.netlify.com/v1/netlify-identity-widget.js';
        s.onload = function () {
          window.netlifyIdentity.on('login', function () { location.href = '/admin/'; });
        };
        document.head.appendChild(s);
      })();`,
    ],
  ],

  theme: defaultTheme({
    hostname: siteUrl,
    logo: '/imgs/brand/lame-logo.webp',
    notFound: ['Página não encontrada.'],
    colorMode: 'light',
    colorModeSwitch: false,


    navbar: false,
    sidebar: false,
    contributors: false,
    lastUpdated: false,
    themePlugins: {
      // O zoom deixava imagens decorativas (fundo, hero) clicáveis e ampliáveis.
      mediumZoom: false,
      // Botão flutuante "voltar ao topo" do tema: não faz parte da identidade do site.
      backToTop: false,
      seo: {
        author: {
          name: 'Laboratório do Manuscrito Escolar',
          url: siteUrl,
        },
        autoDescription: true,
        // Imagens de compartilhamento em JPG: WhatsApp e LinkedIn não exibem WebP de forma confiável.
        fallBackImage: DEFAULT_OG_IMAGE,
        canonical: (page) => `${siteUrl}${page.path}`,
        isArticle: (page) =>
          /^\/(?:publicacoes|noticias|materiais|videos|pesquisas)\/[^/]+\/$/.test(
            page.path
          ),
        ogp,
        jsonLd,
        customHead,
      },
      sitemap: {
        changefreq: 'weekly',
        excludePaths: ['/404.html'],
      },
    },
  }),

  plugins: [contentIndexPlugin],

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
