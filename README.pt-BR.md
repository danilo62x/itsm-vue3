# ITSM / Vue 3

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Plataforma de ITSM em Vue 3 + Tailwind: dashboard (incidentes, ativos, SLA, mudanças), inventário de ativos (CMDB), incidentes com SLA, gestão de mudanças (change board + aprovação), licenças/contratos com vencimento e inventário por departamento. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Inventário de ativos (CMDB) com filtros
- Gestão de mudanças (board) + aprovação
- Incidentes com SLA + licenças/contratos
- Dashboard: ativos por tipo, SLA, vencimentos
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Ativos / CMDB: Inventário e status
- Mudanças: Board e aprovação
- Licenças: Uso e vencimento
- Dashboard: SLA e ativos por tipo

## Stack

- Vue 3
- TypeScript
- Vite 6
- Tailwind CSS v4
- Pinia
- Vue Router 4
- ApexCharts
- VeeValidate

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `ti@empresa.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, itsm, layout, ui
├── composables/
├── data/
├── i18n/  locales
├── lib/
├── router/
├── stores/
├── views/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/itsm-react
- Angular 19: https://github.com/danilo62x/itsm-angular
- Laravel 11: https://github.com/danilo62x/itsm-laravel
- HTML estático: https://github.com/danilo62x/itsm-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
