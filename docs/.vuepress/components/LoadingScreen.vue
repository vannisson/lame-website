<script setup lang="ts">
  import { onBeforeUnmount, onMounted } from 'vue'

  /**
   * Tela de carregamento com o logo do LAME "sendo escrito".
   *
   * O logo real (raster nítido) é revelado por máscaras SVG que percorrem o
   * traçado do L, da onda e do "ame". Substitui o vídeo WebM de 2,7 MB que
   * rodava acelerado em 3x e perdia qualidade.
   *
   * A tela vem renderizada no HTML estático, então a animação começa no
   * primeiro paint, antes mesmo do JavaScript carregar. Por isso o evento
   * `finished` é calculado a partir do início da navegação.
   */
  const emit = defineEmits<{ finished: [] }>()

  let timer: ReturnType<typeof setTimeout> | undefined

  onMounted(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const remaining = reducedMotion ? 0 : Math.max(0, INTRO_DURATION_MS - performance.now())
    timer = setTimeout(() => emit('finished'), remaining)
  })

  onBeforeUnmount(() => clearTimeout(timer))
</script>

<script lang="ts">
  /** Duração da animação de entrada (ms). Mantenha em sincronia com o CSS. */
  export const INTRO_DURATION_MS = 1100
</script>

<template>
  <div class="lame-loader" role="status" aria-live="polite">
    <svg
      class="lame-loader-mark"
      viewBox="0 0 818 536"
      aria-hidden="true"
      focusable="false"
    >
      <!--
        O logo é dividido em três camadas por cor; cada uma tem a própria máscara.
        Assim o traço do L não revela o pedaço da onda verde que cruza a letra.
      -->
      <defs>
        <mask id="lame-mask-l" maskUnits="userSpaceOnUse" x="-60" y="-60" width="940" height="660">
          <path
            class="stroke stroke-l"
            pathLength="1"
            stroke-width="76"
            d="M 236 224 C 290 172, 352 112, 346 46 C 342 6, 292 2, 266 54 C 232 128, 192 248, 160 330 C 130 408, 100 456, 56 458 C 30 459, 14 444, 20 426"
          />
        </mask>
        <mask id="lame-mask-wave" maskUnits="userSpaceOnUse" x="-60" y="-60" width="940" height="660">
          <path
            class="stroke stroke-wave"
            pathLength="1"
            stroke-width="86"
            d="M 46 434 C 8 432, -2 394, 30 372 C 70 345, 150 352, 230 392 C 330 438, 450 506, 570 512 C 680 518, 760 462, 808 404"
          />
        </mask>
        <mask id="lame-mask-word" maskUnits="userSpaceOnUse" x="-60" y="-60" width="940" height="660">
          <rect class="stroke-word" x="282" y="196" width="540" height="176" fill="#fff" />
        </mask>
      </defs>

      <g class="mark-draw">
        <image href="/imgs/brand/lame-mark-orange.webp" width="818" height="536" mask="url(#lame-mask-l)" />
        <image href="/imgs/brand/lame-mark-green.webp" width="818" height="536" mask="url(#lame-mask-wave)" />
        <image href="/imgs/brand/lame-mark-blue.webp" width="818" height="536" mask="url(#lame-mask-word)" />
      </g>

      <!-- Camadas finais sem máscara: garantem o logo íntegro ao fim do traçado. -->
      <g class="mark-settle">
        <image href="/imgs/brand/lame-mark-orange.webp" width="818" height="536" />
        <image href="/imgs/brand/lame-mark-green.webp" width="818" height="536" />
        <image href="/imgs/brand/lame-mark-blue.webp" width="818" height="536" />
      </g>
    </svg>

    <div class="lame-loader-bar" aria-hidden="true"><span></span></div>
    <p class="lame-loader-label">Carregando…</p>
  </div>
</template>

<style scoped>
  .lame-loader {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1.25rem;
    padding: 1.5rem;
    background: #fff;
  }

  /* Saída controlada pelo <Transition name="loading-fade"> do ClientHydration. */
  .lame-loader.loading-fade-leave-active {
    transition: opacity 300ms ease;
  }

  .lame-loader.loading-fade-leave-to {
    opacity: 0;
  }

  .lame-loader-mark {
    display: block;
    width: min(220px, 56vw);
    height: auto;
    overflow: visible;
    animation: mark-breathe 2.4s ease-in-out 1.1s infinite;
  }

  /* Traçados que revelam o logo. pathLength=1 normaliza o tamanho de cada caminho. */
  .stroke {
    fill: none;
    stroke: #fff;
    stroke-linecap: round;
    stroke-linejoin: round;
    /* Gap maior que o traço e offset > 1: nenhum "pingo" da ponta arredondada aparece antes da hora. */
    stroke-dasharray: 1 1.1;
    stroke-dashoffset: 1.05;
    animation: draw var(--duration) cubic-bezier(0.65, 0, 0.35, 1) var(--delay) forwards;
  }

  .stroke-l {
    --duration: 520ms;
    --delay: 0ms;
  }

  .stroke-wave {
    --duration: 520ms;
    --delay: 360ms;
  }

  .stroke-word {
    transform-box: fill-box;
    transform-origin: left center;
    transform: scaleX(0);
    animation: wipe 380ms cubic-bezier(0.33, 1, 0.68, 1) 620ms forwards;
  }

  .mark-settle {
    opacity: 0;
    animation: settle 200ms ease-out 900ms forwards;
  }

  .lame-loader-bar {
    position: relative;
    width: min(140px, 40vw);
    height: 3px;
    overflow: hidden;
    border-radius: 999px;
    background: #eef0f3;
  }

  .lame-loader-bar span {
    position: absolute;
    inset: 0;
    width: 40%;
    border-radius: inherit;
    background: linear-gradient(90deg, #f68700, #56b057, #1d3a8a);
    animation: progress 1.1s cubic-bezier(0.65, 0, 0.35, 1) infinite;
  }

  .lame-loader-label {
    margin: 0;
    font-family: 'Poppins', sans-serif;
    font-size: 0.875rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    color: #003b52;
    opacity: 0.8;
  }

  @keyframes draw {
    to {
      stroke-dashoffset: 0;
    }
  }

  @keyframes wipe {
    to {
      transform: scaleX(1);
    }
  }

  @keyframes settle {
    to {
      opacity: 1;
    }
  }

  @keyframes mark-breathe {
    0%,
    100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.03);
    }
  }

  @keyframes progress {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(250%);
    }
  }

  /* Sem animação: logo estático, sem traçado nem barra em movimento. */
  @media (prefers-reduced-motion: reduce) {
    .stroke,
    .stroke-word,
    .mark-settle,
    .lame-loader-mark,
    .lame-loader-bar span {
      animation: none !important;
    }

    .mark-settle {
      opacity: 1;
    }

    .lame-loader-bar {
      display: none;
    }
  }
</style>
