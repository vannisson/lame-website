<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'

  const props = defineProps<{ path: string; title: string }>()

  const SITE_URL = 'https://lame.eco.br'

  // No SSR não há `window`; usamos a URL pública para os links já saírem corretos no HTML.
  const origin = ref(SITE_URL)
  const canShareNatively = ref(false)
  const copied = ref(false)

  onMounted(() => {
    origin.value = window.location.origin
    canShareNatively.value = typeof navigator.share === 'function'
  })

  const url = computed(() => origin.value + props.path)
  const encodedUrl = computed(() => encodeURIComponent(url.value))

  const links = computed(() => [
    {
      key: 'whatsapp',
      label: 'Compartilhar via WhatsApp',
      icon: 'mdi-whatsapp',
      href: `https://wa.me/?text=${encodeURIComponent(`${props.title} ${url.value}`)}`,
    },
    {
      key: 'linkedin',
      label: 'Compartilhar no LinkedIn',
      icon: 'mdi-linkedin',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl.value}`,
    },
    {
      key: 'facebook',
      label: 'Compartilhar no Facebook',
      icon: 'mdi-facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl.value}`,
    },
  ])

  async function shareOrCopy() {
    if (canShareNatively.value) {
      try {
        await navigator.share({ title: props.title, url: url.value })
      } catch {
        // Usuário cancelou o compartilhamento: nada a fazer.
      }
      return
    }
    await navigator.clipboard?.writeText(url.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  }
</script>

<template>
  <div class="share">
    <span class="share-label">Compartilhe:</span>

    <a
      v-for="link in links"
      :key="link.key"
      class="share-btn"
      :class="link.key"
      :href="link.href"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="link.label"
      :title="link.label"
    >
      <v-icon size="18">{{ link.icon }}</v-icon>
    </a>

    <button
      type="button"
      class="share-btn copy"
      :aria-label="canShareNatively ? 'Mais opções de compartilhamento' : 'Copiar link'"
      :title="canShareNatively ? 'Mais opções' : 'Copiar link'"
      @click="shareOrCopy"
    >
      <v-icon size="18">{{ copied ? 'mdi-check' : canShareNatively ? 'mdi-share-variant' : 'mdi-link-variant' }}</v-icon>
    </button>
    <span class="sr-only" aria-live="polite">{{ copied ? 'Link copiado' : '' }}</span>
  </div>
</template>

<style scoped>
  .share {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-bottom: 2.2rem;
  }

  .share-label {
    margin-right: 0.5rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: #374151;
  }

  .share-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    color: #fff;
    text-decoration: none;
    cursor: pointer;
    transition:
      filter 0.15s ease,
      transform 0.15s ease;
  }

  .share-btn:hover {
    filter: brightness(0.92);
    transform: translateY(-1px);
  }

  .share-btn.whatsapp {
    background: #25d366;
  }

  .share-btn.linkedin {
    background: #0a66c2;
  }

  .share-btn.facebook {
    background: #1877f2;
  }

  .share-btn.copy {
    background: #4b5563;
  }

  @media (max-width: 900px) {
    .share {
      justify-content: flex-start;
    }
  }
</style>
