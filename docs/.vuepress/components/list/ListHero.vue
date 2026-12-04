<script setup lang="ts">
  /**
   * Cabeçalho das listagens: título, subtítulo com destaque e campo de busca.
   * A cor do destaque vem da variável CSS `--accent-color` definida pela página.
   */
  withDefaults(
    defineProps<{
      title: string
      subtitle?: string
      highlight?: string
      searchLabel?: string
      placeholder?: string
    }>(),
    {
      subtitle: '',
      highlight: '',
      searchLabel: 'Pesquisar',
      placeholder: 'Pesquisar',
    }
  )

  const query = defineModel<string>({ default: '' })
</script>

<template>
  <section class="list-hero">
    <v-container class="list-container">
      <h1 class="list-hero-title">{{ title }}</h1>
      <p v-if="subtitle || highlight" class="list-hero-subtitle">
        {{ subtitle }}
        <span v-if="highlight" class="list-hero-highlight">{{ highlight }}</span>
      </p>

      <div class="list-hero-search">
        <label class="search-bar">
          <v-icon size="18" class="search-icon" aria-hidden="true">mdi-magnify</v-icon>
          <span class="sr-only">{{ searchLabel }}</span>
          <input
            v-model="query"
            type="search"
            class="search-input"
            :placeholder="placeholder"
            autocomplete="off"
            enterkeyhint="search"
          />
          <button
            v-if="query"
            type="button"
            class="search-clear"
            aria-label="Limpar busca"
            @click="query = ''"
          >
            <v-icon size="18">mdi-close</v-icon>
          </button>
        </label>
      </div>
    </v-container>
  </section>
</template>

<style scoped>
  .list-hero {
    padding-top: 96px;
    padding-bottom: 32px;
  }

  .list-hero-title {
    margin: 0 0 0.75rem;
    font-weight: 800;
    font-size: clamp(2.4rem, 3vw + 1rem, 3.1rem);
    line-height: 1.1;
    color: #0a0e1c;
    text-align: center;
  }

  .list-hero-subtitle {
    margin: 0;
    font-size: 0.98rem;
    color: #5b6b7a;
    text-align: center;
    text-wrap: balance;
  }

  .list-hero-highlight {
    color: var(--accent-color, #2563eb);
    font-weight: 600;
  }

  .list-hero-search {
    margin-top: 2.25rem;
    display: flex;
    justify-content: center;
  }

  .search-bar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    max-width: 720px;
    padding: 0.55rem 0.9rem;
    border-radius: 999px;
    background: #fff;
    box-shadow: 0 7px 18px rgba(0, 0, 0, 0.1);
    cursor: text;
    transition: box-shadow 0.2s ease;
  }

  .search-bar:focus-within {
    box-shadow:
      0 7px 18px rgba(0, 0, 0, 0.1),
      0 0 0 2px var(--accent-color, #2563eb);
  }

  .search-icon {
    color: #818b9a;
  }

  .search-input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    font: inherit;
    font-size: 1rem;
    color: #111827;
    -webkit-appearance: none;
    appearance: none;
  }

  .search-input::-webkit-search-cancel-button {
    display: none;
  }

  .search-input::placeholder {
    color: #8a96a8;
  }

  .search-clear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: #818b9a;
    cursor: pointer;
  }

  .search-clear:hover {
    background: #f3f4f6;
    color: #111827;
  }

  @media (max-width: 700px) {
    .list-hero {
      padding-top: 88px;
      padding-bottom: 24px;
    }

    .list-hero-title,
    .list-hero-subtitle {
      text-align: left;
    }

    .list-hero-search {
      justify-content: flex-start;
    }
  }
</style>
