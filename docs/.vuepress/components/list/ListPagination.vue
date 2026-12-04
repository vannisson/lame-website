<script setup lang="ts">
  import { computed, ref, watch } from 'vue'

  const props = withDefaults(
    defineProps<{
      totalPages: number
      /** Id do elemento para onde a página rola ao trocar de página. */
      scrollTarget?: string
    }>(),
    { scrollTarget: '' }
  )

  const page = defineModel<number>({ required: true })
  const pageInput = ref(String(page.value))

  watch(page, value => {
    pageInput.value = String(value)
  })

  // Janela de até 5 números ao redor da página atual.
  const pageNumbers = computed(() => {
    const span = 2
    const end = Math.min(props.totalPages, Math.max(1, page.value - span) + span * 2)
    const start = Math.max(1, end - span * 2)
    return Array.from({ length: end - start + 1 }, (_, index) => start + index)
  })

  function goTo(target: number) {
    const next = Math.min(Math.max(1, Math.trunc(target)), props.totalPages)
    if (!Number.isFinite(next)) {
      pageInput.value = String(page.value)
      return
    }
    pageInput.value = String(next)
    if (next === page.value) return
    page.value = next

    // Sem isso, o usuário trocava de página e continuava olhando o rodapé da lista.
    const anchor = props.scrollTarget && document.getElementById(props.scrollTarget)
    if (anchor) {
      const top = anchor.getBoundingClientRect().top + window.scrollY - 140
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="Paginação">
    <v-btn
      class="page-btn"
      variant="outlined"
      rounded
      size="small"
      :disabled="page === 1"
      @click="goTo(page - 1)"
    >
      <v-icon size="16" class="mr-1">mdi-chevron-left</v-icon>
      Anterior
    </v-btn>

    <div class="page-numbers">
      <button
        v-for="n in pageNumbers"
        :key="n"
        type="button"
        class="page-number"
        :class="{ active: n === page }"
        :aria-current="n === page ? 'page' : undefined"
        :aria-label="`Página ${n}`"
        @click="goTo(n)"
      >
        {{ n }}
      </button>
    </div>

    <label class="page-input">
      Ir para
      <input
        v-model="pageInput"
        type="number"
        inputmode="numeric"
        :min="1"
        :max="totalPages"
        @change="goTo(Number(pageInput))"
        @keydown.enter="goTo(Number(pageInput))"
      />
      <span>/ {{ totalPages }}</span>
    </label>

    <v-btn
      class="page-btn"
      variant="outlined"
      rounded
      size="small"
      :disabled="page === totalPages"
      @click="goTo(page + 1)"
    >
      Próxima
      <v-icon size="16" class="ml-1">mdi-chevron-right</v-icon>
    </v-btn>
  </nav>
</template>

<style scoped>
  .pagination {
    margin-top: 2rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .page-btn {
    text-transform: none;
    font-weight: 600;
    letter-spacing: normal;
  }

  .page-numbers {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }

  .page-number {
    min-width: 36px;
    min-height: 36px;
    padding: 0.35rem 0.7rem;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    background: #fff;
    color: #111827;
    font-weight: 600;
    cursor: pointer;
    transition:
      background 0.15s ease,
      color 0.15s ease,
      border-color 0.15s ease;
  }

  .page-number:hover {
    border-color: var(--accent-color, #2563eb);
    color: var(--accent-color, #2563eb);
  }

  .page-number.active {
    background: var(--accent-color, #2563eb);
    border-color: var(--accent-color, #2563eb);
    color: #fff;
  }

  .page-input {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.9rem;
    color: #4b5563;
  }

  .page-input input {
    width: 64px;
    padding: 0.3rem 0.45rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    background: #fff;
    font: inherit;
    font-size: 0.9rem;
  }

  /* No celular: números em cima, botões e "ir para" numa linha só embaixo. */
  @media (max-width: 600px) {
    .pagination {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }

    .page-numbers {
      grid-column: 1 / -1;
      grid-row: 1;
      justify-content: center;
    }

    .page-input {
      display: none;
    }
  }
</style>
