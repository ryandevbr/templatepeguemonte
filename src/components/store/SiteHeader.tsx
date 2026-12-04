import { CalendarHeart, Menu, Search, Sparkles, X } from "lucide-react";
import { useState } from "react";

import { storeConfig } from "@/config/store.config";

import { BrandMark } from "./BrandMark";
import { useStore } from "./store-context";

const navLinks = [
  { href: "#inicio", label: "Início" },
  { href: "#catalogo", label: "Catálogo" },
  { href: "#como-funciona", label: "Como Funciona" },
  { href: "#sobre", label: "Sobre" },
];

export const CATALOG_SEARCH_INPUT_ID = "busca-catalogo";

export function AnnouncementBar() {
  return (
    <div className="border-b border-border bg-background">
      <p className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-2 text-center text-xs font-medium text-foreground sm:text-sm">
        <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
        {storeConfig.announcement}
      </p>
    </div>
  );
}

export function SiteHeader() {
  const { itemCount, setDrawerOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const focusSearch = () => {
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById(CATALOG_SEARCH_INPUT_ID)?.focus({ preventScroll: true });
  };

  return (
    <header className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-soft">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            className="-ml-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-primary-foreground/10 md:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <a href="#inicio" className="flex min-w-0 items-center gap-2.5">
            <BrandMark />
            <span className="truncate font-display text-lg font-semibold leading-tight">
              {storeConfig.name}
            </span>
          </a>
        </div>

        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium transition-colors hover:bg-primary-foreground/10"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={focusSearch}
            aria-label="Buscar no catálogo"
            className="flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-primary-foreground/10"
          >
            <Search className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Orçamento, ${itemCount} ${itemCount === 1 ? "item" : "itens"}`}
            className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary-foreground px-3.5 text-sm font-semibold text-primary transition-opacity hover:opacity-90"
          >
            <CalendarHeart className="size-4.5" aria-hidden="true" />
            <span className="hidden min-[420px]:inline">Orçamento</span>
            <span
              data-testid="quote-count"
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground"
            >
              {itemCount}
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Principal (celular)"
          className="border-t border-primary-foreground/15 px-4 pb-3 pt-2 md:hidden"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-base font-medium transition-colors hover:bg-primary-foreground/10"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
