<script setup lang="ts">
  /**
   * Capa gerada para conteúdos sem imagem: degradê na cor da seção, anéis
   * decorativos (os mesmos das imagens de compartilhamento) e o ícone da seção.
   * Ocupa 100% do contêiner; quem usa define a altura.
   */
  withDefaults(defineProps<{ color: string; icon?: string; iconSize?: number }>(), {
    icon: 'mdi-file-document-outline',
    iconSize: 34,
  })
</script>

<template>
  <div class="cover-ph" :style="{ '--cover-color': color }" aria-hidden="true">
    <span class="cover-ring cover-ring-lg" />
    <span class="cover-ring cover-ring-sm" />
    <span class="cover-icon">
      <v-icon :size="iconSize" color="#ffffff">{{ icon }}</v-icon>
    </span>
    <img class="cover-mark" src="/imgs/brand/lame-mark-white.webp" alt="" width="152" height="100" />
  </div>
</template>

<style scoped>
  .cover-ph {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background:
      radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.22), transparent 55%),
      linear-gradient(
        135deg,
        var(--cover-color) 0%,
        color-mix(in srgb, var(--cover-color) 72%, #000) 100%
      );
  }

  .cover-ring {
    position: absolute;
    border-radius: 50%;
    border-style: solid;
    border-color: rgba(255, 255, 255, 0.12);
    pointer-events: none;
  }

  .cover-ring-lg {
    right: -18%;
    bottom: -55%;
    width: 70%;
    aspect-ratio: 1;
    border-width: clamp(14px, 4vw, 26px);
  }

  .cover-ring-sm {
    left: -6%;
    top: -22%;
    width: 26%;
    aspect-ratio: 1;
    border-width: 8px;
    border-color: rgba(255, 255, 255, 0.1);
  }

  .cover-icon {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: calc(var(--cover-icon-box, 76px));
    aspect-ratio: 1;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.16);
    border: 1px solid rgba(255, 255, 255, 0.35);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
  }

  .cover-mark {
    position: absolute;
    right: 14px;
    bottom: 12px;
    width: auto;
    height: 22px;
    opacity: 0.85;
  }
</style>
