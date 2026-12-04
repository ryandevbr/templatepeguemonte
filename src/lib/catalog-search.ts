import type { Product } from "@/data/catalog";
import { getUnitPrice } from "@/lib/quote";

export interface CatalogSearch {
  categoria?: string;
  q?: string;
  ordem?: string;
}

export function validateCatalogSearch(search: Record<string, unknown>): CatalogSearch {
  const out: CatalogSearch = {};
  const categoria = search["categoria"];
  const q = search["q"];
  const ordem = search["ordem"];
  if (typeof categoria === "string" && categoria) out.categoria = categoria;
  if (typeof q === "string" && q) out.q = q;
  if (typeof ordem === "string" && ordem) out.ordem = ordem;
  return out;
}

export function withParam(
  prev: CatalogSearch,
  key: keyof CatalogSearch,
  value: string | null,
): CatalogSearch {
  const next: CatalogSearch = { ...prev };
  if (value) next[key] = value;
  else delete next[key];
  return next;
}

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function filterAndSortProducts(
  products: Product[],
  options: { category: string; query: string; sort: string },
): Product[] {
  const query = normalize(options.query.trim());
  const filtered = products.filter((product) => {
    if (!product.active) return false;
    if (options.category === "promocoes") {
      if (!product.is_on_sale) return false;
    } else if (options.category !== "todos") {
      const inCategory =
        product.category === options.category ||
        (product.tags ?? []).some((tag) => tag === options.category);
      if (!inCategory) return false;
    }
    if (!query) return true;
    const haystack = normalize(
      [
        product.name,
        product.sku,
        product.material,
        product.description,
        ...product.characteristics,
      ].join(" "),
    );
    return haystack.includes(query);
  });

  if (options.sort === "menor-valor") {
    return [...filtered].sort((a, b) => getUnitPrice(a) - getUnitPrice(b));
  }
  if (options.sort === "maior-valor") {
    return [...filtered].sort((a, b) => getUnitPrice(b) - getUnitPrice(a));
  }
  return [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
}
