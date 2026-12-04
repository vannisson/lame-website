<script setup lang="ts">
  import NavBar from './NavBar.vue'
  import CustomFooter from './CustomFooter.vue'
  import LoadingScreen from './LoadingScreen.vue'
  import ClientHydration from './ClientHydration.vue'

  /**
   * Estrutura comum a todas as páginas: tela de carregamento, navbar,
   * conteúdo e rodapé. Antes, cada layout repetia essa montagem (e a página
   * de publicação nem tinha navbar nem rodapé).
   */
  withDefaults(defineProps<{ mainClass?: string }>(), { mainClass: '' })
</script>

<template>
  <ClientHydration>
    <template #fallback="{ finishAnimation }">
      <LoadingScreen @finished="finishAnimation" />
    </template>

    <v-app class="site-app">
      <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <NavBar />
      <v-main id="conteudo" :class="mainClass" tabindex="-1">
        <slot />
      </v-main>
      <CustomFooter />
    </v-app>
  </ClientHydration>
</template>

<style scoped>
  .skip-link {
    position: fixed;
    top: 0.75rem;
    left: 0.75rem;
    z-index: 2000;
    padding: 0.6rem 1rem;
    border-radius: 999px;
    background: #0a0e1c;
    color: #fff;
    font-weight: 600;
    text-decoration: none;
    transform: translateY(-200%);
    transition: transform 0.2s ease;
  }

  .skip-link:focus {
    transform: none;
  }

  #conteudo:focus {
    outline: none;
  }
</style>
