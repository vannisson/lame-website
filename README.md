# lame-website

Site do Laboratório do Manuscrito Escolar (LAME), desenvolvido com VuePress e Vuetify. O conteúdo é administrado pelo Decap CMS e publicado na Netlify.

## Desenvolvimento

Requer Node.js 22.18 ou superior.

```bash
npm ci
npm run dev
```

O servidor local informa a URL de acesso no terminal.

## Build

```bash
npm run build
```

Os arquivos estáticos são gerados em `docs/.vuepress/dist`.

## Conteúdo e imagens

```bash
npm run generate:content
npm run optimize:images
```

O painel do CMS fica disponível em `/admin/`.
