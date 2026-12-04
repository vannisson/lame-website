<script setup lang="ts">
  import ParentLayout from '@vuepress/theme-default/layouts/Layout.vue'
  import { Content, usePageData, usePageFrontmatter } from '@vuepress/client'
  import { computed } from 'vue'
  import SiteShell from '../SiteShell.vue'
  import ShareLinks from './ShareLinks.vue'
  import RelatedCarousel from './RelatedCarousel.vue'
  import { getContentEntries } from '../../composables/useContentIndex'
  import { formatDate } from '../../composables/useListing'
  import { getContentType } from '../../theme/contentTypes'

  /**
   * Página de detalhe de pesquisas, vídeos, notícias e materiais.
   * Os layouts DetailProject e DetailContent eram cópias de ~600 linhas cada;
   * agora ambos usam este componente e só mudam o estilo do banner.
   */
  const props = withDefaults(defineProps<{ variant?: 'project' | 'content' }>(), {
    variant: 'content',
  })

  const page = usePageData()
  const frontmatter = usePageFrontmatter<Record<string, any>>()

  const config = computed(() => getContentType(frontmatter.value.type, page.value.path))
  const accentColor = computed(() => config.value?.color ?? '#2563eb')
  const sectionTitle = computed(() => config.value?.section ?? 'Conteúdos')
  const title = computed(() => frontmatter.value.title || page.value.title || '')
  const cover = computed<string>(() => frontmatter.value.cover || '')
  const formattedDate = computed(() => formatDate(frontmatter.value.date, 'long'))
  const isoDate = computed(() => {
    const date = new Date(frontmatter.value.date)
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10)
  })

  const relatedHeading = computed(() =>
    props.variant === 'project' ? 'Outras pesquisas' : `${sectionTitle.value} relacionados`
  )

  const related = computed(() =>
    getContentEntries(config.value?.key)
      .filter(entry => entry.path !== page.value.path)
      .sort((a, b) => b.sortKey - a.sortKey)
      .slice(0, 6)
      .map(entry => ({ path: entry.path, title: entry.title, image: entry.cover }))
  )
</script>

<template>
  <SiteShell main-class="detail-main-root">
    <ParentLayout>
      <template #navbar></template>

      <template #page>
        <div class="detail-wrapper" :style="{ '--accent-color': accentColor }">
          <section
            class="detail-banner"
            :class="`detail-banner--${variant}`"
            :style="{ background: config?.banner ?? accentColor }"
          >
            <v-container class="list-container">
              <h1 class="banner-title">{{ sectionTitle }}</h1>
            </v-container>
          </section>

          <section class="detail-main">
            <v-container class="list-container">
              <article class="detail-article">
                <header class="detail-header">
                  <h2 class="detail-title">{{ title }}</h2>

                  <time v-if="formattedDate" class="detail-date" :datetime="isoDate">
                    <v-icon size="16" class="detail-date-icon" aria-hidden="true">
                      mdi-calendar-blank-outline
                    </v-icon>
                    {{ formattedDate }}
                  </time>
                </header>

                <div class="detail-text-block">
                  <div v-if="cover" class="detail-cover">
                    <v-img :src="cover" :alt="title" cover class="detail-cover-img" />
                  </div>

                  <div class="detail-content markdown-body">
                    <Content />
                  </div>
                </div>

                <ShareLinks :path="page.path" :title="title" />
              </article>

              <RelatedCarousel
                v-if="related.length"
                :heading="relatedHeading"
                :items="related"
                :type-label="variant === 'project' ? config?.label : ''"
                :placeholder-icon="config?.placeholderIcon"
                :color="config?.color"
              />
            </v-container>
          </section>
        </div>
      </template>
    </ParentLayout>
  </SiteShell>
</template>

<style scoped>
  .detail-wrapper {
    background: #f3f4f6;
  }

  .detail-banner {
    margin-top: 100px;
    margin-bottom: 2.25rem;
    padding-top: 5.5rem;
    padding-bottom: 1.5rem;
    color: #fff;
  }

  .banner-title {
    margin: 0;
    font-weight: 700;
    font-size: 2.4rem;
    line-height: 1.2;
  }

  .detail-banner--project .banner-title {
    font-weight: 600;
    font-size: 2.6rem;
  }

  .detail-main {
    padding-bottom: 3rem;
  }

  .detail-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.5rem;
    margin-bottom: 1.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 3px solid var(--accent-color);
  }

  .detail-title {
    margin: 0;
    padding: 0;
    border: 0;
    font-size: 2rem;
    font-weight: 600;
    line-height: 1.25;
    color: #0a0e1c;
    overflow-wrap: break-word;
  }

  .detail-date {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
    color: #6b7280;
    white-space: nowrap;
  }

  .detail-date-icon {
    color: var(--accent-color);
  }

  .detail-text-block {
    padding-bottom: 2rem;
  }

  .detail-cover {
    margin-bottom: 1.75rem;
    border-radius: 6px;
    overflow: hidden;
  }

  .detail-cover-img {
    width: 100%;
    max-height: 420px;
  }

  /* ===== Conteúdo em markdown (vem do CMS) ===== */
  .detail-content {
    color: #111827;
    overflow-wrap: break-word;
  }

  .markdown-body :deep(p),
  .markdown-body :deep(li) {
    font-size: 0.95rem;
    line-height: 1.7;
  }

  .markdown-body :deep(p) {
    margin: 0 0 0.9rem;
  }

  .markdown-body :deep(ul),
  .markdown-body :deep(ol) {
    margin: 0 0 1rem;
    padding-left: 1.4rem;
  }

  .markdown-body :deep(h2),
  .markdown-body :deep(h3) {
    margin-top: 1.8rem;
    margin-bottom: 0.7rem;
    padding: 0;
    border-bottom: none !important;
    font-weight: 700;
    line-height: 1.3;
    color: #111827;
  }

  .markdown-body :deep(a) {
    color: var(--accent-color);
    font-weight: 500;
  }

  .markdown-body :deep(img) {
    max-width: 100%;
    height: auto;
    margin-block: 1.5rem;
    border-radius: 8px;
  }

  /* Vídeos do YouTube colados como iframe no CMS: responsivos em 16:9. */
  .markdown-body :deep(iframe) {
    display: block;
    width: 100%;
    max-width: 100%;
    height: auto;
    aspect-ratio: 16 / 9;
    margin-block: 1.5rem;
    border: 0;
    border-radius: 12px;
  }

  .markdown-body :deep(table) {
    display: block;
    max-width: 100%;
    overflow-x: auto;
  }

  .markdown-body :deep(blockquote) {
    margin: 1.25rem 0;
    padding: 0.25rem 0 0.25rem 1rem;
    border-left: 3px solid var(--accent-color);
    color: #374151;
  }

  /* ===== Responsivo ===== */
  @media (max-width: 900px) {
    .detail-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.5rem;
    }
  }

  @media (max-width: 600px) {
    .detail-banner {
      margin-bottom: 1.5rem;
      padding-top: 2.5rem;
      padding-bottom: 1.25rem;
    }

    .banner-title,
    .detail-banner--project .banner-title {
      font-size: 1.9rem;
    }

    .detail-title {
      font-size: 1.5rem;
    }
  }
</style>
