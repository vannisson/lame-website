<script lang="ts">
  /**
   * Compartilhado entre instâncias: cada layout (Layout, DetailContent...) monta
   * o seu próprio ClientHydration. Sem isso, trocar de layout numa navegação
   * interna repetia a animação de entrada inteira.
   */
  let initialLoadDone = false
</script>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  /**
   * Controla a tela de carregamento.
   *
   * - Primeira visita: a tela já vem no HTML estático e some quando o app
   *   hidrata E a animação de entrada termina (o que acontecer por último).
   * - Navegação interna: só aparece se a próxima página demorar mais que
   *   ROUTE_DELAY_MS para carregar, e então fica visível por pelo menos
   *   ROUTE_MIN_VISIBLE_MS para não "piscar".
   */
  const ROUTE_DELAY_MS = 200
  const ROUTE_MIN_VISIBLE_MS = 400
  const MAX_VISIBLE_MS = 8000

  const isLoading = ref(!initialLoadDone)
  const isInitial = ref(!initialLoadDone)

  let contentResolved = false
  let introFinished = false
  let shownAt = 0
  let pendingTimer: ReturnType<typeof setTimeout> | undefined
  let hideTimer: ReturnType<typeof setTimeout> | undefined
  let safetyTimer: ReturnType<typeof setTimeout> | undefined

  function clearTimers() {
    clearTimeout(pendingTimer)
    clearTimeout(hideTimer)
    clearTimeout(safetyTimer)
  }

  function setPageLock(locked: boolean) {
    document.documentElement.classList.toggle('page-is-loading', locked)
  }

  function hide(minVisible = 0) {
    clearTimers()
    const remaining = Math.max(0, minVisible - (performance.now() - shownAt))
    hideTimer = setTimeout(() => {
      initialLoadDone = true
      isLoading.value = false
      isInitial.value = false
    }, remaining)
  }

  function tryFinishInitialLoad() {
    if (isInitial.value && contentResolved && introFinished) hide()
  }

  function onIntroFinished() {
    introFinished = true
    tryFinishInitialLoad()
  }

  function onPending() {
    if (isInitial.value) return
    clearTimers()
    pendingTimer = setTimeout(() => {
      shownAt = performance.now()
      isLoading.value = true
      setPageLock(true)
      safetyTimer = setTimeout(hide, MAX_VISIBLE_MS)
    }, ROUTE_DELAY_MS)
  }

  function onResolve() {
    if (isInitial.value) {
      contentResolved = true
      tryFinishInitialLoad()
      return
    }
    clearTimeout(pendingTimer)
    if (isLoading.value) hide(ROUTE_MIN_VISIBLE_MS)
  }

  onMounted(() => {
    if (!isInitial.value) return
    setPageLock(true)
    // Em hidratação o <Suspense> pode resolver antes do onMounted; tratamos os dois casos.
    contentResolved = true
    safetyTimer = setTimeout(hide, MAX_VISIBLE_MS)
    tryFinishInitialLoad()
  })

  onBeforeUnmount(() => {
    clearTimers()
    setPageLock(false)
  })
</script>

<template>
  <Suspense @pending="onPending" @resolve="onResolve">
    <slot />
  </Suspense>

  <Transition name="loading-fade" :duration="{ enter: 0, leave: 300 }" @after-leave="setPageLock(false)">
    <slot
      v-if="isLoading"
      name="fallback"
      :finish-animation="onIntroFinished"
      :initial="isInitial"
    />
  </Transition>
</template>

<style scoped>
  /* O fade de saída fica no LoadingScreen: o slot não herda o escopo deste componente. */
  :global(html.page-is-loading),
  :global(html.page-is-loading body) {
    overflow: hidden;
  }
</style>
