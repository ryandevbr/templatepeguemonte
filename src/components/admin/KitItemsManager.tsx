import {
  ArrowDown,
  ArrowUp,
  Check,
  Layers,
  Minus,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { KitItem } from "@/data/catalog";
import { processPieceImageToWhiteSquare } from "@/lib/piece-image";
import {
  PIECE_CATEGORIES,
  type PieceCategory,
  type RentalPiece,
  type RentalPieceInput,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";

interface KitItemsManagerProps {
  items: KitItem[];
  onChange: (next: KitItem[]) => void;
  inventoryPieces: RentalPiece[];
  onQuickCreatePiece: (input: RentalPieceInput) => Promise<RentalPiece | null>;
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
  inventoryPieces,
  onQuickCreatePiece,
  onUploadImage,
  uploading,
}: KitItemsManagerProps) {
  // Filtros do Catálogo Visual do Acervo
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");

  // Formulário de cadastro rápido sem sair do kit
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [quickName, setQuickName] = useState("");
  const [quickCategory, setQuickCategory] = useState<PieceCategory>("Bandejas & Doceiras");
  const [quickImage, setQuickImage] = useState("");
  const [quickDimensions, setQuickDimensions] = useState("");
  const [quickNotes, setQuickNotes] = useState("");
  const [quickAutoWhite, setQuickAutoWhite] = useState(true);
  const [processingQuickImg, setProcessingQuickImg] = useState(false);
  const [savingQuick, setSavingQuick] = useState(false);

  const filteredPieces = useMemo(() => {
    const q = searchQuery
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    return inventoryPieces.filter((piece) => {
      if (selectedCategory !== "Todas" && piece.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = `${piece.name} ${piece.category} ${piece.dimensions ?? ""}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return haystack.includes(q);
    });
  }, [inventoryPieces, searchQuery, selectedCategory]);

  // Mapa rápido para saber se a peça já está no kit e sua quantidade atual
  const selectedQtyByPiece = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      const key = item.pieceId || item.name.trim().toLowerCase();
      map.set(key, (map.get(key) ?? 0) + item.quantity);
    }
    return map;
  }, [items]);

  function handleSelectInventoryPiece(piece: RentalPiece) {
    const existingIndex = items.findIndex(
      (item) =>
        (item.pieceId && item.pieceId === piece.id) ||
        item.name.trim().toLowerCase() === piece.name.trim().toLowerCase(),
    );

    if (existingIndex >= 0) {
      onChange(
        items.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                pieceId: piece.id,
                image: piece.image || item.image || "",
                quantity: item.quantity + 1,
              }
            : item,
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
          image: piece.image || "",
          ...(piece.dimensions ? { dimensions: piece.dimensions } : {}),
          ...(piece.notes ? { notes: piece.notes } : {}),
        },
      ]);
    }
  }

  async function handleQuickImageUpload(file: File) {
    setProcessingQuickImg(true);
    try {
      const readyFile = quickAutoWhite
        ? await processPieceImageToWhiteSquare(file, { removeLightBackground: true })
        : file;
      const url = await onUploadImage(readyFile);
      if (url) setQuickImage(url);
    } finally {
      setProcessingQuickImg(false);
    }
  }

  async function handleQuickCreateSubmit() {
    const trimmed = quickName.trim();
    if (!trimmed) {
      toast.error("Informe o nome da peça.");
      return;
    }

    setSavingQuick(true);
    try {
      const payload: RentalPieceInput = {
        name: trimmed,
        category: quickCategory,
        ...(quickImage.trim() ? { image: quickImage.trim() } : {}),
        ...(quickDimensions.trim() ? { dimensions: quickDimensions.trim() } : {}),
        ...(quickNotes.trim() ? { notes: quickNotes.trim() } : {}),
      };

      const created = await onQuickCreatePiece(payload);

      if (created) {
        handleSelectInventoryPiece(created);
      } else {
        // Fallback local caso a tabela rental_pieces ainda não exista no banco
        onChange([
          ...items,
          {
            id: createItemId(),
            pieceId: createItemId(),
            name: trimmed,
            quantity: 1,
            image: quickImage.trim(),
            ...(quickDimensions.trim() ? { dimensions: quickDimensions.trim() } : {}),
            ...(quickNotes.trim() ? { notes: quickNotes.trim() } : {}),
          },
        ]);
      }

      setQuickName("");
      setQuickImage("");
      setQuickDimensions("");
      setQuickNotes("");
      setShowQuickCreate(false);
    } finally {
      setSavingQuick(false);
    }
  }

  function handleChangeQty(id: string, delta: number) {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item,
      ),
    );
  }

  function handleSetQty(id: string, raw: string) {
    const parsed = Number.parseInt(raw, 10);
    onChange(
      items.map((item) =>
        item.id === id
          ? { ...item, quantity: Number.isFinite(parsed) && parsed >= 1 ? parsed : 1 }
          : item,
      ),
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
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Layers className="size-4 text-primary" />
            Montador Visual do Kit — Peças do Acervo ({items.length})
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Clique nas peças do seu acervo para incluir no kit. Clicar novamente aumenta a
            quantidade.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          variant={showQuickCreate ? "outline" : "secondary"}
          onClick={() => setShowQuickCreate((prev) => !prev)}
          className="rounded-full text-xs"
        >
          {showQuickCreate ? (
            <>
              <X className="mr-1 size-3.5" />
              Fechar cadastro rápido
            </>
          ) : (
            <>
              <Plus className="mr-1 size-3.5" />
              Cadastrar peça rápida sem sair do kit
            </>
          )}
        </Button>
      </div>

      {/* Cadastro rápido de nova peça (salva em rental_pieces + adiciona ao kit) */}
      {showQuickCreate && (
        <div className="grid gap-3 rounded-xl border border-primary/30 bg-card p-3.5 sm:grid-cols-12">
          <div className="sm:col-span-12">
            <p className="text-xs font-semibold text-primary">
              Nova peça rápida (salva no Acervo e adiciona ao kit automaticamente)
            </p>
          </div>

          <div className="sm:col-span-6">
            <Label htmlFor="quick-piece-name" className="text-xs">
              Nome da peça *
            </Label>
            <Input
              id="quick-piece-name"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleQuickCreateSubmit();
                }
              }}
              placeholder="Ex.: Doceira Mostarda"
              className="mt-1 h-9 text-sm"
            />
          </div>

          <div className="sm:col-span-6">
            <Label htmlFor="quick-piece-cat" className="text-xs">
              Categoria
            </Label>
            <select
              id="quick-piece-cat"
              value={quickCategory}
              onChange={(e) => setQuickCategory(e.target.value as PieceCategory)}
              className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
            >
              {PIECE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-6">
            <Label htmlFor="quick-piece-dim" className="text-xs">
              Medidas (opcional)
            </Label>
            <Input
              id="quick-piece-dim"
              value={quickDimensions}
              onChange={(e) => setQuickDimensions(e.target.value)}
              placeholder="Ex.: 30cm diâmetro"
              className="mt-1 h-9 text-sm"
            />
          </div>

          <div className="sm:col-span-6">
            <Label htmlFor="quick-piece-notes" className="text-xs">
              Observação (?) (opcional)
            </Label>
            <Input
              id="quick-piece-notes"
              value={quickNotes}
              onChange={(e) => setQuickNotes(e.target.value)}
              placeholder="Ex.: Cerâmica fosca"
              className="mt-1 h-9 text-sm"
            />
          </div>

          <div className="sm:col-span-12">
            <Label htmlFor="quick-piece-img" className="text-xs">
              Foto da peça (Upload ou URL)
            </Label>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {quickImage && (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-0.5">
                  <img src={quickImage} alt="" className="h-full w-full object-contain" />
                </div>
              )}
              <Input
                id="quick-piece-img"
                value={quickImage}
                onChange={(e) => setQuickImage(e.target.value)}
                placeholder="https://..."
                className="h-9 flex-1 text-sm"
              />
              <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 text-xs font-medium hover:bg-accent">
                <Upload className="size-3.5" />
                {processingQuickImg ? "Processando..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading || processingQuickImg || savingQuick}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    await handleQuickImageUpload(file);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-muted-foreground">
              <input
                type="checkbox"
                checked={quickAutoWhite}
                onChange={(e) => setQuickAutoWhite(e.target.checked)}
                className="accent-primary"
              />
              <Sparkles className="size-3 text-primary" />
              Padronizar em quadrado branco (limpar fundo claro)
            </label>
          </div>

          <div className="flex items-center gap-2 sm:col-span-12">
            <Button
              type="button"
              size="sm"
              onClick={() => void handleQuickCreateSubmit()}
              disabled={!quickName.trim() || uploading || processingQuickImg || savingQuick}
              className="rounded-full"
            >
              <Plus className="mr-1 size-3.5" />
              {savingQuick ? "Salvando..." : "Salvar no acervo e adicionar ao kit"}
            </Button>
          </div>
        </div>
      )}

      {/* 1. Catálogo Visual do Acervo (busca + filtro por categoria + miniaturas clicáveis) */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar peça no acervo (ex.: Doceira, Painel, Tapete)..."
              className="h-9 rounded-full bg-background pl-9 pr-8 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["Todas", ...PIECE_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:border-primary/60",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredPieces.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-5 text-center text-xs text-muted-foreground">
            {inventoryPieces.length === 0
              ? 'Seu acervo ainda está vazio. Use o botão "+ Cadastrar peça rápida sem sair do kit" ou a aba "Acervo de Peças" no topo.'
              : "Nenhuma peça encontrada com esse filtro."}
          </div>
        ) : (
          <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
            {filteredPieces.map((piece) => {
              const selectedQty =
                selectedQtyByPiece.get(piece.id) ??
                selectedQtyByPiece.get(piece.name.trim().toLowerCase()) ??
                0;
              const isSelected = selectedQty > 0;

              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => handleSelectInventoryPiece(piece)}
                  className={cn(
                    "group relative flex cursor-pointer flex-col items-center rounded-xl border p-2 text-center transition-all hover:border-primary",
                    isSelected
                      ? "border-primary bg-primary/5 ring-1 ring-primary/40"
                      : "border-border bg-background",
                  )}
                >
                  {isSelected && (
                    <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground shadow-xs">
                      <Check className="size-2.5" />
                      {selectedQty}x
                    </span>
                  )}

                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-white p-1">
                    {piece.image ? (
                      <img
                        src={piece.image}
                        alt={piece.name}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Package className="size-6 text-muted-foreground/50" />
                    )}
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs font-semibold leading-tight text-foreground">
                    {piece.name}
                  </p>
                  {piece.dimensions && (
                    <p className="mt-0.5 line-clamp-1 text-[10px] text-muted-foreground">
                      {piece.dimensions}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Lista de Itens Selecionados no Kit */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Itens selecionados neste kit ({items.length})
        </p>

        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-card/60 px-4 py-4 text-center text-xs text-muted-foreground">
            Nenhuma peça selecionada ainda. Clique nas peças do acervo acima para montar o kit.
          </p>
        ) : (
          <ul className="space-y-2">
            {items.map((item, idx) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-2.5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-white">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <Package className="size-5 text-primary" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Quantidade: {item.quantity}
                    {item.dimensions ? ` • ${item.dimensions}` : ""}
                  </p>
                </div>

                {/* Controle - [ 1 ] + */}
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
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => handleSetQty(item.id, e.target.value)}
                    aria-label={`Quantidade de ${item.name}`}
                    className="h-7 w-12 px-1 text-center text-xs font-semibold"
                  />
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
    </div>
  );
}
