<script setup lang="ts">
  import NewsCard from './NewsCard.vue'
  import { onBeforeUnmount, onMounted, ref } from 'vue'
  import { getContentEntries } from '../composables/useContentIndex'
  import { formatDate } from '../composables/useListing'
  import { BRAND, getContentType, type ContentTypeKey } from '../theme/contentTypes'

  // ===== Cards de seções =====
  type SectionCard = { title: string; description: string; icon: string; color: string; to: string }

  const sectionCards: SectionCard[] = [
    {
      title: 'Pesquisas',
      description:
        'Pesquisas e projetos de extensão coordenados pelo LAME, em parceria com escolas e instituições no Brasil e no exterior.',
      icon: 'mdi-file-tree-outline',
      color: BRAND.orange,
      to: '/pesquisas/',
    },
    {
      title: 'Publicações',
      description:
        'Artigos, livros e capítulos que divulgam resultados das pesquisas do LAME e apoiam o ensino e a aprendizagem de Língua Portuguesa.',
      icon: 'mdi-book-open-variant',
      color: BRAND.green,
      to: '/publicacoes/',
    },
    {
      title: 'Vídeos',
      description:
        'Registros audiovisuais do LAME para apoiar pesquisas, formações e práticas em sala de aula.',
      icon: 'mdi-play-circle',
      color: BRAND.blue,
      to: '/videos/',
    },
    {
      title: 'Notícias',
      description:
        'Comunicados e atualizações do LAME, com informações sobre eventos e atividades.',
      icon: 'mdi-newspaper-variant-outline',
      color: BRAND.rose,
      to: '/noticias/',
    },
    {
      title: 'Materiais',
      description: 'Materiais de apoio, referências e recursos para formação e pesquisa no LAME.',
      icon: 'mdi-file-document-multiple-outline',
      color: BRAND.violet,
      to: '/materiais/',
    },
  ]

  const stripLinks = [
    { label: 'Vídeos', icon: 'mdi-play-circle', color: BRAND.blue, to: '/videos/' },
    {
      label: 'Notícias',
      icon: 'mdi-newspaper-variant-outline',
      color: BRAND.rose,
      to: '/noticias/',
    },
    {
      label: 'Materiais',
      icon: 'mdi-file-document-multiple-outline',
      color: BRAND.violet,
      to: '/materiais/',
    },
  ]

  // ===== Novidades: os 9 conteúdos mais recentes =====
  const NEWS_TYPES: ContentTypeKey[] = ['video', 'noticia', 'material']

  const newsList = getContentEntries()
    .map(entry => ({ entry, config: getContentType(entry.type) }))
    .filter(({ config }) => config && NEWS_TYPES.includes(config.key))
    .sort((a, b) => b.entry.sortKey - a.entry.sortKey)
    .slice(0, 9)
    .map(({ entry, config }) => ({
      image: entry.cover,
      type: config!.key,
      title: entry.title,
      description: entry.description,
      date: formatDate(entry.sortKey, 'numeric'),
      to: entry.path,
    }))

  // ===== Carrossel =====
  // Quantos cards aparecem por vez é decidido no CSS (--cards-per-page); aqui só
  // controlamos as setas. A rolagem por toque/trackpad usa scroll-snap nativo.
  const strip = ref<HTMLElement | null>(null)
  const atStart = ref(true)
  const atEnd = ref(false)
  const hasOverflow = ref(false)

  function updateState() {
    const el = strip.value
    if (!el) return
    const eps = 2
    hasOverflow.value = el.scrollWidth - el.clientWidth > eps
    atStart.value = el.scrollLeft <= eps
    atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - eps
  }

  // Avança uma "página" de cards inteiros (3, 2 ou 1 conforme a largura).
  function scroll(direction: -1 | 1) {
    const el = strip.value
    const card = el?.querySelector<HTMLElement>('.strip-card')
    if (!el || !card) return
    const gap = parseFloat(getComputedStyle(card.parentElement!).columnGap) || 0
    const step = card.offsetWidth + gap
    const perPage = Math.max(1, Math.floor((el.clientWidth + gap) / step))
    el.scrollBy({ left: direction * perPage * step, behavior: 'smooth' })
  }

  let resizeObserver: ResizeObserver | undefined

  onMounted(() => {
    updateState()
    resizeObserver = new ResizeObserver(updateState)
    if (strip.value) resizeObserver.observe(strip.value)
  })

  onBeforeUnmount(() => resizeObserver?.disconnect())
</script>

<template>
  <div class="page-wrapper">
    <img
      src="/imgs/home/background_sphere.svg"
      alt=""
      aria-hidden="true"
      class="background-decor"
    />

    <v-container fluid class="general-container site-container">
      <!-- HERO -->
      <v-row class="hero" align="center">
        <v-col cols="12" md="6" lg="5">
          <h1 class="hero-title">
            Laboratório do<br />
            Manuscrito Escolar
          </h1>

          <p class="hero-text">
            O Laboratório do Manuscrito Escolar (LAME) é um espaço de pesquisa, formação e reflexão
            vinculado ao Centro de Pesquisa em Educação e Linguagem (CEPEL), Universidade Federal de
            Alagoas. Atuando de forma interdisciplinar junto ao Programa de Pós-Graduação em
            Educação (PPGE) e ao Programa de Pós-Graduação em Linguística e Literatura (PPGLL), o
            LAME se dedica ao estudo do manuscrito escolar como objeto pedagógico, histórico e
            linguístico.
          </p>

          <v-btn class="cta" prepend-icon="mdi-compass-outline" to="/about/">
            Conheça nossa história
          </v-btn>
        </v-col>

        <v-col cols="12" md="6" lg="6" class="d-flex justify-center">
          <img
            src="/imgs/home/home_01.webp"
            class="hero-image"
            alt="Crianças estudando em sala de aula"
            width="1015"
            height="575"
            fetchpriority="high"
          />
        </v-col>
      </v-row>

      <!-- O QUE ESTUDAMOS -->
      <div class="mid-bleed">
        <v-container class="site-container">
          <v-row class="mid-row" align="center">
            <v-col cols="12" md="6" lg="6" class="d-flex justify-center px-4">
              <img
                src="/imgs/home/home_02.webp"
                class="mid-image"
                alt="Crianças escrevendo em sala de aula"
                width="1200"
                height="675"
                loading="lazy"
              />
            </v-col>

            <v-col cols="12" md="6" lg="5" class="px-4">
              <h2 class="section-title">O que estudamos?</h2>
              <p class="section-text">
                Os integrantes do LAME realizam pesquisas para aprofundar conhecimento sobre a
                gênese e a construção do manuscrito escolar, de modo a colaborar com a formação
                docente e com a aprendizagem discente. As pesquisas são realizadas a partir da
                análise multimodal do manuscrito escolar e das falas do professor em situações de
                produção textual. No LAME, também são analisados documentos curriculares e livros
                didáticos.
              </p>
              <v-btn class="cta" prepend-icon="mdi-account-group-outline" to="/pesquisadores/">
                Conheça nossos pesquisadores
              </v-btn>
            </v-col>
          </v-row>
        </v-container>
      </div>

      <!-- CARDS DAS SEÇÕES -->
      <div class="cards-block">
        <!-- Uma grade só: 3 + 2 no desktop, 2 + 2 + 1 no tablet, 1 por linha no celular. -->
        <v-row class="cards-row" align="stretch" justify="center">
          <v-col
            v-for="card in sectionCards"
            :key="card.to"
            cols="12"
            sm="6"
            md="4"
            class="card-col d-flex"
          >
            <v-card class="custom-card" elevation="3" :style="{ '--card-color': card.color }">
              <div class="card-inner">
                <div class="card-content">
                  <div class="card-icon-wrapper" aria-hidden="true">
                    <v-icon size="32" color="white">{{ card.icon }}</v-icon>
                  </div>
                  <p class="card-title" role="heading" aria-level="3">{{ card.title }}</p>
                  <p class="card-description">{{ card.description }}</p>
                </div>

                <div class="card-actions">
                  <v-btn
                    variant="flat"
                    class="card-link pill"
                    :to="card.to"
                    :aria-label="`Saiba mais sobre ${card.title}`"
                  >
                    Saiba mais
                  </v-btn>
                </div>

                <div class="card-bottom-bar" />
              </div>
            </v-card>
          </v-col>
        </v-row>
      </div>

      <!-- NOVIDADES -->
      <section class="news-strip" aria-labelledby="novidades-titulo">
        <div class="strip-inner">
          <div class="strip-header">
            <h2 id="novidades-titulo" class="section-title">Novidades do LAME</h2>

            <div v-if="hasOverflow" class="strip-ctrls">
              <v-btn
                icon
                class="ctrl-btn"
                :disabled="atStart"
                aria-label="Novidades anteriores"
                @click="scroll(-1)"
              >
                <v-icon>mdi-chevron-left</v-icon>
              </v-btn>
              <v-btn
                icon
                class="ctrl-btn"
                :disabled="atEnd"
                aria-label="Próximas novidades"
                @click="scroll(1)"
              >
                <v-icon>mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </div>

          <div class="strip-frame">
            <div ref="strip" class="strip-viewport" @scroll.passive="updateState">
              <div class="strip-track">
                <NewsCard
                  v-for="item in newsList"
                  :key="item.to"
                  v-bind="item"
                  class="strip-card"
                />
              </div>
            </div>
          </div>

          <p class="strip-subtitle">Veja mais em:</p>
          <div class="strip-footer">
            <v-btn
              v-for="link in stripLinks"
              :key="link.to"
              class="cta"
              :prepend-icon="link.icon"
              :to="link.to"
              :style="{ '--cta-color': link.color }"
            >
              {{ link.label }}
            </v-btn>
          </div>
        </div>
      </section>
    </v-container>
  </div>
</template>

<style scoped>
  .site-container {
    max-width: 1280px;
    margin-inline: auto;
    padding-inline: clamp(1rem, 4vw, 2.5rem) !important;
  }

  .page-wrapper {
    position: relative;
    overflow: hidden;
    background: #f6f6f6;
  }

  .background-decor {
    position: absolute;
    top: 5%;
    left: 60%;
    width: 50%;
    pointer-events: none;
    user-select: none;
    opacity: 0.9;
    z-index: 0;
  }

  .general-container {
    position: relative;
    z-index: 1;
  }

  /* ============================= HERO ============================= */
  .hero {
    gap: clamp(1.25rem, 3vw, 3rem);
    padding: clamp(3rem, 6vw, 6rem) 0 clamp(4rem, 8vw, 8rem);
  }

  .hero-title {
    font-weight: 800;
    font-size: clamp(2.625rem, 3.5vw + 1rem, 4rem);
    line-height: 1.08;
    color: #0a0e1c;
    margin: 0 0 1.25rem;
  }

  .hero-text {
    max-width: 58ch;
    font-weight: 300;
    font-size: 1rem;
    line-height: 1.75;
    color: #003b52;
    margin: 0 0 1.5rem;
  }

  .cta {
    --cta-color: #f68700;
    background-color: var(--cta-color) !important;
    color: #fff !important;
    height: 3rem;
    padding-inline: 2rem;
    border-radius: 30px;
    font-weight: 700;
    text-transform: none;
    box-shadow: 0 6px 16px color-mix(in srgb, var(--cta-color) 25%, transparent);
    display: inline-flex;
    align-items: center;
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;
  }

  .cta:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 24px color-mix(in srgb, var(--cta-color) 35%, transparent);
  }

  .cta .v-btn__content {
    gap: 0.5rem;
    align-items: center;
  }
  .cta .v-icon,
  .cta .material-symbols-rounded {
    font-size: 22px;
    line-height: 1;
    transform: translateY(1px);
  }

  .hero-image,
  .mid-image {
    display: block;
    width: 100%;
    max-width: 640px;
    height: auto;
    border-radius: 40px 40px 10px 40px;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.14);
    overflow: hidden;
    transition: none !important;
    transform: none !important;
    pointer-events: none;
    object-fit: cover;
  }

  @media (max-width: 960px) {
    .hero {
      text-align: center;
      justify-content: center;
    }

    .hero-title,
    .hero-text {
      margin-inline: auto;
    }

    /* "O que estudamos?" segue o alinhamento central do hero quando empilha. */
    .mid-row {
      text-align: center;
    }

    .mid-row .section-text {
      margin-inline: auto;
    }

    .hero-image {
      margin-top: 2.5rem;
    }
  }

  /* ===== MOBILE (<=600px) ===== */
  @media (max-width: 600px) {
    .cta {
      width: 100%;
      max-width: 340px;
      min-height: 52px;
      height: auto;
      padding-inline: clamp(16px, 6vw, 22px);
      border-radius: 999px;
      font-size: clamp(0.95rem, 3.7vw, 1.05rem);
      margin-inline: auto;
      box-shadow: 0 8px 20px color-mix(in srgb, var(--cta-color) 28%, transparent);
      white-space: nowrap;
    }
    .cta .v-btn__content {
      gap: 0.4rem;
    }
    .cta .v-icon,
    .cta .material-symbols-rounded {
      font-size: 20px;
      transform: translateY(0.5px);
    }
  }

  @media (max-width: 360px) {
    .cta {
      white-space: normal;
    }
  }

  /* ============================= CARDS (PESQUISAS / PUBLICACOES / VIDEOS / NOTICIAS / MATERIAIS) ============================= */
  .cards-block {
    padding: clamp(3.5rem, 6vw, 5.5rem) 0;
  }

  .cards-row {
    row-gap: 1.5rem;
  }

  .card-col {
    display: flex;
    justify-content: center;
  }

  .custom-card {
    width: 100%;
    max-width: 310px;
    min-height: 370px;
    background: #fff;
    border-radius: 22px;
    box-shadow: 0 10px 18px rgba(0, 0, 0, 0.08);
    overflow: hidden;
    transition: transform 0.2s ease;
  }

  .custom-card:hover {
    transform: translateY(-3px);
  }

  .card-inner {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .card-content {
    flex: 1 1 auto;
    padding: 20px 20px 0;
    text-align: center;
  }

  /* Icones circulares */
  .card-icon-wrapper {
    width: 62px;
    height: 62px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0.6rem auto 0.75rem;
  }

  .card-icon-wrapper {
    background: var(--card-color);
  }

  /* Titulos */
  .card-title {
    padding: 0;
    border: 0;
    margin-top: 0.4rem;
    font-weight: 800;
    font-size: 1.2rem;
    line-height: 1.2;
    color: #0a0e1c;
    margin-bottom: 1.25rem;
  }

  .card-description {
    max-width: 32ch;
    margin: 0 auto;
    font-weight: 400;
    font-size: 0.9rem;
    line-height: 1.5;
    color: #003b52;
    min-height: 84px;
  }

  /* Acoes (Saiba mais) */
  .card-actions {
    padding: 0 20px 22px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  /* BOTAO PILL */
  .card-link.pill {
    border-radius: 999px;
    font-weight: 700;
    font-size: 0.95rem;
    text-transform: none;
    text-decoration: none !important;
    padding: 0.45rem 1.4rem;
    box-shadow: 0 10px 22px rgba(0, 0, 0, 0.12);
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease,
      filter 0.2s ease;
  }

  .card-link.pill:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 28px rgba(0, 0, 0, 0.16);
    text-decoration: none !important;
  }

  .card-link.pill * {
    text-decoration: none !important;
  }

  .card-link.pill {
    background: var(--card-color) !important;
    color: #fff !important;
  }

  /* Barrinha inferior colorida */
  .card-bottom-bar {
    height: 6px;
    width: 100%;
  }

  .card-bottom-bar {
    background: var(--card-color);
  }

  /*
   * Tablet e celular: altura pelo conteúdo (antes havia um mínimo de 440px e o
   * card ocupava a coluna toda, sobrando muito espaço vazio). Na mesma linha,
   * os cards continuam com a mesma altura porque a coluna estica o card.
   */
  @media (max-width: 960px) {
    .custom-card {
      max-width: 360px;
      min-height: 0;
    }

    .card-description {
      min-height: 0;
      margin-bottom: 1.5rem;
    }
  }

  @media (max-width: 599px) {
    .custom-card {
      max-width: 420px;
    }
  }

  /* ============================= BLOCO MEIO ============================= */
  .mid-row {
    position: relative;
    z-index: 1;
    background: transparent;
    gap: clamp(3rem, 6vw, 6rem);
  }

  .mid-image {
    border-radius: 40px 10px 40px 40px;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.12);
  }

  .section-title {
    /* Remove a borda inferior que o tema padrão aplica a todo <h2>. */
    padding-bottom: 0;
    border-bottom: 0;
    font-weight: 700;
    font-size: clamp(2rem, 2.5vw + 1rem, 3rem);
    line-height: 1.12;
    color: #0a0e1c;
    margin: 0 0 1rem;
  }

  .section-text {
    max-width: 60ch;
    font-weight: 300;
    font-size: 1rem;
    line-height: 1.75;
    color: #003b52;
    margin: 0 0 1.5rem;
  }

  .mid-bleed {
    position: relative;
    left: 50%;
    right: 50%;
    margin-left: -50vw;
    margin-right: -50vw;
    width: 100vw;

    background: #fff;
    padding-block: clamp(2rem, 6vw, 4rem);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  }

  /* ============================= CARROSSEL DE CONTEUDOS ============================= */
  .news-strip {
    position: relative;
    margin: 0;
    background: #ffffff;
    padding: 3.5rem 0 4.5rem;
    overflow: hidden;

    /* full-bleed background to reach footer */
    left: 50%;
    right: 50%;
    margin-left: -50vw;
    margin-right: -50vw;
    width: 100vw;
  }

  .strip-inner {
    max-width: 1200px;
    margin: 0 auto;
    padding-inline: clamp(1rem, 4vw, 2.5rem);
  }

  .strip-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-inline: 0;
    margin-bottom: 0.5rem;
  }

  .strip-ctrls {
    display: flex;
    flex-shrink: 0;
    gap: 0.5rem;
  }

  .strip-ctrls .ctrl-btn {
    background: #fff;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
  }

  .strip-frame {
    position: relative;
  }

  .strip-viewport {
    overflow-x: auto;
    overflow-y: visible;
    scroll-snap-type: x mandatory;
    overscroll-behavior-x: contain;
    scroll-padding-inline: 0.5rem;
    padding-block: 0.25rem 1rem;
    scrollbar-width: none;
    margin: 2rem 0 3rem 0;
    padding-left: 0.5rem;
    padding-right: 0.5rem;
  }
  .strip-viewport::-webkit-scrollbar {
    display: none;
  }

  .strip-track {
    --cards-per-page: 3;
    display: grid;
    grid-auto-flow: column;
    --strip-gap: 16px;
    gap: var(--strip-gap);
    grid-auto-columns: calc(
      (100% - (var(--strip-gap) * (var(--cards-per-page, 3) - 1))) / var(--cards-per-page, 3)
    );
    padding-inline: 0;
  }

  .strip-card {
    width: 100%;
    scroll-snap-align: start;
  }

  .strip-subtitle {
    text-align: center;
    font-weight: 600;
    font-size: 1.1rem;
    color: #003b52;
    margin-bottom: 2rem;
  }

  .strip-footer {
    display: flex;
    justify-content: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .strip-footer .cta {
    height: 2.75rem;
  }

  /*
   * Celular: o carrossel vai de borda a borda e o próximo card aparece na
   * lateral, indicando que dá para arrastar. As setas ficam só no cabeçalho
   * (antes flutuavam por cima das bordas dos cards).
   */
  @media (max-width: 600px) {
    .strip-ctrls .ctrl-btn {
      width: 40px;
      height: 40px;
    }

    .strip-viewport {
      margin-inline: calc(-1 * clamp(1rem, 4vw, 2.5rem));
      padding-inline: clamp(1rem, 4vw, 2.5rem);
      scroll-padding-inline: clamp(1rem, 4vw, 2.5rem);
    }

    .strip-track {
      --strip-gap: 12px;
      grid-auto-columns: 86%;
    }
  }

  @media (min-width: 601px) and (max-width: 960px) {
    .strip-track {
      --cards-per-page: 2;
      --strip-gap: 14px;
    }
  }

  @media (max-width: 960px) {
    .hero {
      padding-top: 3.5rem;
    }
    .hero-image,
    .mid-image {
      max-width: 520px;
    }
  }

  @media (max-width: 600px) {
    .hero-title {
      line-height: 1.05;
    }
    .hero-text,
    .section-text {
      max-width: 100%;
    }
  }
</style>
