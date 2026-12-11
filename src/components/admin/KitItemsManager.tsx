import {
  ArrowDown,
  ArrowUp,
  Layers,
  Minus,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { KitItem } from "@/data/catalog";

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
}: KitItemsManagerProps) {
  // Campos do formulário rápido de peça
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [pieceId, setPieceId] = useState<string | undefined>(undefined);
  const [pieceName, setPieceName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [pieceImage, setPieceImage] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [notes, setNotes] = useState("");

  // Busca de peças reutilizáveis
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

  function resetDraft() {
    setEditingItemId(null);
    setPieceId(undefined);
    setPieceName("");
    setQuantity("1");
    setPieceImage("");
    setDimensions("");
    setNotes("");
  }

  function handleAddOrUpdateItem() {
    const trimmedName = pieceName.trim();
    if (!trimmedName) return;

    const parsedQty = Number.parseInt(quantity, 10);
    const safeQty = Number.isFinite(parsedQty) && parsedQty >= 1 ? parsedQty : 1;

    const nextItem: KitItem = {
      id: editingItemId || createItemId(),
      ...(pieceId ? { pieceId } : {}),
      name: trimmedName,
      quantity: safeQty,
      ...(pieceImage.trim() ? { image: pieceImage.trim() } : {}),
      ...(dimensions.trim() ? { dimensions: dimensions.trim() } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };

    if (editingItemId) {
      onChange(items.map((item) => (item.id === editingItemId ? nextItem : item)));
    } else {
      onChange([...items, nextItem]);
    }
    resetDraft();
  }

  function handleReusePiece(piece: ReusablePiece) {
    const existingIndex = items.findIndex(
      (item) =>
        (item.pieceId && item.pieceId === piece.id) ||
        item.name.trim().toLowerCase() === piece.name.trim().toLowerCase(),
    );

    if (existingIndex >= 0) {
      const updated = items.map((item, idx) =>
        idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item,
      );
      onChange(updated);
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

  function handleEditItem(item: KitItem) {
    setEditingItemId(item.id);
    setPieceId(item.pieceId);
    setPieceName(item.name);
    setQuantity(String(item.quantity));
    setPieceImage(item.image || "");
    setDimensions(item.dimensions || "");
    setNotes(item.notes || "");
  }

  function handleRemoveItem(id: string) {
    onChange(items.filter((item) => item.id !== id));
    if (editingItemId === id) {
      resetDraft();
    }
  }

  function handleChangeQty(id: string, delta: number) {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item,
      ),
    );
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Layers className="size-4 text-primary" />
            Itens inclusos no Kit ({items.length})
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Cadastre cada peça com foto, quantidade e medidas para exibir a lista detalhada na
            vitrine.
          </p>
        </div>
      </div>

      {/* 1. Reutilizar peças já cadastradas */}
      {reusablePieces.length > 0 && (
        <div className="relative">
          <Label htmlFor="reuse-piece-search" className="text-xs font-medium">
            Reutilizar peça já cadastrada (1 clique)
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
                // Pequeno atraso para permitir o clique no item antes de fechar
                window.setTimeout(() => setShowReuseList(false), 180);
              }}
              onChange={(e) => {
                setReuseQuery(e.target.value);
                setShowReuseList(true);
              }}
              placeholder="Buscar painel, cilindro, boleira já usada em outro kit..."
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
                      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/70 bg-white p-0.5">
                        <img
                          src={piece.image}
                          alt={piece.name}
                          className="size-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/60 text-primary">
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

      {/* 2. Formulário rápido para adicionar / editar peça */}
      <div className="grid gap-3 rounded-xl border border-border bg-card p-3.5 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <Label htmlFor="piece-name" className="text-xs">
            Nome da peça
          </Label>
          <Input
            id="piece-name"
            value={pieceName}
            onChange={(e) => setPieceName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddOrUpdateItem();
              }
            }}
            placeholder="Ex.: Painel redondo 1,5m"
            className="mt-1 h-9 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="piece-qty" className="text-xs">
            Qtd.
          </Label>
          <Input
            id="piece-qty"
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="mt-1 h-9 text-sm"
          />
        </div>

        <div className="sm:col-span-4">
          <Label htmlFor="piece-dimensions" className="text-xs">
            Medidas (opcional)
          </Label>
          <Input
            id="piece-dimensions"
            value={dimensions}
            onChange={(e) => setDimensions(e.target.value)}
            placeholder="Ex.: 2,10m x 1,00m"
            className="mt-1 h-9 text-sm"
          />
        </div>

        <div className="sm:col-span-6">
          <Label htmlFor="piece-image" className="text-xs">
            Foto da peça (opcional — Upload ou URL)
          </Label>
          <div className="mt-1 flex items-center gap-2">
            {pieceImage && (
              <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-white p-0.5">
                <img src={pieceImage} alt="" className="size-full object-contain" />
              </div>
            )}
            <Input
              id="piece-image"
              value={pieceImage}
              onChange={(e) => setPieceImage(e.target.value)}
              placeholder="https://..."
              className="h-9 flex-1 text-sm"
            />
            <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-2.5 text-xs font-medium hover:bg-accent">
              <Upload className="size-3.5" />
              Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await onUploadImage(file);
                  if (url) setPieceImage(url);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        </div>

        <div className="sm:col-span-6">
          <Label htmlFor="piece-notes" className="text-xs">
            Observação no ícone (?) (opcional)
          </Label>
          <Input
            id="piece-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Acompanha capa em tecido sublimado"
            className="mt-1 h-9 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:col-span-12">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleAddOrUpdateItem}
            disabled={!pieceName.trim() || uploading}
            className="rounded-full"
          >
            <Plus className="mr-1 size-3.5" />
            {editingItemId ? "Atualizar peça" : "Adicionar peça ao kit"}
          </Button>
          {editingItemId && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={resetDraft}
              className="rounded-full"
            >
              Cancelar edição
            </Button>
          )}
        </div>
      </div>

      {/* 3. Lista de itens adicionados ao kit (reordenar, ajustar quantidade, editar e remover) */}
      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item, idx) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-2.5"
            >
              {item.image ? (
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-white p-1">
                  <img src={item.image} alt={item.name} className="size-full object-contain" />
                </div>
              ) : (
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/60 text-primary">
                  <Package className="size-5" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">{item.name}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                  <span>Quantidade: {item.quantity}</span>
                  {item.dimensions && <span>• {item.dimensions}</span>}
                  {item.notes && <span className="truncate">• {item.notes}</span>}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7"
                  aria-label={`Diminuir quantidade de ${item.name}`}
                  disabled={item.quantity <= 1}
                  onClick={() => handleChangeQty(item.id, -1)}
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7"
                  aria-label={`Aumentar quantidade de ${item.name}`}
                  onClick={() => handleChangeQty(item.id, 1)}
                >
                  <Plus className="size-3.5" />
                </Button>

                <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7"
                  aria-label={`Mover ${item.name} para cima`}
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
                  aria-label={`Mover ${item.name} para baixo`}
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
                  aria-label={`Editar ${item.name}`}
                  onClick={() => handleEditItem(item)}
                >
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7"
                  aria-label={`Remover ${item.name}`}
                  onClick={() => handleRemoveItem(item.id)}
                >
                  <Trash2 className="size-3.5 text-destructive" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
