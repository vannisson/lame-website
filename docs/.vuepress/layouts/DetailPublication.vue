<script setup lang="ts">
  import { computed } from 'vue'
  import { usePageData, usePageFrontmatter } from '@vuepress/client'
  import SiteShell from '../components/SiteShell.vue'
  import { CONTENT_TYPES } from '../theme/contentTypes'

  /**
   * Página individual de uma publicação. Não é linkada pela listagem (que leva
   * direto à fonte), mas existe no sitemap e chega por buscadores — por isso
   * agora tem navbar, rodapé e um caminho de volta para a lista.
   */
  const page = usePageData()
  const fm = usePageFrontmatter<Record<string, any>>()
  const accent = CONTENT_TYPES.publicacao.color

  const title = computed(() => fm.value.title || page.value.title || 'Publicação acadêmica')
  const authors = computed(() => String(fm.value.authors ?? '').trim())
  const conference = computed(() => fm.value.conference || '')
  const year = computed(() => fm.value.year || '')
  const download = computed(() => fm.value.download || '')
  const sourceUrl = computed(() => fm.value.sourceUrl || '')
</script>

<template>
  <SiteShell main-class="publication-main">
    <section class="publication-detail" :style="{ '--accent-color': accent }">
      <v-container class="detail-container">
        <RouterLink to="/publicacoes/" class="back-link">
          <v-icon size="18" aria-hidden="true">mdi-arrow-left</v-icon>
          Todas as publicações
        </RouterLink>

        <article class="detail-card">
          <div class="detail-header">
            <div class="detail-icon-circle" aria-hidden="true">
              <v-icon size="30" class="detail-icon">mdi-file-document-outline</v-icon>
            </div>

            <div class="detail-heading">
              <h1 class="detail-title">{{ title }}</h1>
              <p v-if="authors" class="detail-authors">{{ authors }}</p>
              <p v-if="conference || year" class="detail-meta">
                <span v-if="conference">{{ conference }}</span>
                <span v-if="conference && year" class="dot" aria-hidden="true">•</span>
                <span v-if="year">{{ year }}</span>
              </p>
            </div>
          </div>

          <div class="detail-actions">
            <v-btn
              v-if="download"
              class="detail-btn"
              :color="accent"
              variant="flat"
              rounded
              size="small"
              :href="download"
              target="_blank"
              rel="noopener"
            >
              <v-icon size="16" class="mr-1">mdi-download</v-icon>
              Baixar PDF
            </v-btn>

            <v-btn
              class="detail-btn"
              :color="accent"
              variant="outlined"
              rounded
              size="small"
              :href="sourceUrl || undefined"
              :target="sourceUrl ? '_blank' : undefined"
              :rel="sourceUrl ? 'noopener noreferrer' : undefined"
              :disabled="!sourceUrl"
            >
              <v-icon size="16" class="mr-1">mdi-open-in-new</v-icon>
              Fonte original
            </v-btn>
          </div>
        </article>
      </v-container>
    </section>
  </SiteShell>
</template>

<style scoped>
  .publication-detail {
    min-height: calc(100vh - 320px);
    margin-top: 100px;
    padding: 2rem 0 4rem;
    background: #f3f4f6;
  }

  .detail-container {
    max-width: 900px !important;
    margin-inline: auto;
    padding-inline: clamp(1rem, 4vw, 2.5rem) !important;
  }

  .back-link {
    display: inline-flex;
    min-height: 40px;
    align-items: center;
    gap: 0.35rem;
    margin-bottom: 1.25rem;
    font-size: 0.9rem;
    font-weight: 600;
    color: #3d8a3e;
    text-decoration: none;
  }

  .back-link:hover {
    text-decoration: underline;
  }

  .detail-card {
    padding: 1.8rem 1.9rem;
    border-radius: 28px;
    background: #fff;
    box-shadow: 0 18px 45px rgba(0, 0, 0, 0.14);
  }

  .detail-header {
    display: flex;
    align-items: flex-start;
    gap: 1.2rem;
    margin-bottom: 1.4rem;
  }

  .detail-icon-circle {
    flex-shrink: 0;
    width: 54px;
    height: 54px;
    border-radius: 999px;
    background: #eaf5ea;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .detail-icon {
    color: var(--accent-color);
  }

  .detail-heading {
    min-width: 0;
  }

  .detail-title {
    margin: 0 0 0.35rem;
    padding: 0;
    border: 0;
    font-size: 1.25rem;
    font-weight: 700;
    line-height: 1.4;
    color: #111827;
    overflow-wrap: break-word;
  }

  .detail-authors {
    margin: 0 0 0.4rem;
    font-size: 0.9rem;
    line-height: 1.5;
    color: #4b5563;
  }

  .detail-meta {
    margin: 0;
    font-size: 0.85rem;
    color: #6b7280;
  }

  .detail-meta .dot {
    margin-inline: 0.35rem;
  }

  .detail-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.7rem;
    margin-top: 0.75rem;
  }

  .detail-btn {
    text-transform: none;
    font-weight: 600;
    letter-spacing: normal;
  }

  @media (max-width: 700px) {
    .detail-card {
      padding: 1.3rem;
      border-radius: 22px;
    }

    .detail-header {
      flex-direction: column;
      gap: 0.85rem;
    }

    .detail-icon-circle {
      width: 44px;
      height: 44px;
    }
  }
</style>
