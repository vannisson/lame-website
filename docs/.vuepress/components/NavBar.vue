<script lang="ts">
  /**
   * Última posição da barrinha do link ativo. Fica fora do componente porque a
   * navbar é recriada quando a página troca de layout (ex.: lista -> detalhe):
   * assim a barrinha nova parte de onde a anterior estava e desliza até o destino.
   */
  let lastIndicator: { x: number; y: number; w: number; color: string } | null = null
</script>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { BRAND, getContentType } from '../theme/contentTypes'

  const route = useRoute()

  const items = [
    { label: 'Início', to: '/' },
    { label: 'Quem somos', to: '/about/' },
    { label: 'Pesquisadores', to: '/pesquisadores/' },
    { label: 'Pesquisas', to: '/pesquisas/' },
    { label: 'Publicações', to: '/publicacoes/' },
    { label: 'Vídeos', to: '/videos/' },
    { label: 'Notícias', to: '/noticias/' },
    { label: 'Materiais', to: '/materiais/' },
  ]

  const scrolled = ref(false)
  const mobileMenu = ref(false)

  // Páginas sem "hero" próprio no topo: a navbar já começa sólida.
  const forceSolid = computed(
    () =>
      route.path.startsWith('/about/') ||
      /^\/(?:pesquisas|publicacoes|videos|noticias|materiais)\/[^/]+/.test(route.path)
  )

  const solid = computed(() => forceSolid.value || scrolled.value)

  // A barrinha do link ativo usa a cor da seção (vídeos azul, notícias dourado...).
  const activeBarColor = computed(() => getContentType(undefined, route.path)?.color ?? BRAND.orange)

  function isActive(to: string) {
    return to === '/' ? route.path === '/' : route.path.startsWith(to)
  }

  function onScroll() {
    scrolled.value = window.scrollY > 10
  }

  // ===== Barrinha do link ativo (desliza entre os itens) =====
  const navRef = ref<HTMLElement | null>(null)
  const indicator = ref({ x: 0, y: 0, w: 0, color: BRAND.orange, visible: false, animate: false })

  function placeIndicator() {
    const nav = navRef.value
    const active = nav?.querySelector<HTMLElement>('.nav-link.active')
    // Navbar recolhida (menu hambúrguer) ou rota fora do menu: esconde.
    if (!nav || !active || !nav.offsetWidth) {
      indicator.value.visible = false
      return
    }
    const inset = active.offsetWidth * 0.2
    const next = {
      x: active.offsetLeft + inset,
      y: active.offsetTop + active.offsetHeight + 3,
      w: active.offsetWidth - inset * 2,
      color: activeBarColor.value,
    }
    Object.assign(indicator.value, next, { visible: true })
    lastIndicator = next
  }

  let resizeObserver: ResizeObserver | undefined

  // Fecha o menu mobile em qualquer navegação (inclusive voltar/avançar do navegador).
  watch(
    () => route.path,
    () => {
      mobileMenu.value = false
      nextTick(placeIndicator)
    }
  )

  onMounted(() => {
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    // Começa onde a barrinha estava na página anterior (sem animar) e, no
    // quadro seguinte, liga a transição e desliza até o link ativo.
    if (lastIndicator) Object.assign(indicator.value, lastIndicator, { visible: true })
    else placeIndicator()
    requestAnimationFrame(() => {
      indicator.value.animate = true
      placeIndicator()
    })

    // Observa a nav e cada link: a largura dos links muda quando a Poppins
    // termina de carregar, sem mudar o tamanho da nav.
    resizeObserver = new ResizeObserver(placeIndicator)
    navRef.value?.querySelectorAll('.nav-link').forEach(link => resizeObserver!.observe(link))
    if (navRef.value) resizeObserver.observe(navRef.value)
    document.fonts?.ready.then(placeIndicator)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    resizeObserver?.disconnect()
  })
</script>

<template>
  <v-app-bar
    flat
    height="120"
    :color="solid ? 'white' : 'transparent'"
    :elevation="solid ? 2 : 0"
    class="header-app-bar"
  >
    <div class="header-grid">
      <div class="header-logo">
        <RouterLink class="logo-link" to="/" aria-label="LAME — página inicial">
          <img
            src="/imgs/brand/lame-logo.webp"
            class="logo-header"
            alt="LAME"
            width="400"
            height="400"
            fetchpriority="high"
          />
        </RouterLink>
      </div>

      <nav
        ref="navRef"
        class="nav-links"
        aria-label="Menu principal"
      >
        <RouterLink
          v-for="item in items"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :class="{ active: isActive(item.to) }"
          :aria-current="isActive(item.to) ? 'page' : undefined"
        >
          {{ item.label }}
        </RouterLink>

        <span
          class="nav-indicator"
          :class="{ 'is-animated': indicator.animate }"
          :style="{
            width: `${indicator.w}px`,
            transform: `translate(${indicator.x}px, ${indicator.y}px)`,
            backgroundColor: indicator.color,
            opacity: indicator.visible ? 1 : 0,
          }"
          aria-hidden="true"
        />

        <!-- Acesso da equipe ao painel de conteúdo (Decap CMS). Discreto de propósito. -->
        <a href="/admin/" class="nav-login" title="Acesso da equipe" aria-label="Acesso da equipe (painel de conteúdo)">
          <v-icon size="22" aria-hidden="true">mdi-account-circle-outline</v-icon>
        </a>
      </nav>

      <div class="header-actions">
        <v-btn
          icon
          class="menu-toggle"
          aria-label="Abrir menu"
          aria-controls="menu-mobile"
          :aria-expanded="mobileMenu"
          @click="mobileMenu = true"
        >
          <v-icon>mdi-menu</v-icon>
        </v-btn>
      </div>
    </div>
  </v-app-bar>

  <v-dialog
    v-model="mobileMenu"
    fullscreen
    transition="dialog-bottom-transition"
    :retain-focus="false"
    class="mobile-dialog"
  >
    <v-card id="menu-mobile" class="mobile-card">
      <div class="mobile-topbar">
        <img src="/imgs/brand/lame-mark.webp" class="logo-mobile" alt="LAME" width="240" height="157" />
        <v-btn icon class="mobile-close" aria-label="Fechar menu" @click="mobileMenu = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>

      <nav class="mobile-content" aria-label="Menu principal">
        <RouterLink
          v-for="item in items"
          :key="item.to"
          :to="item.to"
          class="mobile-link"
          :class="{ active: isActive(item.to) }"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          @click="mobileMenu = false"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <a href="/admin/" class="mobile-login">
        <v-icon size="18" aria-hidden="true">mdi-account-circle-outline</v-icon>
        Acesso da equipe
      </a>
    </v-card>
  </v-dialog>
</template>

<style scoped>
  .header-app-bar {
    z-index: 1000 !important;
    backdrop-filter: blur(6px);
    transition:
      background-color 0.4s ease,
      box-shadow 0.3s ease;
  }

  .header-app-bar :deep(.v-toolbar__content) {
    padding: 0;
  }

  /*
   * Mesma distribuição do grid anterior (v-row/v-col, 12 colunas na largura
   * toda), sem as margens negativas que faziam a barra vazar para fora da tela.
   * O menu agora ocupa também a coluna que ficava vazia, então cabe sem
   * quebrar "Quem somos" em duas linhas nem invadir o logo.
   *   ≥1280px: [vazio 2] [logo 2] [menu 8]
   *   1100–1279px: [logo 2] [menu 10]
   *   <1100px: logo + botão do menu mobile
   */
  .header-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    width: 100%;
    height: 100%;
  }

  .header-grid > * {
    min-width: 0;
    padding-inline: 12px;
  }

  .header-logo {
    display: flex;
    justify-content: center;
    height: 100%;
  }

  .logo-link {
    display: flex;
    align-items: center;
    height: 100%;
    border-radius: 12px;
  }

  .logo-header {
    display: block;
    width: 140px;
    height: 100px;
    object-fit: contain;
  }

  .nav-links {
    position: relative;
    display: none;
  }

  .header-actions {
    display: flex;
    justify-content: flex-end;
  }

  @media (min-width: 1100px) {
    .header-grid {
      grid-template-columns: 2fr 10fr;
    }

    .header-actions {
      display: none;
    }

    .nav-links {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .logo-header {
      height: 130px;
      width: 140px;
    }
  }

  @media (min-width: 1280px) {
    .header-grid {
      grid-template-columns: 2fr 2fr 8fr;
    }

    .header-logo {
      grid-column: 2;
    }
  }

  @media (max-width: 600px) {
    .logo-header {
      height: 80px;
    }
  }

  .nav-link {
    position: relative;
    margin: 0 clamp(0.4rem, 0.9vw - 0.2rem, 1.1rem);
    font-size: clamp(0.92rem, 0.35vw + 0.7rem, 1.05rem);
    font-weight: 500;
    letter-spacing: 0.3px;
    white-space: nowrap;
    color: #002b3b;
    text-decoration: none;
    opacity: 0.85;
    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
  }

  .nav-link:hover,
  .nav-link.active {
    opacity: 1;
  }

  .nav-link:hover {
    transform: translateY(-2px);
  }

  .nav-login {
    --login-gap: clamp(0.6rem, 1.2vw - 0.2rem, 1.4rem);
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    margin-left: var(--login-gap);
    border-radius: 999px;
    color: #002b3b;
    opacity: 0.45;
    text-decoration: none;
    transition:
      opacity 0.2s ease,
      background-color 0.2s ease;
  }

  /* Separador fino entre o menu e o acesso da equipe. */
  .nav-login::before {
    content: '';
    position: absolute;
    top: 7px;
    left: calc(var(--login-gap) / -2);
    width: 1px;
    height: 22px;
    background: rgba(0, 43, 59, 0.3);
  }

  .nav-login:hover,
  .nav-login:focus-visible {
    opacity: 1;
    background: rgba(0, 43, 59, 0.06);
  }

  /* Uma única barrinha para o menu todo: desliza até o link ativo e troca de cor. */
  .nav-indicator {
    position: absolute;
    top: 0;
    left: 0;
    height: 3px;
    border-radius: 3px;
    pointer-events: none;
  }

  .nav-indicator.is-animated {
    transition:
      transform 0.45s cubic-bezier(0.65, 0, 0.35, 1),
      width 0.45s cubic-bezier(0.65, 0, 0.35, 1),
      background-color 0.45s ease,
      opacity 0.2s ease;
  }

  /* ===== Menu mobile ===== */
  .mobile-card {
    display: flex;
    flex-direction: column;
    width: 100vw;
    height: 100dvh;
    max-width: none;
    border-radius: 0;
    background: #fff;
    overflow-x: hidden;
  }

  .mobile-topbar {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    height: 100px;
    padding-inline: 1rem;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
    background: #fff;
  }

  .logo-mobile {
    width: 96px;
    height: 63px;
    object-fit: contain;
  }

  .mobile-close {
    position: absolute;
    right: 1rem;
  }

  .mobile-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.75rem;
    width: min(520px, 100%);
    margin-inline: auto;
    padding: 1.25rem;
    text-align: center;
  }

  .mobile-login {
    display: inline-flex;
    align-items: center;
    align-self: center;
    gap: 0.4rem;
    min-height: 44px;
    margin-bottom: max(1rem, env(safe-area-inset-bottom));
    padding: 0 1rem;
    font-size: 0.9rem;
    font-weight: 500;
    color: #64748b;
    text-decoration: none;
  }

  .mobile-login:hover {
    color: #0a2b3b;
  }

  .mobile-link {
    display: block;
    padding: 1rem 1.25rem;
    border: 1px solid rgba(0, 0, 0, 0.06);
    border-radius: 14px;
    background: #f7fafc;
    font-size: 1.15rem;
    font-weight: 700;
    color: #0a2b3b;
    text-decoration: none;
    transition: transform 0.1s ease;
  }

  .mobile-link.active {
    border-color: #f68700;
    color: #f68700;
  }

  .mobile-link:active {
    transform: scale(0.98);
  }

  /* Telas baixas (celular deitado): links menores para caber sem rolar. */
  @media (max-height: 640px) {
    .mobile-content {
      justify-content: flex-start;
      gap: 0.5rem;
    }

    .mobile-link {
      padding: 0.65rem 1rem;
      font-size: 1rem;
    }
  }

  /* Celular deitado: duas colunas para caber tudo sem rolar. */
  @media (max-height: 640px) and (min-width: 560px) {
    .mobile-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      width: min(640px, 100%);
    }

    .mobile-topbar {
      height: 72px;
    }
  }
</style>
