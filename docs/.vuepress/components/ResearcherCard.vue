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
      { label: 'Lattes', icon: 'mdi-file-document-outline', href: person.lattes, external: true },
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
  defineProps<{ researcher: Researcher; hideRole?: boolean }>()
</script>

<template>
  <article class="researcher-card">
    <div class="card-avatar-wrapper">
      <img
        :src="researcher.avatar"
        :alt="`Foto de ${researcher.name}`"
        class="researcher-avatar"
        width="120"
        height="120"
        loading="lazy"
        decoding="async"
      />
    </div>

    <div class="card-content">
      <h3 class="researcher-name">{{ researcher.name }}</h3>
      <p v-if="researcher.role && !hideRole" class="researcher-role">{{ researcher.role }}</p>
      <p v-if="researcher.bio" class="researcher-bio">{{ researcher.bio }}</p>

      <div class="researcher-links">
        <a
          v-for="link in researcherLinks(researcher)"
          :key="link.label"
          :href="link.href"
          class="link-chip"
          v-bind="link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}"
          :aria-label="`${link.label} de ${researcher.name}`"
        >
          <v-icon size="16" class="mr-1" aria-hidden="true">{{ link.icon }}</v-icon>
          {{ link.label }}
        </a>
      </div>
    </div>
  </article>
</template>

<style scoped>
  .researcher-card {
    display: flex;
    flex-direction: column;
    background: #f8fafc;
    border-radius: 28px;
    padding: clamp(1.25rem, 2.5vw, 1.75rem);
    box-shadow: 0 8px 22px rgba(0, 0, 0, 0.06);
    height: 100%;
    min-height: 420px;
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;
  }

  .researcher-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  }

  .card-avatar-wrapper {
    display: flex;
    justify-content: center;
    margin-bottom: clamp(1rem, 2vw, 1.5rem);
  }

  .researcher-avatar {
    width: 120px;
    height: 120px;
    border: 6px solid #ffffff;
    border-radius: 50%;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18);
    object-fit: cover;
    object-position: center;
    background: #e5e7eb;
  }

  .card-content {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
  }

  .researcher-name {
    margin: 0 0 clamp(0.3rem, 0.8vw, 0.5rem);
    padding: 0;
    border: 0;
    font-weight: 700;
    font-size: clamp(1rem, 1.3vw, 1.15rem);
    color: #0a0e1c;
    text-align: center;
    line-height: 1.3;
  }

  .researcher-role {
    margin: 0 0 clamp(0.5rem, 1vw, 0.8rem);
    font-size: clamp(0.8rem, 1vw, 0.9rem);
    color: #ff8800;
    font-weight: 500;
    text-align: center;
  }

  /* O tema dá margens extras a um h3 que abre o bloco (e ao <p> seguinte). */
  .card-content > .researcher-name {
    margin-bottom: clamp(0.3rem, 0.8vw, 0.5rem);
  }

  .card-content > .researcher-name + p {
    margin-top: 0;
  }

  .researcher-bio {
    margin: 0 0 clamp(0.75rem, 1.5vw, 1rem);
    font-size: clamp(0.85rem, 1vw, 0.95rem);
    line-height: 1.6;
    color: #003b52;
    text-align: justify;
    flex-grow: 1;
  }

  .researcher-links {
    display: flex;
    flex-wrap: wrap;
    gap: clamp(0.3rem, 0.8vw, 0.5rem);
    justify-content: center;
  }

  .link-chip {
    display: inline-flex;
    align-items: center;
    padding: clamp(0.35rem, 0.6vw, 0.5rem) clamp(0.6rem, 1vw, 0.75rem);
    border-radius: 999px;
    background: #0a0e1c;
    box-shadow: 0 3px 9px rgba(10, 14, 28, 0.4);
    color: #fff;
    font-size: clamp(0.8rem, 0.95vw, 0.9rem);
    font-weight: 500;
    text-decoration: none !important;
    white-space: nowrap;
    transition:
      transform 0.12s ease,
      box-shadow 0.12s ease;
  }

  .link-chip:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.35);
  }

  /* Justificado só com hifenização; em colunas estreitas, alinhado à esquerda. */
  .researcher-bio {
    hyphens: auto;
  }

  @media (max-width: 960px) {
    .researcher-bio {
      text-align: left;
    }
  }

  @media (max-width: 600px) {
    .researcher-card {
      min-height: 0;
      padding: clamp(1rem, 2vw, 1.5rem);
    }

    .researcher-name {
      font-size: 1rem;
    }

    /* Texto justificado em coluna estreita cria "rios" de espaço: alinhado à esquerda. */
    .researcher-bio {
      text-align: left;
      font-size: 0.9rem;
    }
  }

  @media (max-width: 480px) {
    .card-avatar-wrapper {
      margin-bottom: 0.75rem;
    }

    .researcher-links {
      gap: 0.25rem;
    }

    .link-chip {
      min-height: 36px;
      padding: 0.3rem 0.7rem;
      font-size: 0.8rem;
    }
  }
</style>
