import { ACTIVE_STORE_SLUG, STORE_CONFIG } from "@/config/store.config";
import type { CategoryId, KitItem, Product } from "@/data/catalog";

interface SupabaseProductRow {
  id: string;
  store_slug?: string;
  name?: string;
  category?: string;
  price?: number | string;
  sale_price?: number | string | null;
  is_on_sale?: boolean;
  description?: string;
  image?: string;
  image_url?: string;
  images?: string[];
  sold_out?: boolean;
  in_stock?: boolean;
  active?: boolean;
  featured?: boolean;
  sizes?: string[];
  material?: string;
  sku?: string;
  sku_code?: string | null;
  kit_items?: unknown;
}

export type PieceCategory =
  | "Painéis"
  | "Mesas & Cilindros"
  | "Bandejas & Doceiras"
  | "Vasos & Arranjos"
  | "Tapetes"
  | "Letreiros & MDF"
  | "Outros";

export const PIECE_CATEGORIES: readonly PieceCategory[] = [
  "Painéis",
  "Mesas & Cilindros",
  "Bandejas & Doceiras",
  "Vasos & Arranjos",
  "Tapetes",
  "Letreiros & MDF",
  "Outros",
];

export interface RentalPiece {
  id: string;
  name: string;
  category: PieceCategory;
  image?: string;
  dimensions?: string;
  notes?: string;
}

function normalizePieceCategory(raw: unknown): PieceCategory {
  if (typeof raw !== "string") return "Outros";
  const found = PIECE_CATEGORIES.find(
    (c) =>
      c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") ===
      raw.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
  );
  return found ?? "Outros";
}

interface RawKitItemRow {
  id?: unknown;
  pieceId?: unknown;
  piece_id?: unknown;
  name?: unknown;
  quantity?: unknown;
  image?: unknown;
  image_url?: unknown;
  dimensions?: unknown;
  notes?: unknown;
}

interface RawRentalPieceRow {
  id?: unknown;
  name?: unknown;
  category?: unknown;
  image?: unknown;
  image_url?: unknown;
  dimensions?: unknown;
  notes?: unknown;
}

export function normalizeKitItems(raw: unknown): KitItem[] {
  let list: unknown = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];

  const result: KitItem[] = [];
  list.forEach((entry, index) => {
    if (!entry || typeof entry !== "object") return;
    const item = entry as RawKitItemRow;
    const name = typeof item.name === "string" ? item.name.trim() : "";
    if (!name) return;

    const rawQty = typeof item.quantity === "number" ? item.quantity : Number(item.quantity);
    const quantity = Number.isFinite(rawQty) && rawQty >= 1 ? Math.fround(rawQty) : 1;

    const id =
      typeof item.id === "string" && item.id.trim() ? item.id.trim() : `kit-item-${index + 1}`;
    const pieceId =
      typeof item.pieceId === "string" && item.pieceId.trim()
        ? item.pieceId.trim()
        : typeof item.piece_id === "string" && item.piece_id.trim()
          ? item.piece_id.trim()
          : undefined;
    const image =
      typeof item.image === "string" && item.image.trim()
        ? item.image.trim()
        : typeof item.image_url === "string" && item.image_url.trim()
          ? item.image_url.trim()
          : undefined;
    const dimensions =
      typeof item.dimensions === "string" && item.dimensions.trim()
        ? item.dimensions.trim()
        : undefined;
    const notes =
      typeof item.notes === "string" && item.notes.trim() ? item.notes.trim() : undefined;

    result.push({
      id,
      ...(pieceId ? { pieceId } : {}),
      name,
      quantity,
      ...(image ? { image } : {}),
      ...(dimensions ? { dimensions } : {}),
      ...(notes ? { notes } : {}),
    });
  });

  return result;
}

function normalizeCategory(raw?: string): CategoryId {
  const val = (raw || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (val.includes("painel") || val.includes("cilindro")) return "paineis";
  if (val.includes("infantil")) return "infantil";
  if (val.includes("adulto")) return "adulto";
  if (val.includes("revelacao") || val.includes("cha")) return "cha-revelacao";
  if (val.includes("avuls") || val.includes("mesa") || val.includes("peca")) return "avulsas";
  return "kits";
}

function parseNumericPrice(raw: number | string | null | undefined): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  if (!raw) return 0;
  const cleaned = String(raw)
    .replace(/[^\d,.-]/g, "")
    .replace(/\.(?=\d{3}(?:\D|$))/g, "")
    .replace(",", ".");
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function fetchStoreProductsFromSupabase(): Promise<Product[] | null> {
  const supabaseUrl = (
    import.meta.env["VITE_SUPABASE_URL"] ||
    STORE_CONFIG.supabaseUrl ||
    ""
  ).replace(/\/+$/, "");
  const supabaseKey =
    import.meta.env["VITE_SUPABASE_ANON_KEY"] || STORE_CONFIG.supabaseAnonKey || "";
  const slug = import.meta.env["VITE_STORE_SLUG"] || ACTIVE_STORE_SLUG;

  if (!supabaseUrl || !supabaseKey || !slug) {
    return null;
  }

  try {
    const endpoint = `${supabaseUrl}/rest/v1/products?store_slug=eq.${encodeURIComponent(slug)}&select=*&order=created_at.asc`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });

    if (!response.ok) return null;

    const rows = (await response.json()) as SupabaseProductRow[];
    if (!Array.isArray(rows) || rows.length === 0) return null;

    return rows
      .filter((r) => r.active !== false)
      .map((row, idx): Product => {
        const price = parseNumericPrice(row.price);
        const salePrice =
          row.sale_price !== null && row.sale_price !== undefined
            ? parseNumericPrice(row.sale_price)
            : null;
        const imageUrl =
          row.image_url ||
          row.image ||
          (Array.isArray(row.images) && row.images[0]) ||
          "";

        const skuCode =
          (typeof row.sku_code === "string" && row.sku_code.trim()) ||
          (typeof row.sku === "string" && row.sku.trim()) ||
          undefined;
        const kitItems = normalizeKitItems(row.kit_items);

        return {
          id: String(row.id || `prod-${idx + 1}`),
          name: row.name || `Kit #${idx + 1}`,
          sku: skuCode || `KIT-${String(idx + 1).padStart(3, "0")}`,
          ...(skuCode ? { code: skuCode } : {}),
          category: normalizeCategory(row.category),
          material: row.material || "Pegue e Monte",
          price,
          sale_price: salePrice && salePrice > 0 ? salePrice : null,
          is_on_sale: Boolean(row.is_on_sale && salePrice && salePrice > 0),
          listing_type: "rental",
          rental_price: price,
          rental_period: "por evento",
          image_url: imageUrl,
          description: row.description || "",
          characteristics: row.description
            ? row.description
                .split(/[•\n]+/)
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
          kitItems,
          sizes: Array.isArray(row.sizes) ? row.sizes : [],
          active: true,
          featured: row.featured ?? idx < 3,
          in_stock: row.sold_out ? false : (row.in_stock ?? true),
        };
      });
  } catch {
    return null;
  }
}

export async function fetchHeroBannerFromSupabase(): Promise<string | null> {
  const supabaseUrl = (
    import.meta.env["VITE_SUPABASE_URL"] ||
    STORE_CONFIG.supabaseUrl ||
    ""
  ).replace(/\/+$/, "");
  const supabaseKey =
    import.meta.env["VITE_SUPABASE_ANON_KEY"] || STORE_CONFIG.supabaseAnonKey || "";
  const slug = import.meta.env["VITE_STORE_SLUG"] || ACTIVE_STORE_SLUG;

  if (!supabaseUrl || !supabaseKey || !slug) {
    return null;
  }

  try {
    const endpoint = `${supabaseUrl}/rest/v1/hero_banners?store_slug=eq.${encodeURIComponent(slug)}&select=*&order=created_at.asc`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });

    if (!response.ok) return null;

    const rows = (await response.json()) as Array<{
      image_url?: string;
      image?: string;
      url?: string;
      active?: boolean;
    }>;

    if (!Array.isArray(rows) || rows.length === 0) return null;

    const heroRows = rows.filter((b) => {
      const src = b.image_url || b.image || b.url || "";
      return !src.includes("#about_image");
    });
    const activeBanner = heroRows.find((b) => b.active !== false) ?? heroRows[0];
    return activeBanner?.image_url || activeBanner?.image || activeBanner?.url || null;
  } catch {
    return null;
  }
}

export async function fetchAboutImageFromSupabase(): Promise<string | null> {
  const supabaseUrl = (
    import.meta.env["VITE_SUPABASE_URL"] ||
    STORE_CONFIG.supabaseUrl ||
    ""
  ).replace(/\/+$/, "");
  const supabaseKey =
    import.meta.env["VITE_SUPABASE_ANON_KEY"] || STORE_CONFIG.supabaseAnonKey || "";
  const slug = import.meta.env["VITE_STORE_SLUG"] || ACTIVE_STORE_SLUG;

  if (!supabaseUrl || !supabaseKey || !slug) {
    return null;
  }

  try {
    const endpoint = `${supabaseUrl}/rest/v1/hero_banners?store_slug=eq.${encodeURIComponent(slug)}&select=*&order=created_at.asc`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });

    if (!response.ok) return null;

    const rows = (await response.json()) as Array<{
      image_url?: string;
      image?: string;
      url?: string;
    }>;

    if (!Array.isArray(rows) || rows.length === 0) return null;
    const aboutRow = rows.find((b) => {
      const src = b.image_url || b.image || b.url || "";
      return src.includes("#about_image");
    });
    return aboutRow?.image_url || aboutRow?.image || aboutRow?.url || null;
  } catch {
    return null;
  }
}

function mapRentalPieceRow(row: RawRentalPieceRow, fallbackIndex = 0): RentalPiece | null {
  const name = typeof row.name === "string" ? row.name.trim() : "";
  if (!name) return null;
  const image =
    (typeof row.image_url === "string" && row.image_url.trim()) ||
    (typeof row.image === "string" && row.image.trim()) ||
    undefined;
  const dimensions =
    typeof row.dimensions === "string" && row.dimensions.trim()
      ? row.dimensions.trim()
      : undefined;
  const notes =
    typeof row.notes === "string" && row.notes.trim() ? row.notes.trim() : undefined;

  return {
    id: String(row.id || `piece-${fallbackIndex + 1}`),
    name,
    category: normalizePieceCategory(row.category),
    ...(image ? { image } : {}),
    ...(dimensions ? { dimensions } : {}),
    ...(notes ? { notes } : {}),
  };
}

function getSupabaseEnv() {
  return {
    url: (import.meta.env["VITE_SUPABASE_URL"] || STORE_CONFIG.supabaseUrl || "").replace(
      /\/+$/,
      "",
    ),
    anonKey: import.meta.env["VITE_SUPABASE_ANON_KEY"] || STORE_CONFIG.supabaseAnonKey || "",
    slug: import.meta.env["VITE_STORE_SLUG"] || ACTIVE_STORE_SLUG,
  };
}

export async function fetchRentalPiecesFromSupabase(accessToken?: string): Promise<RentalPiece[]> {
  const { url: supabaseUrl, anonKey: supabaseKey, slug } = getSupabaseEnv();

  if (!supabaseUrl || !supabaseKey || !slug) {
    return [];
  }

  try {
    const endpoint = `${supabaseUrl}/rest/v1/rental_pieces?store_slug=eq.${encodeURIComponent(slug)}&select=*&order=name.asc`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${accessToken || supabaseKey}`,
      },
    });

    if (!response.ok) return [];

    const rows = (await response.json()) as RawRentalPieceRow[];
    if (!Array.isArray(rows)) return [];

    const pieces: RentalPiece[] = [];
    rows.forEach((row, idx) => {
      const mapped = mapRentalPieceRow(row, idx);
      if (mapped) pieces.push(mapped);
    });
    return pieces;
  } catch {
    return [];
  }
}

export interface RentalPieceInput {
  name: string;
  category: PieceCategory;
  image?: string;
  dimensions?: string;
  notes?: string;
}

export async function createRentalPieceInSupabase(
  input: RentalPieceInput,
  accessToken: string,
): Promise<{ data: RentalPiece | null; error?: string }> {
  const { url: supabaseUrl, anonKey: supabaseKey, slug } = getSupabaseEnv();
  if (!supabaseUrl || !supabaseKey || !slug) {
    return { data: null, error: "Supabase não configurado." };
  }

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rental_pieces`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        store_slug: slug,
        name: input.name.trim(),
        category: input.category,
        image_url: input.image?.trim() || null,
        dimensions: input.dimensions?.trim() || null,
        notes: input.notes?.trim() || null,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return { data: null, error: errText || `Erro HTTP ${res.status}` };
    }

    const rows = (await res.json()) as RawRentalPieceRow[];
    const mapped = Array.isArray(rows) && rows[0] ? mapRentalPieceRow(rows[0]) : null;
    return { data: mapped };
  } catch {
    return { data: null, error: "Erro de conexão ao salvar peça." };
  }
}

export async function updateRentalPieceInSupabase(
  id: string,
  input: RentalPieceInput,
  accessToken: string,
): Promise<{ data: RentalPiece | null; error?: string }> {
  const { url: supabaseUrl, anonKey: supabaseKey } = getSupabaseEnv();
  if (!supabaseUrl || !supabaseKey) {
    return { data: null, error: "Supabase não configurado." };
  }

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rental_pieces?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        name: input.name.trim(),
        category: input.category,
        image_url: input.image?.trim() || null,
        dimensions: input.dimensions?.trim() || null,
        notes: input.notes?.trim() || null,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return { data: null, error: errText || `Erro HTTP ${res.status}` };
    }

    const rows = (await res.json()) as RawRentalPieceRow[];
    const mapped = Array.isArray(rows) && rows[0] ? mapRentalPieceRow(rows[0]) : null;
    return { data: mapped };
  } catch {
    return { data: null, error: "Erro de conexão ao atualizar peça." };
  }
}

export async function deleteRentalPieceInSupabase(
  id: string,
  accessToken: string,
): Promise<{ ok: boolean; error?: string }> {
  const { url: supabaseUrl, anonKey: supabaseKey } = getSupabaseEnv();
  if (!supabaseUrl || !supabaseKey) {
    return { ok: false, error: "Supabase não configurado." };
  }

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rental_pieces?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return { ok: false, error: errText || `Erro HTTP ${res.status}` };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Erro de conexão ao excluir peça." };
  }
}