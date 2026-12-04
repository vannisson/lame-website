<script setup lang="ts">
  import { computed } from 'vue'
  import ListHero from './list/ListHero.vue'
  import ListPagination from './list/ListPagination.vue'
  import EmptyState from './list/EmptyState.vue'
  import { getContentEntries } from '../composables/useContentIndex'
  import { formatDate, useListing } from '../composables/useListing'
  import { getContentType } from '../theme/contentTypes'

  /** Listagem de vídeos, notícias e materiais. */
  const props = withDefaults(
    defineProps<{
      title: string
      subtitle?: string
      highlight?: string
      type: string
      basePath: string
      accentColor?: string
    }>(),
    { subtitle: '', highlight: '', accentColor: '' }
  )

  const config = computed(() => getContentType(props.type, props.basePath))
  const accent = computed(() => props.accentColor || config.value?.color || '#2563eb')
  const listId = computed(() => `lista-${props.basePath.replace(/\W+/g, '')}`)

  const posts = computed(() =>
    getContentEntries(props.type)
      .filter(entry => entry.path.startsWith(props.basePath))
      .map(entry => ({
        title: entry.title,
        description: entry.description,
        image: entry.cover,
        path: entry.path,
        sortKey: entry.sortKey,
        date: formatDate(entry.sortKey),
      }))
      .sort((a, b) => b.sortKey - a.sortKey)
  )

  const { searchQuery, currentPage, filtered, totalPages, visible } = useListing(
    posts,
    item => [item.title, item.description]
  )
</script>

<template>
  <div class="posts-page" :style="{ '--accent-color': accent }">
    <ListHero
      v-model="searchQuery"
      :title="title"
      :subtitle="subtitle"
      :highlight="highlight"
      :search-label="`Pesquisar em ${title}`"
    />

    <section :id="listId" class="section-posts">
      <v-container class="list-container">
        <div v-if="filtered.length" class="posts-list">
          <RouterLink
            v-for="item in visible"
            :key="item.path"
            :to="item.path"
            class="post-card-link"
          >
            <article class="post-card">
              <div class="post-main">
                <p class="post-title" role="heading" aria-level="2">{{ item.title }}</p>
                <hr class="post-divider" />
                <p class="post-desc">{{ item.description }}</p>

                <div class="post-footer">
                  <span class="post-more-btn" aria-hidden="true">Ver mais</span>
                  <time v-if="item.date" class="post-date">{{ item.date }}</time>
                </div>
              </div>

              <div class="post-media">
                <v-img
                  v-if="item.image"
                  :src="item.image"
                  alt=""
                  cover
                  class="post-img"
                  :draggable="false"
                  loading="lazy"
                />
                <div v-else class="post-placeholder" aria-hidden="true">
                  <v-icon size="48" color="#ffffff">{{ config?.placeholderIcon }}</v-icon>
                </div>
              </div>
            </article>
          </RouterLink>
        </div>

        <EmptyState v-else title="Nenhum conteúdo encontrado" :query="searchQuery" />

        <ListPagination v-model="currentPage" :total-pages="totalPages" :scroll-target="listId" />
      </v-container>
    </section>
  </div>
</template>

<style scoped>
  .posts-page,
  .section-posts {
    background: #f3f4f6;
  }

  .section-posts {
    padding-bottom: 4rem;
    min-height: calc(100vh - 320px);
    display: flex;
    flex-direction: column;
  }

  .posts-list {
    display: flex;
    flex-direction: column;
    gap: 1.4rem;
  }

  .post-card-link {
    color: inherit;
    text-decoration: none !important;
    border-radius: 26px;
  }

  .post-card-link:focus-visible {
    outline: 3px solid var(--accent-color);
    outline-offset: 4px;
  }

  .post-card {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    border-radius: 26px;
    background: #fff;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
    overflow: hidden;
    transition:
      box-shadow 0.2s ease,
      transform 0.2s ease;
  }

  .post-card-link:hover .post-card {
    transform: translateY(-3px);
    box-shadow: 0 20px 48px rgba(0, 0, 0, 0.15);
  }

  .post-main {
    padding: 1.4rem 1.6rem;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    min-width: 0;
  }

  .post-title {
    margin: 0;
    padding: 0;
    border: 0;
    font-weight: 700;
    font-size: 1.4rem;
    line-height: 1.35;
    color: #111827;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .post-divider {
    width: 100%;
    margin: 0.25rem 0 0.35rem;
    border: none;
    border-top: 2px solid var(--accent-color);
    opacity: 0.35;
  }

  .post-desc {
    margin: 0 0 0.7rem;
    font-size: 0.92rem;
    line-height: 1.65;
    color: #4b5563;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .post-footer {
    margin-top: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .post-more-btn {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.45rem 1.4rem;
    border-radius: 999px;
    background: var(--accent-color);
    color: #fff;
    font-size: 0.85rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    transition: opacity 0.15s ease;
  }

  .post-card-link:hover .post-more-btn {
    opacity: 0.88;
  }

  .post-date {
    font-size: 0.82rem;
    font-weight: 500;
    color: #6b7280;
    white-space: nowrap;
  }

  .post-media {
    position: relative;
    min-height: 170px;
  }

  .post-img {
    width: 100%;
    height: 100%;
    pointer-events: none;
    user-select: none;
  }

  .post-placeholder {
    width: 100%;
    height: 100%;
    min-height: 170px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--accent-color);
  }

  /* Reserva a altura de uma página cheia para a paginação não "pular". */
  @media (min-width: 901px) {
    .posts-list {
      min-height: 1020px;
    }
  }

  /* No celular a imagem vai para o topo do card, como nos demais cards do site. */
  @media (max-width: 900px) {
    .post-card {
      grid-template-columns: 1fr;
    }

    .post-media {
      grid-row: 1;
      height: 190px;
    }
  }

  @media (max-width: 600px) {
    .post-card,
    .post-card-link {
      border-radius: 22px;
    }

    .post-main {
      padding: 1.1rem 1.2rem 1.25rem;
    }

    .post-title {
      font-size: 1.15rem;
    }
  }
</style>
