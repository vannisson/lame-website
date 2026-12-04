<script setup lang="ts">
  import ListHero from './list/ListHero.vue'
  import ListPagination from './list/ListPagination.vue'
  import EmptyState from './list/EmptyState.vue'
  import { getContentEntries } from '../composables/useContentIndex'
  import { useListing } from '../composables/useListing'
  import { CONTENT_TYPES } from '../theme/contentTypes'

  const config = CONTENT_TYPES.publicacao

  /** Ano usado na ordenação: "2019-2021" ordena por 2019; sem ano vai para o fim. */
  function sortYear(year: string) {
    return Number(year.match(/\d{4}/)?.[0] ?? 0)
  }

  // Mais recentes primeiro; empate decidido pelo título.
  const publications = getContentEntries(config.key)
    .map(entry => ({
      path: entry.path,
      title: entry.title || 'Sem título',
      authors: entry.authors.trim(),
      conference: entry.conference,
      year: entry.year,
      download: entry.download,
      sourceUrl: entry.sourceUrl,
    }))
    .sort(
      (a, b) =>
        sortYear(b.year) - sortYear(a.year) || a.title.localeCompare(b.title, 'pt-BR')
    )

  const { searchQuery, currentPage, filtered, totalPages, visible } = useListing(
    () => publications,
    item => [item.title, item.authors, item.conference, item.year]
  )
</script>

<template>
  <div class="publications-page" :style="{ '--accent-color': config.color }">
    <ListHero
      v-model="searchQuery"
      title="Publicações"
      subtitle="Conheça os trabalhos científicos produzidos pelo"
      highlight="coletivo LAME"
      search-label="Pesquisar publicações"
      placeholder="Título, autores, ano ou evento"
    />

    <section id="lista-publicacoes" class="section-publications">
      <v-container class="list-container">
        <div v-if="filtered.length" class="publications-list">
          <article v-for="pub in visible" :key="pub.path" class="publication-card">
            <div class="publication-icon-circle" aria-hidden="true">
              <v-icon size="26" class="publication-icon">mdi-file-document-outline</v-icon>
            </div>

            <div class="publication-body">
              <p class="publication-title" role="heading" aria-level="2">
                <a
                  v-if="pub.sourceUrl"
                  :href="pub.sourceUrl"
                  class="publication-title-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ pub.title }}
                </a>
                <template v-else>{{ pub.title }}</template>
              </p>

              <p v-if="pub.authors" class="publication-authors">{{ pub.authors }}</p>

              <p v-if="pub.conference || pub.year" class="publication-meta">
                <span v-if="pub.conference">{{ pub.conference }}</span>
                <span v-if="pub.conference && pub.year" class="dot" aria-hidden="true">•</span>
                <span v-if="pub.year">{{ pub.year }}</span>
              </p>

              <div class="publication-actions">
                <v-btn
                  class="publication-btn"
                  :color="config.color"
                  variant="flat"
                  rounded
                  size="small"
                  :disabled="!pub.download"
                  :href="pub.download || undefined"
                  :target="pub.download ? '_blank' : undefined"
                  :rel="pub.download ? 'noopener' : undefined"
                >
                  <v-icon size="16" class="mr-1">mdi-download</v-icon>
                  Baixar
                </v-btn>

                <v-btn
                  class="publication-btn"
                  :color="config.color"
                  variant="outlined"
                  rounded
                  size="small"
                  :disabled="!pub.sourceUrl"
                  :href="pub.sourceUrl || undefined"
                  :target="pub.sourceUrl ? '_blank' : undefined"
                  :rel="pub.sourceUrl ? 'noopener noreferrer' : undefined"
                >
                  <v-icon size="16" class="mr-1">mdi-open-in-new</v-icon>
                  Fonte
                </v-btn>
              </div>
            </div>
          </article>
        </div>

        <EmptyState
          v-else
          icon="mdi-file-search-outline"
          title="Nenhuma publicação encontrada"
          :query="searchQuery"
        />

        <ListPagination
          v-model="currentPage"
          :total-pages="totalPages"
          scroll-target="lista-publicacoes"
        />
      </v-container>
    </section>
  </div>
</template>

<style scoped>
  .publications-page,
  .section-publications {
    background: #f3f4f6;
  }

  .section-publications {
    padding-bottom: 4rem;
    min-height: calc(100vh - 320px);
    display: flex;
    flex-direction: column;
  }

  .publications-list {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .publication-card {
    display: flex;
    align-items: flex-start;
    gap: 1.2rem;
    padding: 1.4rem 1.6rem;
    border-radius: 24px;
    background: #fff;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
    transition:
      box-shadow 0.2s ease,
      transform 0.2s ease;
  }

  .publication-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.16);
  }

  .publication-icon-circle {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    margin-top: 0.1rem;
    border-radius: 999px;
    background: #eaf5ea;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .publication-icon {
    color: var(--accent-color);
  }

  .publication-body {
    flex: 1;
    min-width: 0;
  }

  .publication-title {
    margin: 0 0 0.25rem;
    padding: 0;
    border: 0;
    font-weight: 700;
    font-size: 1rem;
    line-height: 1.5;
    color: #111827;
    overflow-wrap: anywhere;
  }

  .publication-title-link {
    color: inherit;
    text-decoration: none;
  }

  .publication-title-link:hover {
    color: #3d8a3e;
    text-decoration: underline;
  }

  .publication-authors {
    margin: 0 0 0.35rem;
    font-size: 0.85rem;
    line-height: 1.5;
    color: #4b5563;
  }

  .publication-meta {
    margin: 0 0 0.8rem;
    font-size: 0.8rem;
    color: #6b7280;
  }

  .publication-meta .dot {
    margin-inline: 0.35rem;
  }

  .publication-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .publication-btn {
    text-transform: none;
    font-weight: 600;
    letter-spacing: normal;
  }

  @media (min-width: 701px) {
    .publications-list {
      min-height: 900px;
    }
  }

  @media (max-width: 700px) {
    .publication-card {
      gap: 0.9rem;
      padding: 1.2rem;
    }

    .publication-icon-circle {
      width: 38px;
      height: 38px;
    }
  }
</style>
