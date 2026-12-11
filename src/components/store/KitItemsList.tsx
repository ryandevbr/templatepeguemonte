import { HelpCircle, Package, Ruler } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { KitItem } from "@/data/catalog";

export function KitItemsList({ items }: { items: KitItem[] }) {
  if (!items || items.length === 0) return null;

  return (
    <section aria-label="Itens inclusos no Kit" className="mt-5">
      <h3 className="text-sm font-semibold text-foreground">Itens inclusos no Kit:</h3>

      <ul className="mt-2.5 flex flex-col gap-2.5">
        {items.map((item) => {
          const hasDetails = Boolean(item.image || item.dimensions || item.notes);

          return (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 text-foreground transition-colors hover:border-primary/40"
            >
              {/* Esquerda: Thumbnail 48x48px com fundo branco e object-contain, ou ícone neutro */}
              {item.image ? (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-white">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    width={48}
                    height={48}
                    className="h-full w-full object-contain p-1"
                  />
                </div>
              ) : (
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-muted/60 text-primary"
                  aria-hidden="true"
                >
                  <Package className="size-5" />
                </div>
              )}

              {/* Centro: Nome em destaque (truncate) e Quantidade abaixo */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold leading-tight text-foreground">
                  {item.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Quantidade: {item.quantity}
                </p>
              </div>

              {/* Direita: Botão circular discreto (?) com Popover de detalhes */}
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Ver detalhes de ${item.name}`}
                    title="Ver detalhes da peça"
                    className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <HelpCircle className="size-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  sideOffset={6}
                  className="w-72 rounded-xl border border-border bg-card p-3.5 text-foreground shadow-lg"
                >
                  {item.image && (
                    <div className="mb-3 flex h-40 w-full items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-white p-2">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  )}

                  <p className="text-sm font-semibold leading-snug text-foreground">{item.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Quantidade: {item.quantity}
                  </p>

                  {item.dimensions && (
                    <div className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-muted/60 px-2.5 py-2 text-xs text-foreground/85">
                      <Ruler className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        <strong className="font-semibold">Medidas:</strong> {item.dimensions}
                      </span>
                    </div>
                  )}

                  {item.notes && (
                    <p className="mt-2 text-xs leading-relaxed text-foreground/80">{item.notes}</p>
                  )}

                  {!hasDetails && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Item incluso na locação deste kit.
                    </p>
                  )}
                </PopoverContent>
              </Popover>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
