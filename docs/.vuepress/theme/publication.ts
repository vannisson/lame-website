/**
 * Interpreta o frontmatter livre das publicações (autores, veículo, ano)
 * em dados estruturados. Usado no build para gerar as meta tags do Google
 * Acadêmico e o JSON-LD de cada publicação.
 */
export type PublicationKind = 'thesis' | 'chapter' | 'book' | 'article'

export type PublicationMeta = {
  kind: PublicationKind
  /** Autores da obra (em dissertações, só o autor; o orientador vai em `advisors`). */
  authors: string[]
  advisors: string[]
  translators: string[]
  /** Periódico (artigo), livro (capítulo), editora (livro) ou instituição (dissertação). */
  venue: string
  bookTitle?: string
  publisher?: string
  institution?: string
  volume?: string
  firstPage?: string
  lastPage?: string
  year?: string
  doi?: string
}

type PublicationFrontmatter = {
  authors?: unknown
  conference?: unknown
  year?: unknown
  sourceUrl?: unknown
}

/** "Ana, Bia e Caio" -> ["Ana", "Bia", "Caio"] */
export function splitPeople(value: string): string[] {
  return value
    .split(/\s*,\s*|\s+e\s+/)
    .map(name => name.trim())
    .filter(Boolean)
}

export function parsePublication(fm: PublicationFrontmatter, body = ''): PublicationMeta {
  const rawAuthors = String(fm.authors ?? '').replace(/\s+/g, ' ').trim()
  const conference = String(fm.conference ?? '').trim()
  const sourceUrl = String(fm.sourceUrl ?? '').trim()

  // "(Tradução de X e Y)" lista tradutores; "(Tradução)"/"(Organizadores)" só qualificam os nomes.
  const translatorNote = rawAuthors.match(/\(Tradução de ([^)]+)\)/i)?.[1]
  const people = splitPeople(rawAuthors.replace(/\s*\([^)]*\)/g, ''))

  const venue = conference.split(/\s+[—–-]\s+/)[0].split(/,\s*v\./)[0].trim()

  let kind: PublicationKind = 'article'
  if (/mestrado|doutorado/i.test(conference)) kind = 'thesis'
  else if (/cap[íi]tulo/i.test(conference)) kind = 'chapter'
  else if (/[—–-]\s*livro/i.test(conference)) kind = 'book'

  const meta: PublicationMeta = {
    kind,
    authors: kind === 'thesis' ? people.slice(0, 1) : people,
    advisors: kind === 'thesis' ? people.slice(1) : [],
    translators: translatorNote ? splitPeople(translatorNote) : [],
    venue,
    year: String(fm.year ?? '').match(/\d{4}/)?.[0],
    doi: sourceUrl.match(/doi\.org\/(.+)$/i)?.[1],
  }

  if (kind === 'thesis') {
    meta.institution = /ufal/i.test(venue) ? 'Universidade Federal de Alagoas' : venue
  } else if (kind === 'chapter') {
    const isPublisher = /editor/i.test(venue)
    meta.publisher = isPublisher ? venue : undefined
    meta.bookTitle = body.match(/(?:livro|em)\s+"([^"]+)"/i)?.[1] ?? (isPublisher ? undefined : venue)
  } else if (kind === 'book') {
    meta.publisher = venue
  } else {
    meta.volume = conference.match(/v\.\s*(\d+)/i)?.[1]
    const pages = conference.match(/p\.\s*(\d+)\s*[-–]\s*(\d+)/i)
    meta.firstPage = pages?.[1]
    meta.lastPage = pages?.[2]
  }

  return meta
}
