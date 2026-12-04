<script setup lang="ts">
  import { computed } from 'vue'
  import { BRAND, getContentType } from '../theme/contentTypes'

  const props = defineProps<{
    to: string
    type: string
    title: string
    description?: string
    image?: string
    date?: string
  }>()

  const config = computed(() => getContentType(props.type))
  const color = computed(() => config.value?.color ?? BRAND.blue)
</script>

<template>
  <v-card class="news-card" elevation="4" :to="to" :style="{ '--card-color': color }">
    <div class="news-image" :class="{ 'news-placeholder': !image }">
      <v-img v-if="image" :src="image" alt="" height="220" cover loading="lazy" />
      <v-icon v-else size="52" color="#ffffff99" aria-hidden="true">
        {{ config?.placeholderIcon }}
      </v-icon>

      <span class="news-chip">
        <v-icon class="chip-icon" aria-hidden="true">{{ config?.icon }}</v-icon>
        <span class="chip-text">{{ config?.label ?? 'Conteúdo' }}</span>
      </span>
    </div>

    <div class="news-content">
      <p class="news-title" role="heading" aria-level="3" :title="title">{{ title }}</p>
      <hr class="news-divider" />
      <p class="news-text">{{ description }}</p>
      <div class="news-footer">
        <span class="news-date">{{ date }}</span>
      </div>
    </div>
  </v-card>
</template>

<style scoped>
  /* ---------------- CHIP ---------------- */
  .news-chip {
    position: absolute;
    top: 12px;
    left: 12px;

    z-index: 1;
    background: var(--card-color);
    color: #fff;

    display: inline-flex;
    align-items: center;
    gap: 6px;

    padding: 6px 12px;
    border-radius: 999px;

    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;

    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }

  .chip-icon {
    font-size: 16px;
    line-height: 1;
    color: #ffffff;
    margin-top: 1px; /* micro-ajuste */
  }

  .chip-text {
    line-height: 1;
    padding-top: 1px;
    color: #ffffff;
  }

  /* ---------------- CARD BASE ---------------- */
  .news-card {
    border-radius: 20px;
    overflow: hidden;
    background: #fff;
    display: flex;
    flex-direction: column;
    transition: 0.25s ease;
    text-decoration: none !important;
  }

  .news-card * {
    text-decoration: none !important;
  }

  .news-card:hover,
  .news-card:focus-visible {
    transform: translateY(-4px);
    box-shadow: 0 10px 22px rgba(0, 0, 0, 0.15);
  }

  /* ---------------- IMAGE ---------------- */
  /* Força a área da imagem ser fixa e idêntica em todos os cards */
  .news-image {
    height: 220px !important;
    min-height: 220px !important;
    max-height: 220px !important;

    width: 100%;
    overflow: hidden;
    display: block;
    position: relative;
  }

  /* ---------------- PLACEHOLDER (sem imagem) ---------------- */
  /* Sem capa, o fundo já tem a cor da seção: o chip escurece para continuar legível. */
  .news-placeholder .news-chip {
    background: color-mix(in srgb, var(--card-color) 70%, #000);
  }

  .news-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--card-color);
  }

  /* ---------------- CONTENT ---------------- */
  .news-content {
    padding: 1rem 1.25rem 1.25rem;
  }

  /* ---------------- TITLE ---------------- */
  .news-title {
    padding: 0;
    border: 0;
    margin-top: 0;
    font-weight: 800;
    font-size: 1.05rem;
    line-height: 1.35;
    color: #0a0e1c;
    margin-bottom: 0;

    /* corte para 2 linhas */
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-word;

    /* garante altura consistente em todos os cards */
    min-height: calc(1.35rem * 2.2);
  }

  .news-divider {
    border: none;
    border-top: 2.5px solid var(--card-color);
    opacity: 0.4;
    margin: 0.4rem 0 0.5rem;
    width: 100%;
  }

  .news-text {
    font-size: 0.92rem;
    line-height: 1.6;
    color: #003b52;

    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;

    margin-bottom: 1rem;
  }

  .news-footer {
    font-size: 0.8rem;
    color: #6b7280;
  }
</style>
