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
