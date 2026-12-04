# Template Pegue e Monte — Vitrine Studio

Template multi-tenant para lojas de locação de decoração, desenvolvido com React, TanStack Start, Vite, TypeScript, Tailwind CSS, Supabase e Vercel.

## Configuração

Defina estas variáveis no ambiente local ou no painel de deploy:

| Variável | Descrição |
| --- | --- |
| `VITE_STORE_SLUG` | Identificador da loja ativa |
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Chave pública anon do Supabase |

As configurações e os dados de apresentação da loja ficam em `src/config/store.config.ts`. O catálogo fica em `src/data/catalog.ts`.

## Desenvolvimento

Requer Node.js e npm.

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
```

```
templatepeguemonte
├─ .prettierignore
├─ .prettierrc
├─ AGENTS.md
├─ bun.lock
├─ bunfig.toml
├─ components.json
├─ eslint.config.js
├─ package-lock.json
├─ package.json
├─ public
│  ├─ favicon.png
│  ├─ og-image.jpg
│  └─ robots.txt
├─ README.md
├─ src
│  ├─ assets
│  │  ├─ arco-organico.jpg
│  │  ├─ hero-festa.jpg
│  │  ├─ kit-adulto-rose-gold.jpg
│  │  ├─ kit-boho-terracota.jpg
│  │  ├─ kit-cha-revelacao-ursinhos.jpg
│  │  ├─ kit-jardim-encantado.jpg
│  │  ├─ kit-safari-baby.jpg
│  │  ├─ mesa-cavalete-boleiras.jpg
│  │  ├─ trio-cilindros-painel.jpg
│  │  └─ trio-mesas-cubo.jpg
│  ├─ components
│  │  ├─ store
│  │  │  ├─ BrandMark.tsx
│  │  │  ├─ Catalog.tsx
│  │  │  ├─ Hero.tsx
│  │  │  ├─ InfoSections.tsx
│  │  │  ├─ QuoteDrawer.tsx
│  │  │  ├─ SiteHeader.tsx
│  │  │  └─ store-context.tsx
│  │  └─ ui
│  │     ├─ accordion.tsx
│  │     ├─ alert-dialog.tsx
│  │     ├─ alert.tsx
│  │     ├─ aspect-ratio.tsx
│  │     ├─ avatar.tsx
│  │     ├─ badge.tsx
│  │     ├─ breadcrumb.tsx
│  │     ├─ button.tsx
│  │     ├─ calendar.tsx
│  │     ├─ card.tsx
│  │     ├─ carousel.tsx
│  │     ├─ chart.tsx
│  │     ├─ checkbox.tsx
│  │     ├─ collapsible.tsx
│  │     ├─ command.tsx
│  │     ├─ context-menu.tsx
│  │     ├─ dialog.tsx
│  │     ├─ drawer.tsx
│  │     ├─ dropdown-menu.tsx
│  │     ├─ form.tsx
│  │     ├─ hover-card.tsx
│  │     ├─ input-otp.tsx
│  │     ├─ input.tsx
│  │     ├─ label.tsx
│  │     ├─ menubar.tsx
│  │     ├─ navigation-menu.tsx
│  │     ├─ pagination.tsx
│  │     ├─ popover.tsx
│  │     ├─ progress.tsx
│  │     ├─ radio-group.tsx
│  │     ├─ resizable.tsx
│  │     ├─ scroll-area.tsx
│  │     ├─ select.tsx
│  │     ├─ separator.tsx
│  │     ├─ sheet.tsx
│  │     ├─ sidebar.tsx
│  │     ├─ skeleton.tsx
│  │     ├─ slider.tsx
│  │     ├─ sonner.tsx
│  │     ├─ switch.tsx
│  │     ├─ table.tsx
│  │     ├─ tabs.tsx
│  │     ├─ textarea.tsx
│  │     ├─ toggle-group.tsx
│  │     ├─ toggle.tsx
│  │     └─ tooltip.tsx
│  ├─ config
│  │  └─ store.config.ts
│  ├─ data
│  │  └─ catalog.ts
│  ├─ hooks
│  │  └─ use-mobile.tsx
│  ├─ lib
│  │  ├─ catalog-search.ts
│  │  ├─ error-capture.ts
│  │  ├─ error-page.ts
│  │  ├─ quote.ts
│  │  ├─ supabase.ts
│  │  └─ utils.ts
│  ├─ router.tsx
│  ├─ routes
│  │  ├─ index.tsx
│  │  ├─ README.md
│  │  └─ __root.tsx
│  ├─ routeTree.gen.ts
│  ├─ server.ts
│  ├─ start.ts
│  ├─ styles.css
│  └─ test
│     ├─ app-routing.test.tsx
│     ├─ quote.test.ts
│     └─ setup.ts
├─ tsconfig.json
├─ vercel.json
├─ vite.config.ts
└─ vitest.config.ts

```