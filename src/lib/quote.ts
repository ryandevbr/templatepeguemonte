import { STORE_CONFIG } from "@/config/store.config";
import type { Product } from "@/data/catalog";
import { resolveKitItems } from "@/lib/kit-items";
export type Modality = "pickup" | "delivery";

export const availabilityModalityLabels: Record<Modality, string> = {
  pickup: "Retirar na loja (Pegue e Monte)",
  delivery: "Entrega e montagem (consultar frete)",
};

export const quoteModalityLabels: Record<Modality, string> = {
  pickup: "Retirada Pegue e Monte",
  delivery: "Entrega no endereço",
};

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
    .format(value)
    .replace(/\u00a0/g, " ");
}

/** "2026-12-20" -> "20/12/2026" */
export function formatDateBR(iso: string): string {
  const [year, month, day] = iso.split("-");
  if (!year || !month || !day) return iso;
  return `${day}/${month}/${year}`;
}

/** Data local de hoje em AAAA-MM-DD, para o atributo min de <input type="date">. */
export function todayISO(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Valor cobrado por evento: preço promocional quando em promoção. */
export function getUnitPrice(product: Product): number {
  const base = product.listing_type === "sale" ? product.price : product.rental_price;
  if (product.is_on_sale && product.sale_price !== null) return product.sale_price;
  return base;
}

export function getListPrice(product: Product): number {
  return product.listing_type === "sale" ? product.price : product.rental_price;
}

export interface QuoteLine {
  product: Product;
  size: string | null;
  qty: number;
}

export function estimateTotal(lines: QuoteLine[]): number {
  const cents = lines.reduce(
    (sum, line) => sum + Math.fround(getUnitPrice(line.product) * 100) * line.qty,
    0,
  );
  return cents / 100;
}

export function whatsappUrl(number?: string, message = ""): string {
  const fallback =
    (STORE_CONFIG as { whatsapp?: string; whatsappNumber?: string }).whatsapp ||
    (STORE_CONFIG as { whatsappNumber?: string }).whatsappNumber ||
    "";
  const digits = String(number || fallback).replace(/\D/g, "");
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function buildAvailabilityMessage(input: {
  storeName: string;
  product: Product;
  size: string | null;
  eventDate: string;
  returnDate: string;
  modality: Modality;
}): string {
  const { product } = input;
  const codeSuffix = product.code ? ` (${product.code})` : "";
  const lines = [
    `Olá, *${input.storeName}*! Gostaria de verificar a disponibilidade:`,
    "",
    `🎈 *Kit:* ${product.name}${codeSuffix}`,
  ];
  if (input.size) lines.push(`📦 *Variação:* ${input.size}`);
  lines.push(`📅 *Data do evento:* ${formatDateBR(input.eventDate)}`);
  if (input.returnDate) lines.push(`↩️ *Devolução:* ${formatDateBR(input.returnDate)}`);
  lines.push(
    `${input.modality === "pickup" ? "🚗" : "🚚"} *Modalidade:* ${availabilityModalityLabels[input.modality]}`,
    `💰 *Valor:* ${formatBRL(getUnitPrice(product))} ${product.rental_period}`,
  );
  const kitItems = resolveKitItems(product);
  if (kitItems.length > 0) {
    lines.push("", "*Itens do kit:*");
    for (const item of kitItems) {
      lines.push(`• ${item.quantity}x ${item.name}`);
    }
  }
  lines.push("", "Essa data está disponível?");
  return lines.join("\n");
}

export function buildQuoteMessage(input: {
  storeName: string;
  lines: QuoteLine[];
  customerName: string;
  eventDate: string;
  theme: string;
  modality: Modality;
  neighborhood: string;
}): string {
  const out = [`Olá, *${input.storeName}*! Segue minha lista de orçamento:`, ""];
  if (input.customerName.trim()) out.push(`👤 *Nome:* ${input.customerName.trim()}`);
  out.push(`📅 *Data do evento:* ${formatDateBR(input.eventDate)}`);
  if (input.theme.trim()) out.push(`🎉 *Tema / Idade:* ${input.theme.trim()}`);
  out.push(
    `${input.modality === "pickup" ? "🚗" : "🚚"} *Modalidade:* ${quoteModalityLabels[input.modality]}`,
  );
  if (input.modality === "delivery" && input.neighborhood.trim()) {
    out.push(`📍 *Bairro/Cidade:* ${input.neighborhood.trim()}`);
  }
  out.push("", "*Itens:*");
  for (const line of input.lines) {
    const variation = line.size ? ` (${line.size})` : "";
    const subtotal = (Math.fround(getUnitPrice(line.product) * 100) * line.qty) / 100;
    out.push(`• ${line.qty}x ${line.product.name}${variation} — ${formatBRL(subtotal)}`);
  }
  out.push(
    "",
    `💰 *Valor estimado da locação:* ${formatBRL(estimateTotal(input.lines))}`,
    "",
    "Podem confirmar a disponibilidade?",
  );
  return out.join("\n");
}

/** Escolhe texto escuro ou claro conforme o contraste com a cor de fundo (hex). */
export function readableForeground(hex: string, dark = "#2B1D14", light = "#FFFFFF"): string {
  const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const bg = luminance(hex);
  return contrast(bg, luminance(dark)) >= contrast(bg, luminance(light)) ? dark : light;
}

function luminance(hex?: string): number {
  const clean = String(hex || "#C87D55").replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return 0.5;
  const channels = [(num >> 16) & 255, (num >> 8) & 255, num & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}
