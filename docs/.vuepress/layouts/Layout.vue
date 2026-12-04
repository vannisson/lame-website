<script setup lang="ts">
  import ParentLayout from '@vuepress/theme-default/layouts/Layout.vue'
  import SiteShell from '../components/SiteShell.vue'
</script>

<template>
  <SiteShell main-class="pt-10 pt-md-12">
    <ParentLayout>
      <!-- Esconde a navbar do tema padrão: o site usa a própria NavBar. -->
      <template #navbar></template>
    </ParentLayout>
  </SiteShell>
</template>
