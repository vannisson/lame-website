import contentIndex from '../data/content-index.generated.json'

export type ContentIndexEntry = {
  path: string
  type: string
  layout: string
  title: string
  description: string
  date: string
  year: string
  cover: string
  authors: string
  conference: string
  download: string
  sourceUrl: string
  /** O markdown tem texto além do frontmatter. */
  hasBody: boolean
  sortKey: number
}

const entries = Object.freeze(contentIndex.entries as ContentIndexEntry[])

export function normalizeContentType(value?: string) {
  return (value || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function getContentEntries(type?: string) {
  if (!type) return entries
  const normalizedType = normalizeContentType(type)
  return entries.filter(entry => normalizeContentType(entry.type) === normalizedType)
}
