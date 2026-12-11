import {
  ArrowDown,
  ArrowUp,
  Layers,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { KitItem } from "@/data/catalog";
import { parseDescriptionToKitItems } from "@/lib/kit-items";

export interface ReusablePiece {
  id: string;
  name: string;
  image?: string;
  dimensions?: string;
  notes?: string;
}

interface KitItemsManagerProps {
  items: KitItem[];
  onChange: (next: KitItem[]) => void;
  reusablePieces: ReusablePiece[];
  onUploadImage: (file: File) => Promise<string | null>;
  uploading: boolean;
  description?: string;
}

function createItemId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function KitItemsManager({
  items,
  onChange,
  reusablePieces,
  onUploadImage,
  uploading,
  description = "",
}: KitItemsManagerProps) {
  const [reuseQuery, setReuseQuery] = useState("");
  const [showReuseList, setShowReuseList] = useState(false);

  const filteredReusable = useMemo(() => {
    const q = reuseQuery
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (!q) return reusablePieces.slice(0, 8);
    return reusablePieces
      .filter((p) =>
        p.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .includes(q),
      )
      .slice(0, 8);
  }, [reusablePieces, reuseQuery]);

  function handleAddEmptyRow() {
    onChange([
      ...items,
      {
        id: createItemId(),
        name: "",
        quantity: 1,
      },
    ]);
  }

  function handleUpdateField(
    id: string,
    field: "name" | "quantity" | "image" | "dimensions" | "notes",
    value: string | number,
  ) {
    onChange(
      items.map((item) => {
        if (item.id !== id) return item;
        if (field === "quantity") {
          const parsed = typeof value === "number" ? value : Number.parseInt(value, 10);
          return { ...item, quantity: Number.isFinite(parsed) && parsed >= 1 ? parsed : 1 };
        }
        const strVal = String(value);
        if (field === "name") {
          return { ...item, name: strVal };
        }
        const next: KitItem = { ...item };
        if (strVal.trim()) {
          next[field] = strVal;
        } else {
          delete next[field];
        }
        return next;
      }),
    );
  }

  function handleReusePiece(piece: ReusablePiece) {
    const existingIndex = items.findIndex(
      (item) =>
        (item.pieceId && item.pieceId === piece.id) ||
        (item.name.trim() && item.name.trim().toLowerCase() === piece.name.trim().toLowerCase()),
    );

    if (existingIndex >= 0) {
      onChange(
        items.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      );
    } else {
      onChange([
        ...items,
        {
          id: createItemId(),
          pieceId: piece.id,
          name: piece.name,
          quantity: 1,
          ...(piece.image ? { image: piece.image } : {}),
          ...(piece.dimensions ? { dimensions: piece.dimensions } : {}),
          ...(piece.notes ? { notes: piece.notes } : {}),
        },
      ]);
    }

    setReuseQuery("");
    setShowReuseList(false);
  }

  function handleImportFromDescription() {
    const parsed = parseDescriptionToKitItems(description);
    if (parsed.length === 0) return;
    onChange(
      parsed.map((item) => ({
        ...item,
        id: createItemId(),
      })),
    );
  }

  function handleRemoveItem(id: string) {
    onChange(items.filter((item) => item.id !== id));
  }

  function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    onChange(next);
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/25 p-4 sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Layers className="size-4 text-primary" />
            Itens inclusos no Kit ({items.length})
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Cada linha abaixo aparece como um card individual na vitrine, com foto, quantidade e
            botão de detalhes (?).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {items.length === 0 && description.trim().length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleImportFromDescription}
              className="rounded-full text-xs"
            >
              <Sparkles className="mr-1.5 size-3.5 text-primary" />
              Extrair da descrição
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleAddEmptyRow}
            className="rounded-full"
          >
            <Plus className="mr-1 size-3.5" />
            Adicionar item ao kit
          </Button>
        </div>
      </div>

      {/* Reutilizar peça já cadastrada em outros kits ou na tabela rental_pieces */}
      {reusablePieces.length > 0 && (
        <div className="relative">
          <Label htmlFor="reuse-piece-search" className="text-xs font-medium">
            Reutilizar peça já cadastrada (puxa nome e foto em 1 clique)
          </Label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="reuse-piece-search"
              value={reuseQuery}
              onFocus={() => setShowReuseList(true)}
              onBlur={() => {
                window.setTimeout(() => setShowReuseList(false), 180);
              }}
              onChange={(e) => {
                setReuseQuery(e.target.value);
                setShowReuseList(true);
              }}
              placeholder="Buscar Doceira, Painel, Tapete já usado em outro kit..."
              className="bg-background pl-9 pr-8 text-sm"
            />
            {reuseQuery && (
              <button
                type="button"
                aria-label="Limpar busca de peça"
                onClick={() => setReuseQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {showReuseList && filteredReusable.length > 0 && (
            <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-border bg-card p-1.5 shadow-lg">
              {filteredReusable.map((piece) => (
                <li key={piece.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleReusePiece(piece);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-muted"
                  >
                    {piece.image ? (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/70 bg-white p-0.5">
                        <img
                          src={piece.image}
                          alt={piece.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/60 text-primary">
                        <Package className="size-4" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{piece.name}</p>
                      {piece.dimensions && (
                        <p className="truncate text-xs text-muted-foreground">{piece.dimensions}</p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
                      + Usar
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Repetidor editável de itens */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/60 px-4 py-6 text-center">
          <p className="text-sm text-muted-foreground">
            Nenhum item individual cadastrado ainda. Clique em{" "}
            <strong className="font-semibold text-foreground">+ Adicionar item ao kit</strong> para
            incluir peças com foto e quantidade.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item, idx) => (
            <li
              key={item.id}
              className="rounded-xl border border-border bg-card p-3 shadow-2xs"
            >
              <div className="flex flex-wrap items-start gap-3">
                {/* Foto da peça (preview + upload) */}
                <div className="flex flex-col items-center gap-1.5">
                  {item.image ? (
                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-white">
                      <img
                        src={item.image}
                        alt={item.name || "Peça do kit"}
                        className="h-full w-full object-contain p-1"
                      />
                    </div>
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/60 text-primary">
                      <Package className="size-5" />
                    </div>
                  )}

                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-input bg-background px-2 py-1 text-[11px] font-medium hover:bg-accent">
                    <Upload className="size-3" />
                    Foto
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await onUploadImage(file);
                        if (url) handleUpdateField(item.id, "image", url);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                {/* Campos editáveis da peça */}
                <div className="grid min-w-0 flex-1 gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <Label htmlFor={`item-name-${item.id}`} className="text-[11px]">
                      Nome da peça *
                    </Label>
                    <Input
                      id={`item-name-${item.id}`}
                      value={item.name}
                      onChange={(e) => handleUpdateField(item.id, "name", e.target.value)}
                      placeholder="Ex.: Doceira Mostarda, Tapete Cor de Areia..."
                      className="mt-1 h-9 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <Label htmlFor={`item-qty-${item.id}`} className="text-[11px]">
                      Quantidade
                    </Label>
                    <Input
                      id={`item-qty-${item.id}`}
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => handleUpdateField(item.id, "quantity", e.target.value)}
                      className="mt-1 h-9 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <Label htmlFor={`item-dim-${item.id}`} className="text-[11px]">
                      Medidas (opcional)
                    </Label>
                    <Input
                      id={`item-dim-${item.id}`}
                      value={item.dimensions || ""}
                      onChange={(e) => handleUpdateField(item.id, "dimensions", e.target.value)}
                      placeholder="Ex.: 2,10m x 1,00m"
                      className="mt-1 h-8 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <Label htmlFor={`item-notes-${item.id}`} className="text-[11px]">
                      Observação (?) (opcional)
                    </Label>
                    <Input
                      id={`item-notes-${item.id}`}
                      value={item.notes || ""}
                      onChange={(e) => handleUpdateField(item.id, "notes", e.target.value)}
                      placeholder="Ex.: Com capa sublimada"
                      className="mt-1 h-8 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <Label htmlFor={`item-img-url-${item.id}`} className="text-[11px]">
                      URL da foto (opcional)
                    </Label>
                    <Input
                      id={`item-img-url-${item.id}`}
                      value={item.image || ""}
                      onChange={(e) => handleUpdateField(item.id, "image", e.target.value)}
                      placeholder="https://..."
                      className="mt-1 h-8 text-xs"
                    />
                  </div>
                </div>

                {/* Ações de reordenar e remover */}
                <div className="flex shrink-0 items-center gap-1 sm:flex-col">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-7"
                    aria-label={`Mover ${item.name || "item"} para cima`}
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                  >
                    <ArrowUp className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-7"
                    aria-label={`Mover ${item.name || "item"} para baixo`}
                    disabled={idx === items.length - 1}
                    onClick={() => handleMove(idx, 1)}
                  >
                    <ArrowDown className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-7"
                    aria-label={`Remover ${item.name || "item"}`}
                    onClick={() => handleRemoveItem(item.id)}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
