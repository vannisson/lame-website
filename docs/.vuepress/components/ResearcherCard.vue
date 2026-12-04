<script lang="ts">
  export type Researcher = {
    name: string
    role?: string
    bio: string
    avatar: string
    lattes?: string
    cv?: string
    orcid?: string
    email?: string
  }

  /** Links disponíveis do pesquisador, na ordem em que aparecem nos cards. */
  export function researcherLinks(person: Researcher) {
    return [
      { label: 'Lattes', icon: 'mdi-school-outline', href: person.lattes, external: true },
      { label: 'CV', icon: 'mdi-file-document-outline', href: person.cv, external: true },
      { label: 'ORCID', icon: 'mdi-identifier', href: person.orcid, external: true },
      {
        label: 'E-mail',
        icon: 'mdi-email-outline',
        href: person.email && `mailto:${person.email}`,
        external: false,
      },
    ].filter((link): link is typeof link & { href: string } => Boolean(link.href))
  }
</script>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

  const props = withDefaults(
    defineProps<{
      researcher: Researcher
      /** Linha abaixo do nome (país, vínculo...). */
      subtitle?: string
      /** Cor do grupo: barrinha do topo, subtítulo e ícones. */
      accent?: string
    }>(),
    { subtitle: '', accent: '#f68700' }
  )

  const links = computed(() => researcherLinks(props.researcher))

  /*
   * Bio resumida em 5 linhas. O texto completo abre numa janela por cima da
   * página, em vez de expandir o card: assim a grade não muda de altura e a
   * pessoa não perde o lugar onde estava.
   */
  const bioRef = ref<HTMLElement | null>(null)
  const canExpand = ref(false)
  const open = ref(false)

  function measure() {
    const el = bioRef.value
    if (el) canExpand.value = el.scrollHeight - el.clientHeight > 2
  }

  let observer: ResizeObserver | undefined
  onMounted(() => {
    measure()
    observer = new ResizeObserver(measure)
    if (bioRef.value) observer.observe(bioRef.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <article class="rc" :style="{ '--rc-accent': accent }">
    <header class="rc-head">
      <img
        :src="researcher.avatar"
        :alt="`Foto de ${researcher.name}`"
        class="rc-avatar"
        width="88"
        height="88"
        loading="lazy"
        decoding="async"
      />
      <div class="rc-id">
        <p class="rc-name" role="heading" aria-level="3">{{ researcher.name }}</p>
        <p v-if="subtitle" class="rc-subtitle">{{ subtitle }}</p>
      </div>
    </header>

    <div v-if="researcher.bio" ref="bioRef" class="rc-bio">{{ researcher.bio }}</div>

    <button
      v-if="canExpand"
      type="button"
      class="rc-more"
      aria-haspopup="dialog"
      :aria-label="`Ler bio completa de ${researcher.name}`"
      @click="open = true"
    >
      Ler bio completa
      <v-icon size="18" aria-hidden="true">mdi-arrow-right</v-icon>
    </button>

    <footer v-if="links.length" class="rc-links">
      <a
        v-for="link in links"
        :key="link.label"
        :href="link.href"
        class="rc-link"
        v-bind="link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}"
        :aria-label="`${link.label} de ${researcher.name}`"
      >
        <v-icon size="17" class="rc-link-icon" aria-hidden="true">{{ link.icon }}</v-icon>
        {{ link.label }}
      </a>
    </footer>

    <v-dialog v-model="open" max-width="640" scrollable :aria-label="`Bio de ${researcher.name}`">
      <v-card class="rc-dialog" :style="{ '--rc-accent': accent }">
        <header class="rc-dialog-head">
          <img
            :src="researcher.avatar"
            alt=""
            class="rc-avatar rc-avatar-lg"
            width="104"
            height="104"
          />
          <div class="rc-id">
            <p class="rc-name rc-name-lg">{{ researcher.name }}</p>
            <p v-if="subtitle" class="rc-subtitle">{{ subtitle }}</p>
          </div>
          <v-btn icon variant="text" class="rc-close" aria-label="Fechar" @click="open = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </header>

        <div class="rc-dialog-body">{{ researcher.bio }}</div>

        <footer v-if="links.length" class="rc-links rc-dialog-links">
          <a
            v-for="link in links"
            :key="link.label"
            :href="link.href"
            class="rc-link"
            v-bind="link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}"
          >
            <v-icon size="17" class="rc-link-icon" aria-hidden="true">{{ link.icon }}</v-icon>
            {{ link.label }}
          </a>
        </footer>
      </v-card>
    </v-dialog>
  </article>
</template>

<style scoped>
  .rc {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    overflow: hidden;
    padding: 1.6rem 1.5rem 1.25rem;
    border: 1px solid #e8ebf0;
    border-radius: 24px;
    background: #ffffff;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;
  }

  /* Barrinha do grupo no topo do card. */
  .rc::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    height: 4px;
    background: var(--rc-accent);
  }

  .rc:hover {
    transform: translateY(-3px);
    box-shadow: 0 16px 36px rgba(15, 23, 42, 0.1);
  }

  .rc-head {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .rc-avatar {
    flex-shrink: 0;
    width: 88px;
    height: 88px;
    border: 4px solid #ffffff;
    border-radius: 50%;
    object-fit: cover;
    background: #e5e7eb;
    box-shadow:
      0 0 0 2px color-mix(in srgb, var(--rc-accent) 35%, transparent),
      0 8px 18px rgba(0, 0, 0, 0.12);
  }

  .rc-id {
    min-width: 0;
  }

  .rc-name {
    margin: 0;
    padding: 0;
    border: 0;
    font-size: 1.08rem;
    font-weight: 700;
    line-height: 1.3;
    color: #0a0e1c;
  }

  .rc-subtitle {
    margin: 0.2rem 0 0;
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: color-mix(in srgb, var(--rc-accent) 80%, #000);
  }

  .rc-bio {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 5;
    line-clamp: 5;
    overflow: hidden;
    font-size: 0.92rem;
    line-height: 1.65;
    color: #334155;
    text-align: left;
    hyphens: manual;
  }

  .rc-more {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 0.1rem;
    min-height: 36px;
    margin-top: 0.35rem;
    padding: 0 0.25rem 0 0;
    border: 0;
    background: none;
    font: inherit;
    font-size: 0.85rem;
    font-weight: 600;
    color: color-mix(in srgb, var(--rc-accent) 80%, #000);
    cursor: pointer;
  }

  .rc-more .v-icon {
    margin-left: 0.15rem;
    transition: transform 0.15s ease;
  }

  .rc-more:hover .v-icon {
    transform: translateX(3px);
  }

  /* ===== Janela com a bio completa ===== */
  .rc-dialog {
    position: relative;
    overflow: hidden;
    border-radius: 28px !important;
  }

  .rc-dialog::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    height: 5px;
    background: var(--rc-accent);
  }

  .rc-dialog-head {
    display: flex;
    align-items: center;
    gap: 1.1rem;
    padding: 1.9rem 1.5rem 1rem 1.75rem;
  }

  .rc-avatar-lg {
    width: 104px;
    height: 104px;
  }

  .rc-name-lg {
    font-size: 1.3rem;
  }

  .rc-close {
    align-self: flex-start;
    margin-left: auto;
    color: #475569;
  }

  .rc-dialog-body {
    overflow-y: auto;
    padding: 0.25rem 1.75rem 1.25rem;
    font-size: 0.98rem;
    line-height: 1.75;
    color: #334155;
  }

  .rc-dialog-links {
    margin: 0 1.75rem;
    padding-bottom: 1.5rem;
  }

  @media (max-width: 480px) {
    .rc-dialog-head {
      padding: 1.6rem 1rem 0.75rem 1.25rem;
    }

    .rc-avatar-lg {
      width: 80px;
      height: 80px;
    }

    .rc-name-lg {
      font-size: 1.1rem;
    }

    .rc-dialog-body {
      padding-inline: 1.25rem;
    }

    .rc-dialog-links {
      margin-inline: 1.25rem;
    }
  }

  .rc-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: auto;
    padding-top: 1rem;
    border-top: 1px solid #eef0f4;
  }

  /* Botão "Ler mais" e links não podem colar: o rodapé sempre começa abaixo. */
  .rc-bio + .rc-links,
  .rc-more + .rc-links {
    margin-top: 1rem;
  }

  .rc-link {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 36px;
    padding: 0 0.85rem;
    border: 1px solid color-mix(in srgb, var(--rc-accent) 30%, #e5e7eb);
    border-radius: 999px;
    background: #ffffff;
    font-size: 0.84rem;
    font-weight: 600;
    color: #1f2937;
    text-decoration: none !important;
    white-space: nowrap;
    transition:
      background 0.15s ease,
      border-color 0.15s ease;
  }

  .rc-link:hover {
    border-color: var(--rc-accent);
    background: color-mix(in srgb, var(--rc-accent) 10%, #ffffff);
  }

  .rc-link-icon {
    color: var(--rc-accent);
  }

  @media (max-width: 480px) {
    .rc {
      padding: 1.35rem 1.1rem 1.1rem;
    }

    .rc-avatar {
      width: 72px;
      height: 72px;
    }
  }
</style>
