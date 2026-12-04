import { defineClientConfig } from '@vuepress/client'
import Layout from './layouts/Layout.vue'

import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import '@mdi/font/css/materialdesignicons.css'
import { aliases, mdi } from 'vuetify/iconsets/mdi'

// ─── Importações seletivas (tree-shaking manual) ───
// Só inclui os componentes realmente usados no site (~15 vs ~80+)
import {
  VApp,
  VAppBar,
  VAvatar,
  VBtn,
  VCard,
  VCarousel,
  VCarouselItem,
  VCol,
  VContainer,
  VDialog,
  VFooter,
  VIcon,
  VImg,
  VMain,
  VRow,
} from 'vuetify/components'

// Componentes usados direto nos .md das páginas principais. Registrados de forma
// síncrona: com o plugin register-components eles eram assíncronos, e ao abrir
// uma página o layout aparecia vazio (só navbar + rodapé) até o chunk chegar.
import About from './components/About.vue'
import Home from './components/Home.vue'
import Pesquisas from './components/Pesquisas.vue'
import PostsList from './components/PostsList.vue'
import Publications from './components/Publications.vue'
import Researchers from './components/Researchers.vue'

import DetailProject from './layouts/DetailProject.vue'
import DetailContent from './layouts/DetailContent.vue'
import DetailPublication from './layouts/DetailPublication.vue'
import NotFound from './layouts/NotFound.vue'

export default defineClientConfig({
  enhance({ app }) {
    const vuetify = createVuetify({
      components: {
        VApp,
        VAppBar,
        VAvatar,
        VBtn,
        VCard,
        VCarousel,
        VCarouselItem,
        VCol,
        VContainer,
        VDialog,
        VFooter,
        VIcon,
        VImg,
        VMain,
        VRow,
      },
      icons: {
        defaultSet: 'mdi',
        aliases,
        sets: { mdi },
      },
      defaults: {
        global: {
          style: {
            fontFamily: 'Poppins, sans-serif',
          },
        },
      },
    })
    app.use(vuetify)

    app.component('About', About)
    app.component('Home', Home)
    app.component('Pesquisas', Pesquisas)
    app.component('PostsList', PostsList)
    app.component('Publications', Publications)
    app.component('Researchers', Researchers)
  },
  layouts: { Layout, DetailProject, DetailContent, DetailPublication, NotFound },
})
