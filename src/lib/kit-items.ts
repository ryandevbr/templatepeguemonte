import type { KitItem, Product } from "@/data/catalog";
import { normalizeKitItems } from "@/lib/supabase";

const SINGULAR_EXCEPTIONS = new Set([
  "lilas",
  "lilás",
  "pampas",
  "lapis",
  "lápis",
  "pires",
  "strass",
  "gas",
  "gás",
  "tenis",
  "tênis",
  "onibus",
  "ônibus",
  "tres",
  "três",
  "dois",
  "duas",
  "pais",
  "país",
]);

function singularizeFirstWord(text: string): string {
  const parts = text.trim().split(/\s+/);
  const first = parts[0];
  if (!first || first.length <= 3) return text.trim();

  const lower = first.toLowerCase();
  if (SINGULAR_EXCEPTIONS.has(lower)) return text.trim();

  let singular = first;
  if (lower.endsWith("ões")) {
    singular = first.slice(0, -3) + "ão";
  } else if (lower.endsWith("ais") && lower.length > 4) {
    singular = first.slice(0, -3) + "al";
  } else if (lower.endsWith("eis") && lower.length > 4) {
    singular = first.slice(0, -3) + "el";
  } else if (lower.endsWith("res") || lower.endsWith("zes")) {
    singular = first.slice(0, -2);
  } else if (lower.endsWith("s") && !lower.endsWith("ss")) {
    singular = first.slice(0, -1);
  }

  parts[0] = singular;
  return parts.join(" ");
}

function capitalizeFirst(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function cleanSegment(raw: string): string {
  return raw
    .replace(/^[\s•▪–—\-*]+/, "")
    .replace(/[\s.;:]+$/, "")
    .replace(
      /^(?:kit\s+(?:completo\s+)?(?:composto\s+por|com|inclui|cont[eé]m|acompanha)|decora[çc][ãa]o\s+[^:]*?(?:composta\s+por|com|inclui)|composto\s+por|inclui|cont[eé]m|acompanha|itens\s+inclusos)\s*:?\s*/i,
      "",
    )
    .trim();
}

function parseSingleSegment(segment: string, index: number): KitItem | null {
  const cleaned = cleanSegment(segment);
  if (cleaned.length < 2 || /^etc\.?$/i.test(cleaned)) return null;

  const qtyMatch = cleaned.match(/^(\d+)\s*(?:x|unid(?:ades?)?\.?|p[çc]s?\.?)?\s+(.+)$/i);
  if (qtyMatch && qtyMatch[1] && qtyMatch[2]) {
    const qty = Number.parseInt(qtyMatch[1], 10);
    const safeQty = Number.isFinite(qty) && qty >= 1 ? qty : 1;
    const rawName = qtyMatch[2].trim();
    const formattedName = safeQty > 1 ? singularizeFirstWord(rawName) : rawName;
    if (formattedName.length < 2) return null;
    return {
      id: `parsed-item-${index + 1}`,
      name: capitalizeFirst(formattedName),
      quantity: safeQty,
    };
  }

  return {
    id: `parsed-item-${index + 1}`,
    name: capitalizeFirst(cleaned),
    quantity: 1,
  };
}

/**
 * Quebra um texto livre de descrição em itens individuais de kit,
 * preservando vírgulas decimais (ex.: "1,5m") e expressões comuns.
 */
export function parseDescriptionToKitItems(description: string): KitItem[] {
  const trimmed = (description || "").trim();
  if (!trimmed) return [];

  // Remove prefixo introdutório do início da descrição
  const withoutIntro = cleanSegment(trimmed);
  if (!withoutIntro) return [];

  // 1. Quebra por quebras de linha, bullets, ponto e vírgula, " + " e vírgulas fora de números
  const primaryParts = withoutIntro
    .split(/\r?\n|[•▪;]+|\s+\+\s+|,(?!\d)/)
    .map((p) => p.trim())
    .filter(Boolean);

  // 2. Quebra conectivo " e " (preservando pares comuns como "pegue e monte", "p, m e g", "rosa e azul")
  const protectedConnector =
    /\b(?:pegue\s+e\s+monte|p\s*,?\s*m\s+e\s+g|m\s+e\s+g|p\s+e\s+g|preto\s+e\s+branco|rosa\s+e\s+azul|azul\s+e\s+rosa|bege\s+e\s+branc[ao]|verde\s+e\s+branc[ao]|estrutura\s+met[áa]lica\s+e\s+tampos)/i;

  const expanded: string[] = [];
  for (const part of primaryParts) {
    if (protectedConnector.test(part)) {
      expanded.push(part);
      continue;
    }

    // Divide por " e " quando os dois lados têm conteúdo suficiente para serem peças
    const eParts = part.split(/\s+e\s+/i).map((s) => s.trim());
    if (eParts.length > 1 && eParts.every((s) => s.length >= 4)) {
      expanded.push(...eParts);
    } else {
      expanded.push(part);
    }
  }

  // 3. Se ainda restou apenas 1 bloco longo com " com ", tenta separar por " com " quando há quantidade ou item claro
  const finalParts: string[] = [];
  for (const part of expanded) {
    if (expanded.length === 1 && /\s+com\s+/i.test(part)) {
      const comParts = part.split(/\s+com\s+/i).map((s) => s.trim());
      if (comParts.length > 1 && comParts.every((s) => s.length >= 4)) {
        finalParts.push(...comParts);
        continue;
      }
    }
    finalParts.push(part);
  }

  const items: KitItem[] = [];
  finalParts.forEach((segment, idx) => {
    const parsed = parseSingleSegment(segment, idx);
    if (parsed) items.push(parsed);
  });

  // Se não conseguiu quebrar em múltiplos itens e o único resultado é praticamente
  // a descrição longa inteira sem quantidade, retorna vazio para não duplicar a descrição.
  if (
    items.length === 1 &&
    items[0] &&
    items[0].quantity === 1 &&
    items[0].name.length >= 90 &&
    items[0].name.toLowerCase() === withoutIntro.toLowerCase()
  ) {
    return [];
  }

  return items;
}

/**
 * Resolve os itens inclusos de um produto:
 * 1. Usa `product.kitItems` ou `product.kit_items` estruturados quando presentes.
 * 2. Faz parse inteligente de `characteristics` (quando múltiplos itens) ou `description` para produtos legados.
 * 3. Retorna `[]` quando nenhum item individual é identificado (ocultando a seção na vitrine).
 */
export function resolveKitItems(
  product: Product & { kit_items?: unknown },
): KitItem[] {
  const structured =
    product.kitItems && product.kitItems.length > 0
      ? product.kitItems
      : normalizeKitItems(product.kit_items);

  if (structured.length > 0) {
    return structured;
  }

  if (Array.isArray(product.characteristics) && product.characteristics.length > 1) {
    const fromChars: KitItem[] = [];
    product.characteristics.forEach((entry, idx) => {
      const parsed = parseSingleSegment(entry, idx);
      if (parsed) fromChars.push(parsed);
    });
    if (fromChars.length > 0) return fromChars;
  }

  if (product.description) {
    return parseDescriptionToKitItems(product.description);
  }

  return [];
}
