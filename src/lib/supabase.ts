import { ACTIVE_STORE_SLUG, STORE_CONFIG } from "@/config/store.config";
import type { CategoryId, Product } from "@/data/catalog";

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

        return {
          id: String(row.id || `prod-${idx + 1}`),
          name: row.name || `Kit #${idx + 1}`,
          sku: row.sku || `KIT-${String(idx + 1).padStart(3, "0")}`,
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