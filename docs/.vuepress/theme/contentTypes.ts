import { normalizeContentType } from '../composables/useContentIndex'

/**
 * Identidade visual de cada tipo de conteúdo.
 *
 * Fonte única para cores, rótulos e ícones usados na navbar, nos cards,
 * nas listagens e nas páginas de detalhe. Antes, esses valores estavam
 * repetidos (e às vezes divergentes) em vários componentes.
 */
export type ContentTypeKey = 'pesquisa' | 'publicacao' | 'video' | 'noticia' | 'material'

export type ContentTypeConfig = {
  key: ContentTypeKey
  /** Rótulo singular, usado em chips e cards. */
  label: string
  /** Nome da seção, usado em banners e na navegação. */
  section: string
  basePath: string
  color: string
  /** Gradiente do banner das páginas de detalhe. */
  banner: string
  icon: string
  placeholderIcon: string
}

export const BRAND = {
  orange: '#f68700',
  green: '#56b057',
  blue: '#2563eb',
  rose: '#e0315f',
  violet: '#8e4ec6',
  navy: '#003b52',
  ink: '#0a0e1c',
  placeholder: '#9ca3af',
} as const

export const CONTENT_TYPES: Record<ContentTypeKey, ContentTypeConfig> = {
  pesquisa: {
    key: 'pesquisa',
    label: 'Pesquisa',
    section: 'Pesquisas',
    basePath: '/pesquisas/',
    color: BRAND.orange,
    banner: BRAND.orange,
    icon: 'mdi-file-tree-outline',
    placeholderIcon: 'mdi-book-open-page-variant-outline',
  },
  publicacao: {
    key: 'publicacao',
    label: 'Publicação',
    section: 'Publicações',
    basePath: '/publicacoes/',
    color: BRAND.green,
    banner: BRAND.green,
    icon: 'mdi-book-open-variant',
    placeholderIcon: 'mdi-file-document-outline',
  },
  video: {
    key: 'video',
    label: 'Vídeo',
    section: 'Vídeos',
    basePath: '/videos/',
    color: BRAND.blue,
    banner: 'linear-gradient(90deg, #12358f, #2563eb)',
    icon: 'mdi-play-circle',
    placeholderIcon: 'mdi-filmstrip',
  },
  noticia: {
    key: 'noticia',
    label: 'Notícia',
    section: 'Notícias',
    basePath: '/noticias/',
    color: BRAND.rose,
    banner: 'linear-gradient(90deg, #a5133f, #e0315f)',
    icon: 'mdi-newspaper-variant-outline',
    placeholderIcon: 'mdi-newspaper-variant-outline',
  },
  material: {
    key: 'material',
    label: 'Material',
    section: 'Materiais',
    basePath: '/materiais/',
    color: BRAND.violet,
    banner: 'linear-gradient(90deg, #5b2a91, #8e4ec6)',
    icon: 'mdi-file-document-multiple-outline',
    placeholderIcon: 'mdi-folder-open-outline',
  },
}

/** Resolve a configuração pelo tipo do frontmatter ou, na falta dele, pelo caminho. */
export function getContentType(type?: string, path?: string): ContentTypeConfig | undefined {
  const normalized = normalizeContentType(type) as ContentTypeKey
  if (normalized in CONTENT_TYPES) return CONTENT_TYPES[normalized]
  if (!path) return undefined
  return Object.values(CONTENT_TYPES).find(config => path.startsWith(config.basePath))
}
