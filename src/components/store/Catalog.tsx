import { getRouteApi } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  categoryFilters,
  products as defaultProducts,
  sortOptions,
  type Product,
} from "@/data/catalog";
import { filterAndSortProducts, withParam, type CatalogSearch } from "@/lib/catalog-search";
import { formatBRL, getListPrice, getUnitPrice } from "@/lib/quote";
import { fetchStoreProductsFromSupabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

import { CATALOG_SEARCH_INPUT_ID } from "./SiteHeader";
import { defaultSize, useStore } from "./store-context";

const routeApi = getRouteApi("/");

export function Catalog() {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const category = search.categoria ?? "todos";
  const sort = search.ordem ?? "destaques";
  const [query, setQuery] = useState(search.q ?? "");
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(defaultProducts);

  useEffect(() => {
    let active = true;
    void fetchStoreProductsFromSupabase().then((remote) => {
      if (active && remote && remote.length > 0) {
        setCatalogProducts(remote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setParam = (key: keyof CatalogSearch, value: string | null) => {
    void navigate({
      to: ".",
      search: (prev) => withParam(prev, key, value),
      replace: true,
      resetScroll: false,
    });
  };

  const visible = filterAndSortProducts(catalogProducts, { category, query, sort });

  return (
    <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 md:py-20">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Catálogo</p>
        <h2 className="mt-2 text-3xl font-semibold text-foreground sm:text-4xl">
          Kits e peças para a sua festa
        </h2>
        <p className="mt-3 text-muted-foreground">
          Escolha um kit pronto ou combine peças avulsas. Consulte a data em um clique ou monte
          sua lista de orçamento.
        </p>
      </div>

      <div
        role="group"
        aria-label="Filtrar por categoria"
        className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {categoryFilters.map((filter) => {
          const active = filter.id === category;
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={active}
              onClick={() => setParam("categoria", filter.id === "todos" ? null : filter.id)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_13rem]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id={CATALOG_SEARCH_INPUT_ID}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setParam("q", event.target.value.trim() || null);
            }}
            placeholder='Busque por tema ou peça (ex.: "Safari", "Cilindros", "Boho")'
            aria-label="Buscar por tema ou peça"
            className="h-11 rounded-full bg-card pl-10 text-base md:text-sm"
          />
        </div>
        <Select value={sort} onValueChange={(value) => setParam("ordem", value === "destaques" ? null : value)}>
          <SelectTrigger aria-label="Ordenar por" className="h-11 rounded-full bg-card px-4">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {visible.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <p className="font-display text-xl font-semibold text-foreground">Nada por aqui… ainda</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Não encontramos kits com esses filtros. Tente outro tema ou veja o catálogo completo.
          </p>
          <Button
            variant="outline"
            className="mt-5 rounded-full"
            onClick={() => {
              setQuery("");
              void navigate({ to: ".", search: {}, replace: true, resetScroll: false });
            }}
          >
            Limpar filtros
          </Button>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function highlightLabel(product: Product): string | null {
  if (product.is_on_sale) return "Promoção";
  if (product.category === "kits" || (product.tags ?? []).includes("kits")) return "Kit Completo";
  return null;
}

export function modalityLabel(product: Product): string {
  if (product.listing_type === "sale") return "Venda";
  const period = product.rental_period.replace(/^por /, "Por ");
  return product.listing_type === "both" ? `Aluguel ou venda • ${period}` : `Aluguel • ${period}`;
}

function ProductCard({ product }: { product: Product }) {
  const { addItem, openDateCheck, openDetail } = useStore();
  const highlight = highlightLabel(product);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-soft">
      <button
        type="button"
        onClick={() => openDetail(product)}
        aria-label={`Ver detalhes de ${product.name}`}
        className="relative block aspect-4/5 w-full cursor-pointer overflow-hidden bg-muted"
      >
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          width={832}
          height={1040}
          className="size-full object-cover"
        />
        <span className="absolute inset-x-2 top-2 flex flex-wrap items-start justify-between gap-1">
          <span className="rounded-full bg-card/90 px-2 py-1 text-[10px] font-semibold text-foreground sm:text-xs">
            {modalityLabel(product)}
          </span>
          {highlight && (
            <span
              className={cn(
                "rounded-full px-2 py-1 text-[10px] font-semibold sm:text-xs",
                product.is_on_sale
                  ? "bg-primary text-primary-foreground"
                  : "bg-foreground text-background",
              )}
            >
              {highlight}
            </span>
          )}
        </span>
      </button>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="text-base font-semibold leading-snug text-foreground sm:text-lg">
          <button
            type="button"
            onClick={() => openDetail(product)}
            className="cursor-pointer text-left hover:text-primary"
          >
            {product.name}
          </button>
        </h3>
        <p className="mt-1.5 line-clamp-3 text-xs leading-snug text-muted-foreground sm:text-sm">
          {product.description}
        </p>

        <div className="mt-auto pt-3">
          {product.is_on_sale && (
            <p className="text-xs text-muted-foreground line-through">
              {formatBRL(getListPrice(product))}
            </p>
          )}
          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-lg font-bold text-foreground sm:text-xl">
              {formatBRL(getUnitPrice(product))}
            </span>
            <span className="text-xs text-muted-foreground">{product.rental_period}</span>
          </p>
          <div className="mt-3 grid gap-2">
            <Button
              className="h-10 rounded-full px-2 text-[13px] sm:text-sm"
              onClick={() => openDateCheck(product)}
            >
              📅 Consultar Data
            </Button>
            <Button
              variant="outline"
              className="h-10 rounded-full px-2 text-[13px] sm:text-sm"
              onClick={() => addItem(product, defaultSize(product))}
            >
              + Orçamento
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
