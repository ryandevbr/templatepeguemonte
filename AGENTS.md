## Project rules
- Store settings (name, WhatsApp, primary color, address, hero copy) live only in `src/config/store.config.ts`; components never hard-code them. Why: the owner integrates by editing one file.
- Products live in `src/data/catalog.ts` and keep the `Product` field names (snake_case, e.g. `rental_price`, `is_on_sale`) unchanged. Why: the shape mirrors the owner's external product model.
- The primary color is applied at runtime from the config on `<html>` in `src/routes/__root.tsx`, with the text color picked by contrast in `src/lib/quote.ts`. Why: changing the config color must restyle the whole site.
- WhatsApp message building, pricing and catalog filtering are pure functions in `src/lib/quote.ts` and `src/lib/catalog-search.ts`, tested in `src/test/`. Why: components stay presentational.
- Catalog filters, search and sorting are URL search params on `/` (`categoria`, `q`, `ordem`). Why: filtered views are shareable.
