<script setup lang="ts">
  import SiteShell from '../components/SiteShell.vue'
</script>

<template>
  <SiteShell>
    <div class="not-found-content">
      <h1 class="not-found-oops">Oops!</h1>
      <h2 class="not-found-title">404 - PÁGINA NÃO ENCONTRADA</h2>
      <p class="not-found-message">
        A página que você procura pode ter sido removida,<br />
        teve seu nome alterado ou está temporariamente indisponível.
      </p>
      <v-btn class="not-found-btn" color="#f68700" variant="flat" rounded size="large" to="/">
        Ir para o início
      </v-btn>
    </div>
  </SiteShell>
</template>

<style scoped>
  .not-found-content {
    min-height: calc(100vh - 200px);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem 1.25rem 3rem;
    text-align: center;
    background: #f6f6f6;
  }

  .not-found-oops {
    margin: 0 0 1rem;
    font-size: clamp(5rem, 15vw, 12rem);
    font-weight: 900;
    line-height: 1;
    letter-spacing: -0.02em;
    background: linear-gradient(
      135deg,
      #f68700 0%,
      #f6a800 20%,
      #56b057 45%,
      #2563eb 70%,
      #f68700 100%
    );
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .not-found-title {
    margin: 0 0 1.25rem;
    padding: 0;
    border: 0;
    font-size: clamp(1.2rem, 2.5vw, 1.6rem);
    font-weight: 700;
    letter-spacing: 0.05em;
    color: #003b52;
  }

  .not-found-message {
    max-width: 520px;
    margin: 0 0 2.5rem;
    font-size: 1.1rem;
    line-height: 1.7;
    color: #4b5563;
  }

  .not-found-btn {
    padding-inline: 2.5rem;
    color: #fff !important;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  @media (max-width: 600px) {
    .not-found-message {
      font-size: 1rem;
    }

    .not-found-message br {
      display: none;
    }
  }
</style>
