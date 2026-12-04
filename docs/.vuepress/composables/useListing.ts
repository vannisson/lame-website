import { computed, ref, watch, type Ref } from 'vue'

/** Remove acentos e caixa para que "video" encontre "Vídeo". */
export function normalizeSearchText(value: unknown) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

const dateOptions = { timeZone: 'UTC', day: '2-digit', year: 'numeric' } as const
const dateFormatters = {
  short: new Intl.DateTimeFormat('pt-BR', { ...dateOptions, month: 'short' }),
  numeric: new Intl.DateTimeFormat('pt-BR', { ...dateOptions, month: '2-digit' }),
  long: new Intl.DateTimeFormat('pt-BR', { ...dateOptions, month: 'long' }),
}

/**
 * Formata datas do frontmatter.
 *
 * Datas sem horário ("2025-01-24") são interpretadas como UTC pelo JS; formatar
 * no fuso local (UTC-3) mostrava o dia anterior. Formatamos sempre em UTC.
 */
export function formatDate(value: unknown, style: keyof typeof dateFormatters = 'short') {
  if (value === undefined || value === null || value === '' || value === 0) return ''
  const date = value instanceof Date ? value : new Date(value as string | number)
  if (Number.isNaN(date.getTime())) return String(value)
  return dateFormatters[style].format(date)
}

/**
 * Busca + paginação compartilhadas pelas listagens (pesquisas, publicações,
 * vídeos, notícias e materiais).
 */
export function useListing<T>(
  items: Ref<readonly T[]> | (() => readonly T[]),
  searchableFields: (item: T) => unknown[],
  pageSize = 6
) {
  const source = typeof items === 'function' ? computed(items) : items
  const searchQuery = ref('')
  const currentPage = ref(1)

  const filtered = computed(() => {
    const query = normalizeSearchText(searchQuery.value)
    if (!query) return source.value
    return source.value.filter(item =>
      searchableFields(item).some(field => normalizeSearchText(field).includes(query))
    )
  })

  const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))

  const visible = computed(() => {
    const start = (currentPage.value - 1) * pageSize
    return filtered.value.slice(start, start + pageSize)
  })

  function goToPage(page: number) {
    if (!Number.isFinite(page)) return
    currentPage.value = Math.min(Math.max(1, Math.trunc(page)), totalPages.value)
  }

  watch(searchQuery, () => {
    currentPage.value = 1
  })

  // Se a lista encolher (ex.: nova busca), não deixa a página atual "fora" do intervalo.
  watch(totalPages, total => {
    if (currentPage.value > total) currentPage.value = total
  })

  return { searchQuery, currentPage, filtered, totalPages, visible, goToPage }
}
