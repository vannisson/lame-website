<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import CoverPlaceholder from '../CoverPlaceholder.vue'

  type RelatedItem = { path: string; title: string; image: string }

  const props = withDefaults(
    defineProps<{
      heading: string
      items: RelatedItem[]
      typeLabel?: string
      placeholderIcon?: string
      color?: string
      perPage?: number
    }>(),
    {
      typeLabel: '',
      placeholderIcon: 'mdi-book-open-page-variant-outline',
      color: '#9ca3af',
      perPage: 3,
    }
  )

  const page = ref(0)
  const pageCount = computed(() => Math.max(1, Math.ceil(props.items.length / props.perPage)))
  const visible = computed(() =>
    props.items.slice(page.value * props.perPage, (page.value + 1) * props.perPage)
  )

  // Ao navegar para outro item, volta para o início do carrossel.
  watch(
    () => props.items,
    () => (page.value = 0)
  )

  function step(direction: 1 | -1) {
    page.value = (page.value + direction + pageCount.value) % pageCount.value
  }
</script>

<template>
  <section class="related" :aria-label="heading">
    <div class="related-header">
      <div class="related-title-wrapper">
        <h2 class="related-title">{{ heading }}</h2>
        <span class="related-line" aria-hidden="true"></span>
      </div>

      <div v-if="pageCount > 1" class="related-nav">
        <button type="button" class="related-nav-btn" aria-label="Anteriores" @click="step(-1)">
          <v-icon size="18">mdi-chevron-left</v-icon>
        </button>
        <button type="button" class="related-nav-btn" aria-label="Próximos" @click="step(1)">
          <v-icon size="18">mdi-chevron-right</v-icon>
        </button>
      </div>
    </div>

    <div class="related-grid">
      <RouterLink v-for="item in visible" :key="item.path" :to="item.path" class="related-card">
        <div class="related-media">
          <v-img v-if="item.image" :src="item.image" alt="" cover class="related-img" />
          <CoverPlaceholder
            v-else
            class="related-placeholder"
            :color="color"
            :icon="placeholderIcon"
            :icon-size="28"
          />
        </div>

        <div class="related-body">
          <p v-if="typeLabel" class="related-type">{{ typeLabel }}</p>
          <p class="related-text">{{ item.title }}</p>
        </div>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
  .related {
    margin-top: 2.5rem;
    padding-bottom: 1.6rem;
  }

  .related-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.2rem;
  }

  .related-title-wrapper {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
  }

  .related-title {
    margin: 0;
    padding: 0;
    border: 0;
    font-size: 1.05rem;
    font-weight: 700;
    color: #111827;
    white-space: nowrap;
  }

  .related-line {
    flex: 1;
    height: 3px;
    border-radius: 999px;
    background: var(--accent-color);
  }

  .related-nav {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .related-nav-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    padding: 0;
    border: 1px solid #d1d5db;
    border-radius: 999px;
    background: #fff;
    cursor: pointer;
  }

  .related-nav-btn:hover {
    background: #f3f4f6;
  }

  .related-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
  }

  .related-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.12);
    color: inherit;
    text-decoration: none;
    transition:
      transform 0.16s ease,
      box-shadow 0.16s ease;
  }

  .related-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.16);
  }

  .related-media {
    height: 155px;
  }

  .related-img,
  .related-placeholder {
    width: 100%;
    height: 100%;
  }

  .related-placeholder {
    --cover-icon-box: 58px;
  }

  .related-body {
    padding: 0.85rem 1rem 1.1rem;
  }

  .related-type {
    margin: 0 0 0.25rem;
    font-size: 0.75rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--accent-color);
  }

  .related-text {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 500;
    color: #111827;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  @media (max-width: 900px) {
    .related-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  /* No celular vira um carrossel horizontal com rolagem por toque. */
  @media (max-width: 640px) {
    .related-grid {
      display: flex;
      gap: 1rem;
      margin-inline: calc(-1 * clamp(1rem, 4vw, 2.5rem));
      padding: 0.25rem clamp(1rem, 4vw, 2.5rem) 1.25rem;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-padding-inline: clamp(1rem, 4vw, 2.5rem);
      scrollbar-width: none;
    }

    .related-grid::-webkit-scrollbar {
      display: none;
    }

    .related-card {
      flex: 0 0 78%;
      scroll-snap-align: start;
    }
  }
</style>
