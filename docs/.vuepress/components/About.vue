<template>
  <div class="page-wrapper about-page">
    <div class="about-parallax" aria-hidden="true"></div>

    <!-- ============ HERO / NOSSA HISTÓRIA ============ -->
    <section class="hero">
      <div class="hero-row">
        <!-- Imagem (esquerda) -->
        <div class="hero-image-col">
          <div class="hero-slider">
            <v-carousel
              v-model="historyIndex"
              show-arrows="hover"
              hide-delimiter-background
              :cycle="allowCarouselMotion"
              delimiter-icon="mdi-circle"
              class="hero-carousel"
            >
              <v-carousel-item v-for="(slide, i) in historySlides" :key="slide.src" :value="i">
                <v-img
                  :src="slide.src"
                  :alt="slide.alt"
                  :aspect-ratio="16 / 9"
                  cover
                  class="hero-figure"
                />
              </v-carousel-item>
            </v-carousel>
          </div>
        </div>

        <!-- Card de texto (direita) -->
        <div class="hero-text-col">
          <div class="hero-card">
            <h1 class="hero-title">Nossa História</h1>

            <p class="hero-text">
              O Laboratório do Manuscrito Escolar (LAME), criado em 2010 pelo professor Dr. Eduardo
              Calil (Ufal), é dedicado a observar a escrita em processo, dentro da sala de aula. O
              Sistema Ramos registra, em tempo real, as ações do escrevente — rasuras, gestos e
              verbalizações — enquanto o texto nasce. Nosso acervo reúne manuscritos e registros
              coletados desde 1989, permitindo compreender e valorizar a gênese do manuscrito
              escolar ao longo de mais de três décadas.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ O QUE FAZEMOS ============ -->
    <section class="section section-what">
      <v-container>
        <div class="card card-center">
          <h2 class="section-title center">O que fazemos?</h2>
          <p class="section-text center">
            Investigamos práticas de escrita desenvolvidas no ambiente escolar, valorizando o
            processo de produção textual e o manuscrito escolar como testemunho da formação
            intelectual, social e cultural estudantil. No LAME, cada linha escrita por uma criança
            ou jovem é vista como expressão viva de conhecimento em construção.
          </p>
        </div>
      </v-container>
    </section>

    <!-- ============ ONDE ESTAMOS ============ -->
    <section class="section section-where">
      <div class="hero-row">
        <div class="hero-image-col">
          <div class="hero-slider">
            <v-carousel
              v-model="buildingIndex"
              show-arrows="hover"
              hide-delimiter-background
              delimiter-icon="mdi-circle"
              :cycle="allowCarouselMotion"
              class="hero-carousel"
            >
              <v-carousel-item v-for="(slide, i) in buildingSlides" :key="slide.src" :value="i">
                <v-img
                  :src="slide.src"
                  :alt="slide.alt"
                  :aspect-ratio="16 / 9"
                  cover
                  class="hero-figure"
                />
              </v-carousel-item>
            </v-carousel>
          </div>
        </div>
        <!-- Card de texto (direita) -->
        <div class="hero-text-col">
          <div class="hero-card">
            <h2 class="hero-title">Onde estamos?</h2>

            <p class="hero-text">
              Estamos no campus da Universidade Federal de Alagoas (FALE/CEPEL), onde acolhemos
              pesquisadores, estudantes e professores que desejam conhecer o acervo e os métodos que
              utilizamos para registrar a escrita em movimento. Nosso espaço integra salas de
              coleta, observação e formação continuada, conectando ensino, pesquisa e extensão.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ COMO CHEGAR ============ -->
    <section class="section section-how">
      <v-container>
        <div class="card card-how">
          <h2 class="section-title center">Como chegar?</h2>

          <div class="map-shell">
            <div class="map-card">
              <iframe
                class="map-frame"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3934.4629363887884!2d-35.77555282422561!3d-9.555301800530039!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7014830d0d086a9%3A0xfc0c8c19056a9619!2sFALE%2FUFAL%20-%20Faculdade%20de%20Letras!5e0!3m2!1spt-BR!2sbr!4v1764984590488!5m2!1spt-BR!2sbr"
                title="Mapa: FALE/UFAL — Faculdade de Letras, Maceió"
                allowfullscreen
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
            <p class="map-address">
              Av. Lourival Melo Mota, s/n - Tabuleiro do Martins, Maceió - AL, CEP 57072-900.
              Universidade Federal de Alagoas, Faculdade de Letras (FALE) · Centro de Pesquisa em
              Educação e Linguagem (CEPEL).
            </p>
          </div>
        </div>
      </v-container>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  const allowCarouselMotion = ref(false)
  let desktopMedia: MediaQueryList | undefined
  let reducedMotionMedia: MediaQueryList | undefined

  function updateCarouselMotion() {
    allowCarouselMotion.value = Boolean(desktopMedia?.matches && !reducedMotionMedia?.matches)
  }

  /*
   * O v-carousel só monta a imagem do slide ativo, então cada foto só começava
   * a baixar quando o slide aparecia. Depois que a página termina de carregar,
   * baixamos e decodificamos todas em segundo plano: a troca de slide fica
   * instantânea, sem competir com o carregamento inicial.
   */
  const preloaded: HTMLImageElement[] = []

  function preloadSlides() {
    for (const { src } of [...historySlides, ...buildingSlides]) {
      const img = new Image()
      img.decoding = 'async'
      img.src = src
      img.decode?.().catch(() => {})
      preloaded.push(img)
    }
  }

  function schedulePreload() {
    const run = () =>
      'requestIdleCallback' in window
        ? window.requestIdleCallback(preloadSlides, { timeout: 2000 })
        : window.setTimeout(preloadSlides, 300)
    if (document.readyState === 'complete') run()
    else window.addEventListener('load', run, { once: true })
  }

  onMounted(() => {
    schedulePreload()
    desktopMedia = window.matchMedia('(min-width: 960px)')
    reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    updateCarouselMotion()
    desktopMedia.addEventListener('change', updateCarouselMotion)
    reducedMotionMedia.addEventListener('change', updateCarouselMotion)
  })

  onBeforeUnmount(() => {
    desktopMedia?.removeEventListener('change', updateCarouselMotion)
    reducedMotionMedia?.removeEventListener('change', updateCarouselMotion)
  })

  const historySlides = [
    { src: '/imgs/about/about_07.jpeg', alt: 'Estudantes em observação no laboratório' },
    { src: '/imgs/about/about_06.webp', alt: 'Estudantes em observação no laboratório' },
    { src: '/imgs/about/about_00.webp', alt: 'Registro de campo do LAME' },
    { src: '/imgs/about/about_02.jpg', alt: 'Acervo de manuscritos em análise' },
    { src: '/imgs/about/about_04.jpeg', alt: 'Estudantes em observação no laboratório' },
    { src: '/imgs/about/about_05.webp', alt: 'Estudantes em observação no laboratório' },
    { src: '/imgs/about/about_01.webp', alt: 'Equipe em atividade formativa' },
  ]

  const historyIndex = ref(0)
  const buildingSlides = [
    { src: '/imgs/about/fale01.jpg', alt: 'Prédio da Faculdade de Letras (FALE/UFAL)' },
    { src: '/imgs/about/fale02.webp', alt: 'Entrada da Faculdade de Letras (FALE/UFAL)' },
  ]
  const buildingIndex = ref(0)
</script>

<style scoped>
  /* ========== PARALLAX NO FUNDO DA PÁGINA TODA ========== */

  .about-page {
    position: relative;
    min-height: 100vh;
    z-index: 0;
    isolation: isolate;
    background-color: #f6f6f6;
    overflow-x: clip;
  }

  .about-parallax {
    position: sticky;
    top: 0;
    z-index: 0;
    width: 100%;
    height: 100svh;
    margin-bottom: -100svh;
    background-image: url('/imgs/about/background.webp');
    background-position: center;
    background-size: cover;
    background-repeat: no-repeat;
    pointer-events: none;
    transform: translateZ(0);
    backface-visibility: hidden;
  }

  .about-page > section {
    position: relative;
    z-index: 1;
  }

  /* ========== HERO / NOSSA HISTÓRIA ========== */

  .hero {
    position: relative;
    padding-top: 96px;
    padding-bottom: 80px;
  }

  /*
   * Imagem à esquerda (com respiro da borda) e card de texto encostado na
   * borda direita. Grade em vez de v-row/v-col: antes a imagem tinha altura
   * fixa e encostava na borda esquerda entre 960 e 1440px.
   */
  .hero-row {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    align-items: center;
    gap: clamp(1.5rem, 3vw, 3rem);
    width: 100%;
    padding-left: max(clamp(1rem, 4vw, 3rem), calc((100vw - 1600px) / 2));
  }

  .hero-image-col {
    display: flex;
    justify-content: center;
    align-items: center;
    min-width: 0;
    z-index: 1;
  }

  .hero-slider {
    width: 100%;
    max-width: 820px;
    display: flex;
    flex-direction: column;
  }

  .hero-carousel {
    width: 100%;
    height: auto !important;
    aspect-ratio: 16 / 9;
    border-radius: 32px;
    overflow: hidden;
    box-shadow: 0 22px 48px rgba(0, 0, 0, 0.18);
  }

  .hero-carousel :deep(.v-window__container),
  .hero-carousel :deep(.v-window-item),
  .hero-carousel :deep(.v-carousel-item) {
    height: 100%;
  }

  .hero-figure {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    background: #f2f4f7;
  }

  :deep(.v-carousel__controls) {
    bottom: 10px;
  }

  /* Indicadores discretos: os padrões do Vuetify cobriam boa parte da foto no celular. */
  :deep(.v-carousel__controls .v-btn) {
    width: 24px;
    height: 24px;
    margin: 0 2px;
    color: #ffffff !important;
    opacity: 0.7;
  }

  :deep(.v-carousel__controls .v-btn .v-icon) {
    font-size: 10px;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
  }

  :deep(.v-carousel__controls .v-btn.v-btn--active) {
    opacity: 1;
  }

  .hero-text-col {
    display: flex;
    align-items: flex-start;
    min-width: 0;
    background-color: white;
    border-radius: 48px 0 0 48px;
    box-shadow: 0 22px 48px rgba(0, 0, 0, 0.08);
  }

  .hero-card {
    background-color: #ffffff;
    border-radius: 48px 0 0 48px;
    padding: clamp(2rem, 3vw, 2.75rem);
    width: 100%;
    max-width: 720px;
    margin-left: auto;
    margin-right: auto;
  }

  .section-where .hero-card {
    max-width: 720px;
  }

  .hero-title {
    padding: 0;
    border: 0;
    font-weight: 800;
    font-size: clamp(2.4rem, 3vw + 1rem, 3.1rem);
    line-height: 1.1;
    color: #0a0e1c;
    margin: 0 0 1rem;
    max-width: 100%;
    text-align: center;
  }

  .hero-text {
    color: #003b52;
    font-weight: 300;
    font-size: 1.1rem;
    line-height: 1.8;
    margin: 0 0 0.75rem;
    max-width: 100%;
    text-align: center;
  }

  .section .hero-text {
    font-size: 1.1rem;
  }

  /* ========== SEÇÕES GENÉRICAS ========== */

  .section {
    padding-block: clamp(3rem, 6vw, 4.25rem);
    content-visibility: auto;
    contain-intrinsic-size: auto 700px;
  }

  .card {
    padding: clamp(2.5rem, 4vw, 3.25rem);
  }

  .card-center {
    max-width: 960px;
    margin-inline: auto;
    text-align: center;
  }

  .section-title {
    padding: 0;
    border: 0;
    font-weight: 800;
    font-size: clamp(2.4rem, 3vw + 1rem, 3.1rem);
    line-height: 1.2;
    color: #0a0e1c;
    margin: 0 0 1.25rem;
  }

  .section-text {
    color: #003b52;
    font-weight: 300;
    font-size: 1.1rem;
    line-height: 1.8;
    margin: 0 0 0.75rem;
  }

  .center {
    text-align: center;
  }

  /* ========== O QUE FAZEMOS (faixa branca 100%) ========== */

  .section-what {
    background: #ffffff; /* faixa branca de fora a fora */
  }

  /* deixa o card um pouco mais largo visualmente */
  .section-what .card-center {
    max-width: 1100px;
  }

  /* ========== ONDE ESTAMOS (card tipo hero, invertido) ========== */

  .section-where {
    background: transparent; /* deixa o parallax aparecer nas laterais */
  }

  /* ========== COMO CHEGAR (faixa branca 100%) ========== */

  .section-how {
    background: #ffffff; /* faixa branca de fora a fora */
  }

  .card-how {
    max-width: 1200px;
    margin-inline: auto;
  }

  .map-shell {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    margin-top: 2rem;
  }

  .map-card {
    width: 100%;
    border-radius: 32px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
    overflow: hidden;
    max-width: 1100px;
  }

  .map-frame {
    display: block;
    width: 100%;
    height: 32rem;
    border: 0;
  }

  .map-address {
    margin-top: 1rem;
    font-size: 1.1rem;
    line-height: 1.6;
    color: #0a0e1c;
    font-weight: 500;
    text-align: center;
  }

  /* ========== RESPONSIVO ========== */

  @media (max-width: 1099px) {
    .about-page {
      background-color: #f6f6f6;
    }

    .about-parallax {
      position: absolute;
      inset: 0;
      width: 100%;
      height: auto;
      margin-bottom: 0;
      /* Cobre toda a largura (antes sobravam faixas laterais no tablet). */
      background-size: 100% auto;
      background-repeat: repeat-y;
      transform: none;
    }

    .hero {
      padding: 112px clamp(1rem, 4vw, 2rem) 48px;
    }

    .hero-row {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.25rem;
      padding-left: 0;
    }

    .hero-image-col,
    .hero-text-col {
      width: 100%;
      max-width: 680px;
      margin-inline: auto;
      padding: 0 !important;
    }

    .hero-slider {
      max-width: 100%;
    }

    .hero-text-col {
      justify-content: center;
      border-radius: 32px;
      overflow: hidden;
    }

    .hero-card {
      max-width: 640px;
      border-radius: 32px;
    }

    .section-where {
      padding-inline: clamp(1rem, 4vw, 2rem);
    }

  }

  @media (max-width: 600px) {
    .hero {
      padding-top: 96px;
      padding-bottom: 32px;
    }

    .hero-carousel {
      border-radius: 22px;
    }

    .hero-card {
      padding: 1.5rem 1.25rem;
      border-radius: 24px;
    }

    .hero-text-col {
      border-radius: 24px;
    }

    .hero-title,
    .section-title {
      font-size: clamp(1.9rem, 8vw, 2.35rem);
    }

    .hero-text,
    .section-text {
      font-size: 0.98rem;
      line-height: 1.7;
    }

    .section {
      padding-block: 2.5rem;
    }

    .card {
      padding: 1.5rem 0.5rem;
    }

    .section-text {
      max-width: 100%;
    }

    .map-card {
      max-width: 100%;
    }

    .map-frame {
      height: clamp(260px, 75vw, 340px);
    }

    .map-address {
      font-size: 0.95rem;
      line-height: 1.55;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .about-parallax {
      position: absolute;
      inset: 0;
      height: auto;
      margin-bottom: 0;
      transform: none;
    }

    :deep(.v-carousel-item) {
      transition: none !important;
    }
  }
</style>
