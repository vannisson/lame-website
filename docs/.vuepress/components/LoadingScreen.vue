<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  const emit = defineEmits<{
    finished: []
  }>()

  const video = ref<HTMLVideoElement>()
  const playbackRate = 1.6
  let hasFinished = false
  let reducedMotionTimer: ReturnType<typeof setTimeout> | undefined

  function finishAnimation() {
    if (hasFinished) return
    hasFinished = true
    emit('finished')
  }

  function prepareVideo() {
    if (!video.value) return
    video.value.defaultPlaybackRate = playbackRate
    video.value.playbackRate = playbackRate
  }

  function restartAnimation() {
    finishAnimation()

    if (!video.value) return
    video.value.currentTime = 0
    prepareVideo()
    void video.value.play().catch(() => undefined)
  }

  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reducedMotionTimer = setTimeout(finishAnimation, 400)
      return
    }

    if (video.value?.ended) {
      restartAnimation()
    } else {
      prepareVideo()
    }
  })

  onBeforeUnmount(() => {
    clearTimeout(reducedMotionTimer)
  })
</script>

<template>
  <div class="ssr-loading" role="status" aria-live="polite" aria-label="Carregando">
    <video
      ref="video"
      class="ssr-loading-video"
      autoplay
      muted
      playsinline
      preload="auto"
      poster="/imgs/header/icon_lame.svg"
      aria-hidden="true"
      @loadedmetadata="prepareVideo"
      @ended="restartAnimation"
      @error="finishAnimation"
    >
      <source src="/loading/lame_loading_transparente.webm" type="video/webm" />
    </video>

    <img class="ssr-loading-static" src="/imgs/header/icon_lame.svg" alt="" aria-hidden="true" />
    <p class="ssr-loading-label">Carregando...</p>
  </div>
</template>

<style scoped>
  .ssr-loading {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 1.5rem;
    background: #fff;
  }

  .ssr-loading-video {
    display: block;
    width: min(240px, 64vw);
    max-height: 52vh;
    object-fit: contain;
  }

  .ssr-loading-static {
    display: none;
  }

  .ssr-loading-label {
    color: #003b52;
    margin: 1rem 0 0;
    font-family: 'Poppins', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  @media (prefers-reduced-motion: reduce) {
    .ssr-loading-video {
      display: none;
    }

    .ssr-loading-static {
      display: block;
      width: 96px;
      height: 96px;
    }
  }
</style>
