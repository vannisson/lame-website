<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  const isMounted = ref(false)
  const isReady = ref(false)
  const initialMinimumVisibleTime = 400
  const routeLoadingDelay = 160
  const maximumVisibleTime = 10000

  let hasCompletedInitialLoad = false
  let hasResolvedInitialContent = false
  let hasFinishedInitialAnimation = false
  let loadingStartedAt = Date.now()
  let minimumVisibleTime = initialMinimumVisibleTime
  let pendingTimer: ReturnType<typeof setTimeout> | undefined
  let revealTimer: ReturnType<typeof setTimeout> | undefined
  let safetyTimer: ReturnType<typeof setTimeout> | undefined

  function lockPage() {
    document.documentElement.classList.add('page-is-loading')
  }

  function unlockPage() {
    document.documentElement.classList.remove('page-is-loading')
  }

  function showLoading(minimumTime = 0, startedAt = Date.now()) {
    clearTimeout(pendingTimer)
    clearTimeout(revealTimer)
    clearTimeout(safetyTimer)
    loadingStartedAt = startedAt
    minimumVisibleTime = minimumTime
    isReady.value = false
    lockPage()
    safetyTimer = setTimeout(revealContent, maximumVisibleTime)
  }

  function revealContent() {
    clearTimeout(safetyTimer)

    const elapsed = Date.now() - loadingStartedAt
    const remaining = Math.max(0, minimumVisibleTime - elapsed)

    revealTimer = setTimeout(() => {
      requestAnimationFrame(() => {
        hasCompletedInitialLoad = true
        isReady.value = true
      })
    }, remaining)
  }

  function handlePending() {
    if (!hasCompletedInitialLoad) return

    clearTimeout(pendingTimer)
    pendingTimer = setTimeout(() => {
      showLoading()
    }, routeLoadingDelay)
  }

  function handleResolve() {
    clearTimeout(pendingTimer)

    if (!hasCompletedInitialLoad) {
      hasResolvedInitialContent = true

      if (hasFinishedInitialAnimation) {
        revealContent()
      }
    } else if (!isReady.value) {
      revealContent()
    }
  }

  function handleAnimationFinished() {
    if (hasCompletedInitialLoad) return

    hasFinishedInitialAnimation = true

    if (hasResolvedInitialContent) {
      revealContent()
    }
  }

  onMounted(() => {
    showLoading(initialMinimumVisibleTime, performance.timeOrigin)
    isMounted.value = true
  })

  onBeforeUnmount(() => {
    clearTimeout(pendingTimer)
    clearTimeout(revealTimer)
    clearTimeout(safetyTimer)
    unlockPage()
  })
</script>

<template>
  <Suspense v-if="isMounted" @pending="handlePending" @resolve="handleResolve">
    <template #default>
      <slot />
    </template>
    <template #fallback>
      <div aria-hidden="true"></div>
    </template>
  </Suspense>

  <Transition name="loading-fade" @after-leave="unlockPage">
    <slot
      v-if="!isReady"
      name="fallback"
      :finish-animation="handleAnimationFinished"
    />
  </Transition>
</template>

<style scoped>
  .loading-fade-leave-active {
    transition: opacity 220ms ease;
  }

  .loading-fade-leave-to {
    opacity: 0;
  }

  :global(html.page-is-loading),
  :global(html.page-is-loading body) {
    overflow: hidden;
  }

  @media (prefers-reduced-motion: reduce) {
    .loading-fade-leave-active {
      transition-duration: 1ms;
    }
  }
</style>
