import type { HeadConfig, Page } from 'vuepress'
import researchersData from '../data/researchers.json'
import { parsePublication } from './publication'

/**
 * Ganchos do plugin de SEO do tema (ver `themePlugins.seo` no config.ts).
 *
 * - Publicações: meta tags `citation_*` (lidas pelo Google Acadêmico) e
 *   JSON-LD do tipo certo (artigo, capítulo, livro ou dissertação).
 * - Pesquisadores: JSON-LD `Person` de cada membro, ligado ao laboratório.
 * - Open Graph: imagem de compartilhamento por seção quando a página não tem capa.
 */
export const SITE_URL = 'https://lame.eco.br'
export const ORGANIZATION_ID = `${SITE_URL}/#organization`
export const DEFAULT_OG_IMAGE = `${SITE_URL}/imgs/og/lame.jpg`

const SECTION_OG: Array<{ basePath: string; image: string }> = [
  'pesquisas',
  'publicacoes',
  'videos',
  'noticias',
  'materiais',
].map(section => ({ basePath: `/${section}/`, image: `${SITE_URL}/imgs/og/${section}.jpg` }))

const absolute = (url: string) => (/^https?:\/\//.test(url) ? url : `${SITE_URL}${url}`)

const isPublication = (page: Page) =>
  page.frontmatter.layout === 'DetailPublication' && page.path.startsWith('/publicacoes/')

const jsonLdScript = (data: object): HeadConfig => [
  'script',
  { type: 'application/ld+json' },
  JSON.stringify(data),
]

/* ───────────── Open Graph ───────────── */

type SeoContent = Record<string, string | string[] | undefined>

export function ogp(content: SeoContent, page: Page): SeoContent {
  // O plugin usa a imagem padrão quando a página não tem capa: troca pela da seção.
  if (content['og:image'] === DEFAULT_OG_IMAGE) {
    const section = SECTION_OG.find(item => page.path.startsWith(item.basePath))
    if (section) content['og:image'] = section.image
  }

  const image = content['og:image']
  if (typeof image === 'string' && image) {
    content['twitter:card'] = 'summary_large_image'
    content['twitter:image:src'] = image
    content['og:image:alt'] = String(page.title || 'LAME — Laboratório do Manuscrito Escolar')
  }

  return content
}

/* ───────────── JSON-LD ───────────── */

const person = (name: string) => ({ '@type': 'Person', name })

const SCHEMA_TYPE = {
  article: 'ScholarlyArticle',
  chapter: 'Chapter',
  book: 'Book',
  thesis: 'Thesis',
} as const

export function jsonLd<T extends object>(schema: T, page: Page): T | Record<string, unknown> {
  if (!isPublication(page)) return schema

  const fm = page.frontmatter as Record<string, unknown>
  const meta = parsePublication(fm, page.content)
  const url = `${SITE_URL}${page.path}`
  const sourceUrl = String(fm.sourceUrl || '')
  const download = String(fm.download || '')

  return {
    '@context': 'https://schema.org',
    '@type': SCHEMA_TYPE[meta.kind],
    '@id': `${url}#publicacao`,
    name: page.title,
    headline: page.title,
    url,
    mainEntityOfPage: url,
    description: fm.description || undefined,
    inLanguage: page.lang,
    datePublished: meta.year,
    author: meta.authors.map(person),
    contributor: meta.advisors.length ? meta.advisors.map(person) : undefined,
    translator: meta.translators.length ? meta.translators.map(person) : undefined,
    sourceOrganization: { '@id': ORGANIZATION_ID },
    ...(meta.kind === 'article' && meta.venue
      ? { isPartOf: { '@type': 'Periodical', name: meta.venue, volumeNumber: meta.volume } }
      : {}),
    ...(meta.kind === 'chapter' && meta.bookTitle
      ? { isPartOf: { '@type': 'Book', name: meta.bookTitle } }
      : {}),
    ...(meta.publisher ? { publisher: { '@type': 'Organization', name: meta.publisher } } : {}),
    ...(meta.kind === 'thesis'
      ? {
          inSupportOf: 'Mestrado',
          publisher: { '@type': 'CollegeOrUniversity', name: meta.institution },
        }
      : {}),
    pagination: meta.firstPage ? `${meta.firstPage}-${meta.lastPage}` : undefined,
    sameAs: sourceUrl || undefined,
    identifier: meta.doi ? { '@type': 'PropertyValue', propertyID: 'DOI', value: meta.doi } : undefined,
    ...(download
      ? { encoding: { '@type': 'MediaObject', contentUrl: absolute(download), encodingFormat: 'application/pdf' } }
      : {}),
  }
}

/* ───────────── Head extra ───────────── */

function citationTags(page: Page): HeadConfig[] {
  const fm = page.frontmatter as Record<string, unknown>
  const meta = parsePublication(fm, page.content)
  const tags: Array<[string, string | undefined]> = [
    ['citation_title', page.title],
    ...meta.authors.map((name): [string, string] => ['citation_author', name]),
    ['citation_publication_date', meta.year],
    ['citation_abstract_html_url', `${SITE_URL}${page.path}`],
    ['citation_doi', meta.doi],
    ['citation_pdf_url', fm.download ? absolute(String(fm.download)) : undefined],
  ]

  if (meta.kind === 'article') {
    tags.push(
      ['citation_journal_title', meta.venue],
      ['citation_volume', meta.volume],
      ['citation_firstpage', meta.firstPage],
      ['citation_lastpage', meta.lastPage]
    )
  } else if (meta.kind === 'chapter') {
    tags.push(['citation_inbook_title', meta.bookTitle], ['citation_publisher', meta.publisher])
  } else if (meta.kind === 'book') {
    tags.push(['citation_publisher', meta.publisher])
  } else {
    tags.push(['citation_dissertation_institution', meta.institution])
  }

  return tags
    .filter((tag): tag is [string, string] => Boolean(tag[1]))
    .map(([name, content]) => ['meta', { name, content }])
}

type ResearcherEntry = {
  name: string
  role?: string
  avatar?: string
  lattes?: string
  orcid?: string
  cv?: string
}

function researchersGraph() {
  const groups = Object.values(researchersData) as ResearcherEntry[][]
  return {
    '@context': 'https://schema.org',
    '@graph': groups.flat().map(researcher => ({
      '@type': 'Person',
      name: researcher.name,
      jobTitle: researcher.role || undefined,
      image: researcher.avatar ? absolute(researcher.avatar) : undefined,
      sameAs: [researcher.lattes, researcher.orcid].filter(Boolean),
      memberOf: { '@id': ORGANIZATION_ID },
    })),
  }
}

export function customHead(head: HeadConfig[], page: Page) {
  if (isPublication(page)) head.push(...citationTags(page))
  if (page.path === '/pesquisadores/') head.push(jsonLdScript(researchersGraph()))
  // A página 404 não deve aparecer nos resultados de busca.
  if (page.path === '/404.html') head.push(['meta', { name: 'robots', content: 'noindex' }])
}
