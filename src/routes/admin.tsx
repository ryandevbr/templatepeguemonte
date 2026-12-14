import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  LogOut,
  Plus,
  Trash2,
  Pencil,
  Upload,
  Image as ImageIcon,
  Package,
  ArrowLeft,
  Boxes,
  Settings,
} from "lucide-react";

import { KitItemsManager } from "@/components/admin/KitItemsManager";
import { PieceInventoryTab } from "@/components/admin/PieceInventoryTab";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ACTIVE_STORE_SLUG, STORE_CONFIG } from "@/config/store.config";
import type { CategoryId, KitItem } from "@/data/catalog";
import {
  createRentalPieceInSupabase,
  deleteRentalPieceInSupabase,
  fetchRentalPiecesFromSupabase,
  normalizeKitItems,
  updateRentalPieceInSupabase,
  type RentalPiece,
  type RentalPieceInput,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

interface AdminProduct {
  id: string;
  store_slug: string;
  name: string;
  sku_code?: string | null;
  sku?: string | null;
  category: string;
  price: number;
  sale_price: number | null;
  is_on_sale: boolean;
  description: string;
  image_url: string;
  sizes: string[];
  kit_items?: unknown;
  sold_out: boolean;
  featured: boolean;
}

interface AdminBanner {
  id: string;
  store_slug: string;
  title?: string;
  image_url: string;
  active: boolean;
}

const SUPABASE_URL = (
  import.meta.env["VITE_SUPABASE_URL"] ||
  STORE_CONFIG.supabaseUrl ||
  ""
).replace(/\/+$/, "");

const SUPABASE_ANON_KEY =
  import.meta.env["VITE_SUPABASE_ANON_KEY"] || STORE_CONFIG.supabaseAnonKey || "";

const STORE_SLUG = import.meta.env["VITE_STORE_SLUG"] || ACTIVE_STORE_SLUG;
const STORAGE_BUCKET = "store-assets";

const CATEGORY_OPTIONS: { value: CategoryId; label: string }[] = [
  { value: "kits", label: "Kits Pegue e Monte" },
  { value: "paineis", label: "Painéis & Cilindros" },
  { value: "infantil", label: "Infantil" },
  { value: "adulto", label: "Adulto & Minimalista" },
  { value: "cha-revelacao", label: "Chá Revelação" },
  { value: "avulsas", label: "Peças Avulsas" },
];

type AdminTab = "kits" | "pieces" | "settings";

function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("kits");
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [rentalPieces, setRentalPieces] = useState<RentalPiece[]>([]);
  const [banner, setBanner] = useState<AdminBanner | null>(null);
  const [aboutBanner, setAboutBanner] = useState<AdminBanner | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Formulário de produto
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [skuCode, setSkuCode] = useState("");
  const [category, setCategory] = useState<CategoryId>("kits");
  const [price, setPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [isOnSale, setIsOnSale] = useState(false);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sizesText, setSizesText] = useState("");
  const [kitItems, setKitItems] = useState<KitItem[]>([]);
  const [soldOut, setSoldOut] = useState(false);
  const [featured, setFeatured] = useState(false);

  const inventoryCatalog = useMemo<RentalPiece[]>(() => {
    const map = new Map<string, RentalPiece>();

    for (const piece of rentalPieces) {
      const key = piece.name.trim().toLowerCase();
      if (!key) continue;
      map.set(key, piece);
    }

    for (const product of products) {
      const items = normalizeKitItems(product.kit_items);
      for (const item of items) {
        const key = item.name.trim().toLowerCase();
        if (!key) continue;
        const existing = map.get(key);
        if (!existing) {
          map.set(key, {
            id: item.pieceId || item.id,
            name: item.name,
            category: "Outros",
            ...(item.image ? { image: item.image } : {}),
            ...(item.dimensions ? { dimensions: item.dimensions } : {}),
            ...(item.notes ? { notes: item.notes } : {}),
          });
        } else {
          const mergedImage = existing.image || item.image;
          const mergedDimensions = existing.dimensions || item.dimensions;
          const mergedNotes = existing.notes || item.notes;
          map.set(key, {
            id: existing.id,
            name: existing.name,
            category: existing.category,
            ...(mergedImage ? { image: mergedImage } : {}),
            ...(mergedDimensions ? { dimensions: mergedDimensions } : {}),
            ...(mergedNotes ? { notes: mergedNotes } : {}),
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [products, rentalPieces]);

  useEffect(() => {
    const saved = window.localStorage.getItem(`vitrine_admin_token_${STORE_SLUG}`);
    if (saved) setToken(saved);
  }, []);

  useEffect(() => {
    if (token) {
      void loadStoreData(token);
    }
  }, [token]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      toast.error("Supabase não configurado neste projeto.");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.access_token) {
        toast.error(data.error_description || data.msg || "E-mail ou senha inválidos.");
        return;
      }
      window.localStorage.setItem(`vitrine_admin_token_${STORE_SLUG}`, data.access_token);
      setToken(data.access_token);
      toast.success("Login realizado com sucesso!");
    } catch {
      toast.error("Erro de conexão ao autenticar.");
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(`vitrine_admin_token_${STORE_SLUG}`);
    setToken(null);
  }

  async function loadStoreData(accessToken: string) {
    setLoadingData(true);
    try {
      const headers = {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      };

      const [prodRes, bannerRes, pieces] = await Promise.all([
        fetch(
          `${SUPABASE_URL}/rest/v1/products?store_slug=eq.${encodeURIComponent(STORE_SLUG)}&select=*&order=created_at.asc`,
          { headers },
        ),
        fetch(
          `${SUPABASE_URL}/rest/v1/hero_banners?store_slug=eq.${encodeURIComponent(STORE_SLUG)}&select=*`,
          { headers },
        ),
        fetchRentalPiecesFromSupabase(accessToken),
      ]);

      setRentalPieces(pieces);

      if (prodRes.status === 401) {
        handleLogout();
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }

      if (prodRes.ok) {
        const rows = await prodRes.json();
        setProducts(Array.isArray(rows) ? rows : []);
      }

      if (bannerRes.ok) {
        const bRows: AdminBanner[] = await bannerRes.json();
        const list = Array.isArray(bRows) ? bRows : [];
        setBanner(list.find((b) => !(b.image_url || "").includes("#about_image")) ?? null);
        setAboutBanner(list.find((b) => (b.image_url || "").includes("#about_image")) ?? null);
      }
    } finally {
      setLoadingData(false);
    }
  }

  async function uploadImageToStorage(file: File, folder: string): Promise<string | null> {
    if (!token) return null;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${STORE_SLUG}/${folder}/${Date.now()}.${ext}`;
      const uploadRes = await fetch(
        `${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${filePath}`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${token}`,
            "Content-Type": file.type || "image/jpeg",
            "x-upsert": "true",
          },
          body: file,
        },
      );

      if (!uploadRes.ok) {
        toast.error("Falha ao enviar imagem. Você pode colar uma URL direta.");
        return null;
      }

      return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${filePath}`;
    } catch {
      toast.error("Erro no upload da imagem.");
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleBannerUpload(file: File) {
    if (!token) return;
    const uploadedUrl = await uploadImageToStorage(file, "banners");
    if (!uploadedUrl) return;

    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    };

    const res = banner
      ? await fetch(`${SUPABASE_URL}/rest/v1/hero_banners?id=eq.${banner.id}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify({ image_url: uploadedUrl, active: true }),
        })
      : await fetch(`${SUPABASE_URL}/rest/v1/hero_banners`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            store_slug: STORE_SLUG,
            image_url: uploadedUrl,
            active: true,
          }),
        });

    if (res.ok) {
      toast.success("Banner atualizado!");
      await loadStoreData(token);
    } else {
      toast.error("Não foi possível salvar o banner no banco.");
    }
  }

  const defaultAboutUrl =
    SUPABASE_URL && STORE_SLUG
      ? `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${encodeURIComponent(STORE_SLUG)}/about/cover.jpg`
      : "";
  const [aboutPreviewUrl, setAboutPreviewUrl] = useState<string>(defaultAboutUrl);
  const [aboutPreviewError, setAboutPreviewError] = useState(false);

  async function handleAboutImageUpload(file: File) {
    if (!token) return;
    setUploading(true);
    try {
      const filePath = `${STORE_SLUG}/about/cover.jpg`;
      const uploadRes = await fetch(
        `${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${filePath}`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${token}`,
            "Content-Type": file.type || "image/jpeg",
            "x-upsert": "true",
          },
          body: file,
        },
      );

      if (!uploadRes.ok) {
        toast.error("Erro ao enviar foto para o Storage.");
        return;
      }

      const freshUrl = `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${filePath}?v=${Date.now()}`;
      setAboutPreviewError(false);
      setAboutPreviewUrl(freshUrl);
      toast.success("Foto da seção Sobre atualizada!");
    } catch {
      toast.error("Erro de conexão ao enviar a foto.");
    } finally {
      setUploading(false);
    }
  }

  function startEdit(item: AdminProduct) {
    setEditingId(item.id);
    setName(item.name || "");
    setSkuCode(item.sku_code || item.sku || "");
    setCategory((item.category as CategoryId) || "kits");
    setPrice(String(item.price ?? ""));
    setSalePrice(item.sale_price ? String(item.sale_price) : "");
    setIsOnSale(Boolean(item.is_on_sale));
    setDescription(item.description || "");
    setImageUrl(item.image_url || "");
    setSizesText(Array.isArray(item.sizes) ? item.sizes.join(", ") : "");
    setKitItems(normalizeKitItems(item.kit_items));
    setSoldOut(Boolean(item.sold_out));
    setFeatured(Boolean(item.featured));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setSkuCode("");
    setCategory("kits");
    setPrice("");
    setSalePrice("");
    setIsOnSale(false);
    setDescription("");
    setImageUrl("");
    setSizesText("");
    setKitItems([]);
    setSoldOut(false);
    setFeatured(false);
  }

  async function handleCreatePiece(input: RentalPieceInput): Promise<RentalPiece | null> {
    if (!token) return null;
    const { data, error } = await createRentalPieceInSupabase(input, token);
    if (error || !data) {
      toast.error(
        "Não foi possível salvar na tabela rental_pieces. Verifique se a tabela foi criada no Supabase.",
      );
      return null;
    }
    setRentalPieces((prev) =>
      [...prev, data].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    );
    toast.success(`Peça "${data.name}" cadastrada no acervo!`);
    return data;
  }

  async function handleUpdatePiece(
    id: string,
    input: RentalPieceInput,
  ): Promise<RentalPiece | null> {
    if (!token) return null;
    const { data, error } = await updateRentalPieceInSupabase(id, input, token);
    if (error || !data) {
      toast.error("Erro ao atualizar peça no acervo.");
      return null;
    }
    setRentalPieces((prev) =>
      prev
        .map((piece) => (piece.id === id ? data : piece))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    );
    toast.success("Peça atualizada!");
    return data;
  }

  async function handleDeletePiece(id: string): Promise<boolean> {
    if (!token || !window.confirm("Excluir esta peça do acervo permanentemente?")) return false;
    const { ok } = await deleteRentalPieceInSupabase(id, token);
    if (!ok) {
      toast.error("Erro ao excluir peça.");
      return false;
    }
    setRentalPieces((prev) => prev.filter((piece) => piece.id !== id));
    toast.success("Peça removida do acervo.");
    return true;
  }

  async function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    if (!name.trim() || !price) {
      toast.error("Preencha o nome e o valor da locação.");
      return;
    }

    const numericPrice = Number.parseFloat(price.replace(",", ".")) || 0;
    const numericSale = salePrice ? Number.parseFloat(salePrice.replace(",", ".")) || null : null;
    const parsedSizes = sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const sanitizedKitItems = kitItems
      .map((item) => {
        const trimmedName = item.name.trim();
        const trimmedImage = item.image?.trim() || "";
        const trimmedDim = item.dimensions?.trim();
        const trimmedNotes = item.notes?.trim();
        return {
          id: item.id,
          pieceId: item.pieceId || item.id,
          name: trimmedName,
          quantity: Math.max(1, Math.fround(item.quantity || 1)),
          image: trimmedImage,
          ...(trimmedDim ? { dimensions: trimmedDim } : {}),
          ...(trimmedNotes ? { notes: trimmedNotes } : {}),
        };
      })
      .filter((item) => item.name.length > 0);

    const payload = {
      store_slug: STORE_SLUG,
      name: name.trim(),
      sku_code: skuCode.trim() || null,
      category,
      price: numericPrice,
      sale_price: isOnSale ? numericSale : null,
      is_on_sale: isOnSale && Boolean(numericSale),
      description: description.trim(),
      image_url: imageUrl.trim(),
      sizes: parsedSizes,
      kit_items: sanitizedKitItems,
      sold_out: soldOut,
      featured,
    };

    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const res = editingId
      ? await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${editingId}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify(payload),
        })
      : await fetch(`${SUPABASE_URL}/rest/v1/products`, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      toast.success(editingId ? "Kit atualizado!" : "Kit cadastrado!");
      resetForm();
      await loadStoreData(token);
    } else {
      toast.error("Erro ao salvar kit no banco.");
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!token || !window.confirm("Excluir este kit permanentemente?")) return;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${id}`, {
      method: "DELETE",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.ok) {
      toast.success("Kit removido.");
      await loadStoreData(token);
    } else {
      toast.error("Erro ao excluir kit.");
    }
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Painel da Loja
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-foreground">
            {STORE_CONFIG.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Entre com o e-mail e senha cadastrados no Vitrine Studio.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="admin-email">E-mail</Label>
              <Input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="admin-pass">Senha</Label>
              <Input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5"
              />
            </div>
            <Button type="submit" className="w-full rounded-full" disabled={authLoading}>
              {authLoading ? "Entrando..." : "Acessar Painel"}
            </Button>
          </form>

          <div className="mt-5 text-center">
            <a href="/" className="text-xs text-muted-foreground hover:text-primary">
              ← Voltar para a vitrine
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Ver site
            </a>
            <span className="text-border">|</span>
            <h1 className="font-display text-lg font-semibold text-foreground">
              Admin — {STORE_CONFIG.name}
            </h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="rounded-full">
            <LogOut className="mr-1.5 size-4" />
            Sair
          </Button>
        </div>

        {/* Navegação por abas */}
        <nav
          aria-label="Seções do painel administrativo"
          className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4"
        >
          {(
            [
              { id: "kits", label: "Kits & Decorações", icon: Package, count: products.length },
              {
                id: "pieces",
                label: "Acervo de Peças",
                icon: Boxes,
                count: rentalPieces.length,
              },
              { id: "settings", label: "Configurações / Banners", icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors",
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {tab.label}
                {"count" in tab && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      active
                        ? "bg-primary/15 text-primary"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto mt-8 max-w-5xl space-y-8 px-4">
        {activeTab === "settings" && (
          <>
            {/* Banner Principal */}
            <section className="rounded-2xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                    <ImageIcon className="size-5 text-primary" />
                    Banner Principal (Hero)
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Recomendado: imagem horizontal (1600x1024px) com foco à direita.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
                  <Upload className="size-4" />
                  {uploading ? "Enviando..." : "Trocar Banner"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleBannerUpload(file);
                    }}
                  />
                </label>
              </div>

              {banner?.image_url && (
                <div className="mt-4 overflow-hidden rounded-xl border border-border">
                  <img
                    src={banner.image_url}
                    alt="Banner atual"
                    className="h-44 w-full object-cover object-[78%_center]"
                  />
                </div>
              )}
            </section>

            {/* Foto da Seção Sobre */}
            <section className="rounded-2xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                    <ImageIcon className="size-5 text-primary" />
                    Foto da Seção &ldquo;Sobre&rdquo;
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Imagem vertical exibida ao lado de &ldquo;Nossa história&rdquo; (proporção 4:5,
                    ex.: 832x1040px).
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
                  <Upload className="size-4" />
                  {uploading ? "Enviando..." : "Trocar Foto"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleAboutImageUpload(file);
                    }}
                  />
                </label>
              </div>

              {aboutPreviewUrl && !aboutPreviewError && (
                <div className="mt-4 overflow-hidden rounded-xl border border-border">
                  <img
                    src={aboutPreviewUrl}
                    alt="Foto atual da seção Sobre"
                    onError={() => setAboutPreviewError(true)}
                    className="h-56 w-44 object-cover"
                  />
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === "pieces" && (
          <PieceInventoryTab
            pieces={rentalPieces}
            loading={loadingData}
            uploading={uploading}
            onUploadImage={(file) => uploadImageToStorage(file, "pieces")}
            onCreatePiece={handleCreatePiece}
            onUpdatePiece={handleUpdatePiece}
            onDeletePiece={handleDeletePiece}
          />
        )}

        {activeTab === "kits" && (
          <>
            {/* Cadastro / Edição de Kits */}
            <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Package className="size-5 text-primary" />
            {editingId ? "Editar Kit / Peça" : "Novo Kit / Peça"}
          </h2>

          <form onSubmit={handleSaveProduct} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="kit-name">Nome do Kit ou Peça *</Label>
              <Input
                id="kit-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Kit Safari Baby Completo"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="kit-code">Código do Kit (SKU — opcional)</Label>
              <Input
                id="kit-code"
                value={skuCode}
                onChange={(e) => setSkuCode(e.target.value)}
                placeholder="Ex.: K-9823"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="kit-cat">Categoria</Label>
              <select
                id="kit-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="kit-price">Valor da Locação (R$) *</Label>
              <Input
                id="kit-price"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="189,90"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="kit-sizes">Variações (separadas por vírgula)</Label>
              <Input
                id="kit-sizes"
                value={sizesText}
                onChange={(e) => setSizesText(e.target.value)}
                placeholder="Kit P (Mesa + Painel), Kit Completo"
                className="mt-1"
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="kit-desc">Descrição resumida do Kit</Label>
              <Textarea
                id="kit-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="1 Painel redondo 1,5m + Trio de cilindros + Boleiras..."
                className="mt-1"
              />
            </div>

            <KitItemsManager
              items={kitItems}
              onChange={setKitItems}
              inventoryPieces={inventoryCatalog}
              onQuickCreatePiece={handleCreatePiece}
              onUploadImage={(file) => uploadImageToStorage(file, "pieces")}
              uploading={uploading}
            />

            <div className="sm:col-span-2">
              <Label htmlFor="kit-img">Foto do Kit (Upload ou URL)</Label>
              <div className="mt-1 flex flex-wrap gap-2">
                <Input
                  id="kit-img"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent">
                  <Upload className="size-4" />
                  Enviar foto
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImageToStorage(file, "products");
                      if (url) setImageUrl(url);
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isOnSale}
                  onChange={(e) => setIsOnSale(e.target.checked)}
                />
                Em promoção
              </label>

              {isOnSale && (
                <div className="w-40">
                  <Input
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    placeholder="Preço promo (R$)"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                Destaque
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={soldOut}
                  onChange={(e) => setSoldOut(e.target.checked)}
                />
                Indisponível / Esgotado
              </label>
            </div>

            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-full" disabled={uploading}>
                <Plus className="mr-1.5 size-4" />
                {editingId ? "Salvar Alterações" : "Cadastrar Kit"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm} className="rounded-full">
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        </section>

        {/* Lista de Kits */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold text-foreground">
            Kits Cadastrados ({products.length})
          </h2>

          {loadingData ? (
            <p className="mt-4 text-sm text-muted-foreground">Carregando catálogo...</p>
          ) : products.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Nenhum kit cadastrado no banco ainda. O site está exibindo o catálogo de demonstração.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {products.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex items-center gap-3">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="size-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex size-12 items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
                        Sem foto
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-foreground">
                        {item.name}
                        {(item.sku_code || item.sku) && (
                          <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-[11px] font-normal text-muted-foreground">
                            {item.sku_code || item.sku}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        R$ {Number(item.price).toFixed(2).replace(".", ",")} • {item.category}
                        {(() => {
                          const count = normalizeKitItems(item.kit_items).length;
                          return count > 0 ? ` • ${count} ${count === 1 ? "peça" : "peças"}` : "";
                        })()}
                        {item.sold_out ? " • Indisponível" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(item)}
                      aria-label="Editar"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleDeleteProduct(item.id)}
                      aria-label="Excluir"
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
          </>
        )}
      </main>
    </div>
  );
}