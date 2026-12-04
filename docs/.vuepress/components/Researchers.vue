<script setup lang="ts">
  import ResearcherCard, { type Researcher, researcherLinks } from './ResearcherCard.vue'
  import researchersData from '../data/researchers.json'
  import { BRAND } from '../theme/contentTypes'

  const byName = (a: Researcher, b: Researcher) => a.name.localeCompare(b.name, 'pt-BR')
  const roleMatches = (r: Researcher, pattern: RegExp) => pattern.test(r.role ?? '')

  const leads: Researcher[] = researchersData.leads
  const students: Researcher[] = researchersData.brStudents

  // Cada grupo tem uma cor: marca do título, barrinha dos cards e selo de contagem.
  const sections = [
    {
      id: 'portugueses',
      title: 'Pesquisadores portugueses',
      color: BRAND.green,
      people: researchersData.ptResearchers as Researcher[],
    },
    {
      id: 'francesas',
      title: 'Pesquisadoras francesas',
      color: BRAND.blue,
      people: researchersData.frResearchers as Researcher[],
    },
    {
      id: 'brasileiros',
      title: 'Pesquisadores brasileiros',
      color: BRAND.orange,
      people: (researchersData.brResearchers as Researcher[]).filter(r => r.bio?.trim()).sort(byName),
    },
    {
      id: 'doutorandos',
      title: 'Doutorandos brasileiros',
      color: BRAND.violet,
      people: students.filter(r => roleMatches(r, /doutorand/i)).sort(byName),
    },
    {
      id: 'mestrandos',
      title: 'Mestrandos brasileiros',
      color: BRAND.rose,
      people: students.filter(r => roleMatches(r, /mestrand/i)).sort(byName),
    },
  ].filter(section => section.people.length)
</script>

<template>
  <div class="page-wrapper researchers-page">
    <!-- ============ HERO / COORDENAÇÃO ============ -->
    <section class="hero">
      <v-container class="hero-container" fluid>
        <div class="hero-inner">
          <h1 class="hero-title">Conheça nossos pesquisadores</h1>

          <article v-for="lead in leads" :key="lead.name" class="lead-card">
            <div class="lead-avatar-shell">
              <img
                :src="lead.avatar"
                class="lead-avatar"
                :alt="`Foto de ${lead.name}`"
                width="230"
                height="230"
              />
            </div>

            <div class="lead-content">
              <p class="lead-name" role="heading" aria-level="2">{{ lead.name }}</p>
              <p v-if="lead.role" class="lead-role">{{ lead.role }}</p>
              <p class="lead-description">{{ lead.bio }}</p>

              <div class="lead-links">
                <a
                  v-for="link in researcherLinks(lead)"
                  :key="link.label"
                  :href="link.href"
                  class="link-chip"
                  v-bind="link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}"
                  :aria-label="`${link.label} de ${lead.name}`"
                >
                  <v-icon size="18" class="mr-1" aria-hidden="true">{{ link.icon }}</v-icon>
                  {{ link.label }}
                </a>
              </div>
            </div>
          </article>
        </div>
      </v-container>
    </section>

    <!-- ============ GRUPOS ============ -->
    <section
      v-for="(section, index) in sections"
      :key="section.id"
      class="section section-list"
      :class="{ alt: index % 2 === 1 }"
      :aria-labelledby="`grupo-${section.id}`"
    >
      <v-container class="site-container">
        <header class="group-head" :style="{ '--group-color': section.color }">
          <span class="group-mark" aria-hidden="true" />
          <h2 :id="`grupo-${section.id}`" class="group-title">{{ section.title }}</h2>
          <span class="group-count">
            {{ section.people.length }} {{ section.people.length === 1 ? 'pessoa' : 'pessoas' }}
          </span>
        </header>

        <v-row class="researcher-grid" align="start">
          <v-col
            v-for="person in section.people"
            :key="person.name"
            cols="12"
            sm="6"
            lg="4"
            xl="3"
            class="d-flex"
          >
            <ResearcherCard :researcher="person" :accent="section.color" />
          </v-col>
        </v-row>
      </v-container>
    </section>
  </div>
</template>

<style scoped>
  .researchers-page {
    background: #f5f7fa;
  }

  .site-container {
    width: 100%;
    max-width: 100% !important;
    padding-inline: clamp(0.75rem, 2vw, 2rem);
  }

  /* ============ HERO / DESTAQUES ============ */

  .hero {
    padding-top: clamp(130px, 10vw + 60px, 140px);
    padding-bottom: clamp(40px, 6vw, 60px);
  }

  .hero-container {
    display: flex;
    justify-content: center;
  }

  .hero-inner {
    width: 100%;
    max-width: min(98vw, 1800px);
    margin-inline: auto;
    padding-inline: clamp(0.75rem, 2vw, 2rem);
  }

  .hero-title {
    font-weight: 800;
    font-size: clamp(2rem, 3vw + 0.5rem, 3.1rem);
    line-height: 1.1;
    color: #0a0e1c;
    text-align: center;
    margin: 0 0 clamp(2.5rem, 5vw, 4rem);
  }

  .lead-card {
    display: grid;
    grid-template-columns: minmax(200px, 240px) minmax(0, 1fr);
    gap: clamp(1rem, 3vw, 1.75rem);
    background: #ffffff;
    border-radius: 40px;
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.16);
    padding: clamp(1.25rem, 3vw, 2.5rem);
    margin-bottom: clamp(1.25rem, 2vw, 1.75rem);
    align-items: center;
  }

  .lead-avatar-shell {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .lead-avatar {
    display: block;
    width: 100%;
    height: auto;
    max-width: 230px;
    aspect-ratio: 1;
    border-radius: 50%;
    object-fit: cover;
    border: 6px solid #ffffff;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.14);
  }

  .lead-content {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .lead-name {
    margin-top: 0;
    padding: 0;
    border: 0;
    font-weight: 700;
    font-size: clamp(1.2rem, 2vw, 1.4rem);
    color: #0a0e1c;
    margin-bottom: clamp(0.5rem, 1vw, 0.8rem);
  }

  .lead-role {
    font-weight: 500;
    font-size: clamp(0.85rem, 1.2vw, 0.95rem);
    color: #ff8800;
    margin-bottom: clamp(0.3rem, 0.8vw, 0.5rem);
  }

  .lead-description {
    hyphens: auto;
    font-size: clamp(0.9rem, 1.1vw, 0.95rem);
    line-height: 1.7;
    color: #003b52;
    margin-bottom: clamp(0.75rem, 1.5vw, 1rem);
  }

  .lead-links {
    display: flex;
    flex-wrap: wrap;
    gap: clamp(0.3rem, 1vw, 0.5rem);
  }

  /* ============ SEÇÕES COM GRID ============ */

  .section {
    padding-block: clamp(2.5rem, 5vw, 4.5rem);
  }

  .section-list {
    background: #ffffff;
  }

  .section-list.alt {
    background: #f5f7fa;
  }


  .center {
    text-align: center;
  }

  /* Título do grupo alinhado à grade, com a cor do grupo (a mesma da barrinha dos cards). */
  .group-head {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    margin: 0 0 clamp(1.5rem, 3vw, 2.25rem);
  }

  .group-mark {
    flex-shrink: 0;
    width: 6px;
    height: 1.1em;
    border-radius: 999px;
    background: var(--group-color);
    font-size: clamp(1.5rem, 1.6vw + 0.6rem, 2.1rem);
  }

  /* !important: o tema dá margin-top a todo h2 do conteúdo. */
  .group-title {
    margin: 0 !important;
    padding: 0;
    border: 0;
    font-weight: 800;
    font-size: clamp(1.5rem, 1.6vw + 0.6rem, 2.1rem);
    line-height: 1.15;
    color: #0a0e1c;
  }

  .group-count {
    flex-shrink: 0;
    margin-left: auto;
    padding: 0.3rem 0.8rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--group-color) 12%, #ffffff);
    font-size: 0.85rem;
    font-weight: 600;
    color: color-mix(in srgb, var(--group-color) 75%, #000);
    white-space: nowrap;
  }

  @media (max-width: 480px) {
    .group-head {
      flex-wrap: wrap;
      row-gap: 0.5rem;
    }

    .group-count {
      margin-left: calc(6px + 0.85rem);
    }
  }

  /* ============ GRID RESPONSIVO ============ */

  /* Só espaço vertical: o horizontal vem do padding das colunas (com column-gap a terceira coluna quebrava de linha). */
  .researcher-grid {
    row-gap: clamp(0.5rem, 1vw, 1rem);
  }

  /* ============ LINK CHIPS ============ */

  .link-chip {
    display: inline-flex;
    align-items: center;
    padding: clamp(0.35rem, 0.6vw, 0.5rem) clamp(0.6rem, 1vw, 0.75rem);
    border-radius: 999px;
    background: #ff8800;
    color: #ffffff;
    font-size: clamp(0.8rem, 0.95vw, 0.9rem);
    font-weight: 500;
    text-decoration: none;
    transition:
      transform 0.12s ease,
      box-shadow 0.12s ease,
      background 0.12s ease;
    box-shadow: 0 6px 14px rgba(255, 136, 0, 0.4);
    cursor: pointer;
    white-space: nowrap;
  }

  .link-chip:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.35);
    text-decoration: none !important;
  }

  .link-chip,
  .link-chip * {
    text-decoration: none !important;
  }

  /* ============ RESPONSIVO ============ */

  @media (max-width: 960px) {
    .hero {
      padding-top: 140px;
      padding-bottom: clamp(35px, 5vw, 50px);
    }

    .lead-card {
      grid-template-columns: minmax(0, 1fr);
      text-align: center;
      padding: clamp(1.25rem, 3vw, 2rem);
    }

    .lead-avatar-shell {
      justify-content: center;
      margin-bottom: clamp(1rem, 2vw, 1.25rem);
    }

    .lead-avatar {
      max-width: 220px;
    }

    .lead-name {
      text-align: center;
    }

    .lead-role {
      text-align: center;
    }

    .lead-description {
      text-align: left;
    }

    .lead-links {
      justify-content: center;
    }
  }

  @media (max-width: 600px) {
    .hero-title {
      text-align: center;
      margin-bottom: clamp(1.5rem, 3vw, 2.5rem);
    }

    .lead-card {
      padding: clamp(1rem, 2vw, 1.5rem);
      gap: clamp(0.8rem, 2vw, 1.25rem);
    }

    .lead-avatar {
      max-width: 180px;
    }

    .link-chip {
      font-size: clamp(0.75rem, 0.85vw, 0.85rem);
    }
  }

  @media (max-width: 480px) {
    .researcher-grid {
      width: 100%;
      row-gap: 0.5rem;
    }
    .lead-links {
      gap: 0.25rem;
    }

    .link-chip {
      min-height: 36px;
      padding: 0.3rem 0.7rem;
      font-size: 0.8rem;
    }
  }
</style>
