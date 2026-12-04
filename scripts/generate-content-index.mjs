import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const docsRoot = join(projectRoot, 'docs')
const outputPath = join(docsRoot, '.vuepress', 'data', 'content-index.generated.json')

const collections = ['pesquisas', 'publicacoes', 'videos', 'noticias', 'materiais']

function toSitePath(filePath) {
  const directory = dirname(relative(docsRoot, filePath)).split(sep).join('/')
  return `/${directory}/`
}

function toString(value) {
  if (value === undefined || value === null) return ''
  if (value instanceof Date) return value.toISOString()
  return String(value)
}

function toSortKey(frontmatter, path) {
  if (frontmatter.date) {
    const timestamp = new Date(frontmatter.date).getTime()
    if (!Number.isNaN(timestamp)) return timestamp
  }

  const pathDate = path.match(/\b(\d{4}-\d{2}-\d{2})\b/)?.[1]
  if (pathDate) {
    const timestamp = new Date(pathDate).getTime()
    if (!Number.isNaN(timestamp)) return timestamp
  }

  const year = toString(frontmatter.year).match(/\d{4}/)?.[0]
  return year ? Date.UTC(Number(year), 0, 1) : 0
}

async function findEntries(collection) {
  const collectionRoot = join(docsRoot, collection)
  const directoryEntries = await readdir(collectionRoot, { withFileTypes: true })
  const files = directoryEntries
    .filter(entry => entry.isDirectory())
    .map(entry => join(collectionRoot, entry.name, 'index.md'))

  return Promise.all(
    files.map(async filePath => {
      const source = await readFile(filePath, 'utf8')
      const { data: frontmatter, content } = matter(source)
      const path = toSitePath(filePath)

      if (!frontmatter.title || !frontmatter.type || !frontmatter.layout) {
        throw new Error(
          `${relative(projectRoot, filePath)} precisa declarar title, type e layout no frontmatter.`
        )
      }

      return {
        path,
        type: toString(frontmatter.type),
        layout: toString(frontmatter.layout),
        title: toString(frontmatter.title),
        description: toString(frontmatter.description),
        date: toString(frontmatter.date),
        year: toString(frontmatter.year),
        cover: toString(frontmatter.cover),
        authors: toString(frontmatter.authors),
        conference: toString(frontmatter.conference),
        download: toString(frontmatter.download),
        sourceUrl: toString(frontmatter.sourceUrl),
        hasBody: content.trim().length > 0,
        sortKey: toSortKey(frontmatter, path),
      }
    })
  )
}

export async function generateContentIndex() {
  const entries = (await Promise.all(collections.map(findEntries)))
    .flat()
    .sort((a, b) => a.path.localeCompare(b.path, 'pt-BR'))

  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, `${JSON.stringify({ entries }, null, 2)}\n`, 'utf8')

  console.log(`Índice gerado com ${entries.length} conteúdos.`)
}

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isDirectRun) await generateContentIndex()
