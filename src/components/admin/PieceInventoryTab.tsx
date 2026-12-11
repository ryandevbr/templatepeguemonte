import {
  Boxes,
  Package,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { processPieceImageToWhiteSquare } from "@/lib/piece-image";
import {
  PIECE_CATEGORIES,
  type PieceCategory,
  type RentalPiece,
  type RentalPieceInput,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";

interface PieceInventoryTabProps {
  pieces: RentalPiece[];
  loading: boolean;
  uploading: boolean;
  onUploadImage: (file: File) => Promise<string | null>;
  onCreatePiece: (input: RentalPieceInput) => Promise<RentalPiece | null>;
  onUpdatePiece: (id: string, input: RentalPieceInput) => Promise<RentalPiece | null>;
  onDeletePiece: (id: string) => Promise<boolean>;
}

export function PieceInventoryTab({
  pieces,
  loading,
  uploading,
  onUploadImage,
  onCreatePiece,
  onUpdatePiece,
  onDeletePiece,
}: PieceInventoryTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<PieceCategory>("Bandejas & Doceiras");
  const [image, setImage] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [notes, setNotes] = useState("");
  const [autoWhiteSquare, setAutoWhiteSquare] = useState(true);
  const [processingImg, setProcessingImg] = useState(false);
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");

  const filteredPieces = useMemo(() => {
    const q = searchQuery
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    return pieces.filter((piece) => {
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
  }, [pieces, searchQuery, selectedCategory]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setCategory("Bandejas & Doceiras");
    setImage("");
    setDimensions("");
    setNotes("");
  }

  function startEdit(piece: RentalPiece) {
    setEditingId(piece.id);
    setName(piece.name);
    setCategory(piece.category);
    setImage(piece.image || "");
    setDimensions(piece.dimensions || "");
    setNotes(piece.notes || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleFileUpload(file: File) {
    setProcessingImg(true);
    try {
      const readyFile = autoWhiteSquare
        ? await processPieceImageToWhiteSquare(file, { removeLightBackground: true })
        : file;
      const url = await onUploadImage(readyFile);
      if (url) {
        setImage(url);
        toast.success(
          autoWhiteSquare
            ? "Foto padronizada em quadrado branco e enviada!"
            : "Foto da peça enviada!",
        );
      }
    } finally {
      setProcessingImg(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Informe o nome da peça.");
      return;
    }

    setSaving(true);
    try {
      const payload: RentalPieceInput = {
        name: name.trim(),
        category,
        ...(image.trim() ? { image: image.trim() } : {}),
        ...(dimensions.trim() ? { dimensions: dimensions.trim() } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      };

      const saved = editingId
        ? await onUpdatePiece(editingId, payload)
        : await onCreatePiece(payload);

      if (saved) {
        resetForm();
      }
    } finally {
      setSaving(false);
    }
  }

  const busy = uploading || processingImg || saving;

  return (
    <div className="space-y-8">
      {/* Formulário de Cadastro / Edição de Peça */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <Boxes className="size-5 text-primary" />
              {editingId ? "Editar Peça do Acervo" : "Nova Peça no Acervo"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Cadastre cada peça avulsa uma única vez para reutilizar com 1 clique na montagem dos
              kits.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="inv-piece-name">Nome da peça *</Label>
            <Input
              id="inv-piece-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Doceira Mostarda, Estrutura Painel Romano, Tapete Cor de Areia"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="inv-piece-cat">Categoria da peça</Label>
            <select
              id="inv-piece-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as PieceCategory)}
              className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {PIECE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="inv-piece-dim">Medidas (opcional)</Label>
            <Input
              id="inv-piece-dim"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="Ex.: 30cm diâmetro ou 2,10m x 1,00m"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="inv-piece-notes">Observações / Detalhes no (?) (opcional)</Label>
            <Input
              id="inv-piece-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Cerâmica fosca, cabe no porta-malas"
              className="mt-1"
            />
          </div>

          {/* Foto da peça com opção de quadrado branco / remoção de fundo claro */}
          <div className="sm:col-span-2">
            <Label htmlFor="inv-piece-img">Foto da peça (Upload ou URL)</Label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              {image ? (
                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white p-1">
                  <img src={image} alt={name || "Preview"} className="size-full object-contain" />
                </div>
              ) : (
                <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-dashed border-border bg-muted/50 text-muted-foreground">
                  <Package className="size-6" />
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Input
                    id="inv-piece-img"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://..."
                    className="flex-1"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent">
                    <Upload className="size-4" />
                    {processingImg ? "Processando..." : uploading ? "Enviando..." : "Enviar foto"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={busy}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        await handleFileUpload(file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={autoWhiteSquare}
                    onChange={(e) => setAutoWhiteSquare(e.target.checked)}
                    className="accent-primary"
                  />
                  <Sparkles className="size-3.5 text-primary" />
                  Remover fundo claro e centralizar em quadrado branco (padrão de catálogo)
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" className="rounded-full" disabled={busy}>
              <Plus className="mr-1.5 size-4" />
              {editingId ? "Salvar Alterações" : "Cadastrar no Acervo"}
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm} className="rounded-full">
                Cancelar
              </Button>
            )}
          </div>
        </form>
      </section>

      {/* Grid Visual do Acervo */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Peças no Acervo ({pieces.length})
          </h2>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar peça por nome..."
              className="rounded-full bg-background pl-9 pr-8 text-sm"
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

        {/* Filtro por categoria */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {["Todas", ...PIECE_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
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

        {loading ? (
          <p className="mt-6 text-sm text-muted-foreground">Carregando acervo de peças...</p>
        ) : filteredPieces.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-border p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              {pieces.length === 0
                ? "Nenhuma peça cadastrada no acervo ainda."
                : "Nenhuma peça encontrada com esse filtro."}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {pieces.length === 0
                ? "Cadastre suas peças acima (doceiras, painéis, tapetes, vasos) para montar kits em segundos."
                : "Tente buscar por outro nome ou selecionar outra categoria."}
            </p>
          </div>
        ) : (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {filteredPieces.map((piece) => (
              <li
                key={piece.id}
                className="flex flex-col overflow-hidden rounded-xl border border-border bg-background"
              >
                <div className="flex aspect-square items-center justify-center overflow-hidden border-b border-border/70 bg-white p-3">
                  {piece.image ? (
                    <img
                      src={piece.image}
                      alt={piece.name}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Package className="size-10 text-muted-foreground/40" />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-3">
                  <span className="w-fit rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                    {piece.category}
                  </span>
                  <p className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-foreground">
                    {piece.name}
                  </p>
                  {piece.dimensions && (
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {piece.dimensions}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-end gap-1.5 pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 px-2.5"
                      aria-label={`Editar ${piece.name}`}
                      onClick={() => startEdit(piece)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 px-2.5"
                      aria-label={`Excluir ${piece.name}`}
                      onClick={() => void onDeletePiece(piece.id)}
                    >
                      <Trash2 className="size-3.5 text-destructive" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
