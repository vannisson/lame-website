<script setup lang="ts">
  import ListHero from './list/ListHero.vue'
  import ListPagination from './list/ListPagination.vue'
  import EmptyState from './list/EmptyState.vue'
  import { getContentEntries } from '../composables/useContentIndex'
  import { useListing } from '../composables/useListing'
  import { CONTENT_TYPES } from '../theme/contentTypes'

  const config = CONTENT_TYPES.pesquisa

  const pesquisas = getContentEntries(config.key)
    .map(entry => ({
      title: entry.title || 'Sem título',
      description: entry.description,
      year: entry.year,
      image: entry.cover,
      path: entry.path,
    }))
    .sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))

  const { searchQuery, currentPage, filtered, totalPages, visible } = useListing(
    () => pesquisas,
    item => [item.title, item.description, item.year]
  )
</script>

<template>
  <div class="pesquisas-page" :style="{ '--accent-color': config.color }">
    <ListHero
      v-model="searchQuery"
      title="Pesquisas em andamento"
      subtitle="Conheça as iniciativas que estão"
      highlight="transformando todo nosso coletivo"
      search-label="Pesquisar pesquisas"
    />

    <section id="lista-pesquisas" class="section-pesquisas">
      <v-container class="list-container">
        <div v-if="filtered.length" class="pesquisas-grid">
          <RouterLink
            v-for="pesquisa in visible"
            :key="pesquisa.path"
            :to="pesquisa.path"
            class="pesquisa-card-link"
          >
            <article class="pesquisa-card">
              <div class="pesquisa-media">
                <v-img
                  v-if="pesquisa.image"
                  :src="pesquisa.image"
                  alt=""
                  cover
                  class="pesquisa-img"
                  :draggable="false"
                  loading="lazy"
                />
                <div v-else class="pesquisa-placeholder" aria-hidden="true">
                  <v-icon size="52" color="#ffffff99">{{ config.placeholderIcon }}</v-icon>
                </div>
              </div>

              <div class="pesquisa-body">
                <p class="pesquisa-title" role="heading" aria-level="2">{{ pesquisa.title }}</p>
                <p class="pesquisa-desc">{{ pesquisa.description }}</p>
                <div v-if="pesquisa.year" class="pesquisa-meta">
                  <span class="pesquisa-year">{{ pesquisa.year }}</span>
                </div>
              </div>
            </article>
          </RouterLink>
        </div>

        <EmptyState
          v-else
          icon="mdi-folder-search-outline"
          title="Nenhuma pesquisa encontrada"
          :query="searchQuery"
        />

        <ListPagination
          v-model="currentPage"
          :total-pages="totalPages"
          scroll-target="lista-pesquisas"
        />
      </v-container>
    </section>
  </div>
</template>

<style scoped>
  .pesquisas-page,
  .section-pesquisas {
    background: #f3f4f6;
  }

  .section-pesquisas {
    padding-bottom: 4rem;
    min-height: calc(100vh - 200px);
    display: flex;
    flex-direction: column;
  }

  .pesquisa-card-link {
    display: flex;
    color: inherit;
    text-decoration: none !important;
    border-radius: 32px;
  }

  .pesquisa-card-link:focus-visible {
    outline: 3px solid var(--accent-color);
    outline-offset: 4px;
  }

  .pesquisas-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: repeat(2, auto);
    gap: 1.75rem;
    align-content: start;
  }

  .pesquisa-card {
    display: flex;
    flex-direction: column;
    border-radius: 32px;
    background: #ffffff;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
    overflow: hidden;
    height: 100%;
    cursor: pointer;
    transition:
      box-shadow 0.2s ease,
      transform 0.2s ease;
  }

  .pesquisa-card:hover {
    box-shadow: 0 20px 48px rgba(0, 0, 0, 0.15);
    transform: translateY(-3px);
  }

  .pesquisa-media {
    position: relative;
    height: 190px;
    flex-shrink: 0;
  }

  .pesquisa-img {
    height: 100%;
    width: 100%;
    pointer-events: none;
    user-select: none;
  }

  .pesquisa-placeholder {
    height: 100%;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f68700;
  }

  .pesquisa-body {
    padding: 1.1rem 1.25rem 1.1rem;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }

  .pesquisa-desc {
    font-size: 0.9rem;
    line-height: 1.6;
    color: #4b5563;
    margin-bottom: 0.85rem;
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pesquisa-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.8rem;
    margin-top: auto;
  }

  .pesquisa-year {
    color: #9ca3af;
  }

  .pesquisa-title {
    margin: 0 0 0.35rem;
    padding: 0;
    border: 0;
    font-weight: 700;
    font-size: 1rem;
    line-height: 1.5;
    color: #111827;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* Reserva a altura de 2 linhas de cards para a paginação não "pular". */
  @media (min-width: 1025px) {
    .pesquisas-grid {
      min-height: 900px;
    }
  }

  @media (max-width: 1024px) {
    .pesquisas-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 700px) {
    .pesquisas-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.25rem;
    }

    .pesquisa-card {
      border-radius: 24px;
    }
  }
</style>
