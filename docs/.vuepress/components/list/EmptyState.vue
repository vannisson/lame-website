<script setup lang="ts">
  withDefaults(
    defineProps<{
      icon?: string
      title: string
      query?: string
    }>(),
    { icon: 'mdi-text-search', query: '' }
  )
</script>

<template>
  <div class="empty-state" role="status">
    <v-icon size="48" color="#b0bec5" class="empty-icon">{{ icon }}</v-icon>
    <p class="empty-title">{{ title }}</p>
    <p v-if="query" class="empty-subtitle">Não encontramos resultados para "{{ query }}".</p>
    <p v-else class="empty-subtitle">Ainda não há itens publicados aqui.</p>
  </div>
</template>

<style scoped>
  .empty-state {
    grid-column: 1 / -1;
    flex: 1;
    min-height: 350px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 3rem 1rem;
    text-align: center;
  }

  .empty-icon {
    margin-bottom: 0.5rem;
    opacity: 0.7;
  }

  .empty-title {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
    color: #4a5568;
  }

  .empty-subtitle {
    margin: 0;
    font-size: 0.95rem;
    color: #6b7280;
    overflow-wrap: anywhere;
  }
</style>
