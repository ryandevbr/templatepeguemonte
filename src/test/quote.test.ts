import { describe, expect, it } from "vitest";

import { products } from "@/data/catalog";
import { filterAndSortProducts } from "@/lib/catalog-search";
import { parseDescriptionToKitItems, resolveKitItems } from "@/lib/kit-items";
import {
  buildAvailabilityMessage,
  buildQuoteMessage,
  estimateTotal,
  formatBRL,
  getUnitPrice,
  readableForeground,
  whatsappUrl,
} from "@/lib/quote";
import { normalizeKitItems } from "@/lib/supabase";

const byId = (id: string) => {
  const product = products.find((p) => p.id === id);
  if (!product) throw new Error(`missing ${id}`);
  return product;
};

describe("orçamento", () => {
  it("formata o preço em reais", () => {
    expect(formatBRL(149.9)).toBe("R$ 149,90");
  });

  it("usa o preço promocional quando o kit está em promoção", () => {
    expect(getUnitPrice(byId("kit-adulto-rose-gold"))).toBe(189.9);
    expect(getUnitPrice(byId("trio-cilindros-painel"))).toBe(149.9);
  });

  it("soma o valor estimado considerando as quantidades", () => {
    const total = estimateTotal([
      { product: byId("trio-cilindros-painel"), size: null, qty: 1 },
      { product: byId("mesa-cavalete-boleiras"), size: null, qty: 2 },
    ]);
    expect(total).toBe(329.7);
  });

  it("monta a consulta de data com kit, variação, data DD/MM/AAAA, modalidade e valor", () => {
    const message = buildAvailabilityMessage({
      storeName: "Loja",
      product: byId("kit-safari-baby"),
      size: "Kit Completo",
      eventDate: "2026-12-20",
      returnDate: "",
      modality: "pickup",
    });
    expect(message).toContain("Kit Safari Baby");
    expect(message).toContain("Kit Completo");
    expect(message).toContain("20/12/2026");
    expect(message).toContain("Retirar na loja (Pegue e Monte)");
    expect(message).toContain("R$ 189,90");
    expect(message).not.toContain("Devolução");
  });

  it("inclui bairro na lista de orçamento só quando é entrega", () => {
    const base = {
      storeName: "Loja",
      lines: [{ product: byId("kit-safari-baby"), size: "Kit Completo", qty: 2 }],
      customerName: "Ana",
      eventDate: "2026-12-20",
      theme: "Safari, 1 ano",
      neighborhood: "Centro",
    };
    const delivery = buildQuoteMessage({ ...base, modality: "delivery" });
    expect(delivery).toContain("2x Kit Safari Baby (Kit Completo) — R$ 379,80");
    expect(delivery).toContain("Entrega no endereço");
    expect(delivery).toContain("Centro");
    expect(delivery).toContain("Valor estimado da locação:* R$ 379,80");
    expect(buildQuoteMessage({ ...base, modality: "pickup" })).not.toContain("Centro");
  });

  it("abre o WhatsApp no número da loja com a mensagem codificada", () => {
    expect(whatsappUrl("(31) 99751-5007", "Olá mundo")).toBe(
      "https://wa.me/31997515007?text=Ol%C3%A1%20mundo",
    );
  });

  it("escolhe a cor do texto com melhor contraste", () => {
    expect(readableForeground("#C87D55")).toBe("#2B1D14");
    expect(readableForeground("#3B2A20")).toBe("#FFFFFF");
  });
});

describe("catálogo", () => {
  it("filtra por categoria, promoções e busca sem acento", () => {
    const ids = (category: string, query = "", sort = "destaques") =>
      filterAndSortProducts(products, { category, query, sort }).map((p) => p.id);

    expect(ids("promocoes").sort()).toEqual(["arco-organico-desmontavel", "kit-adulto-rose-gold"]);
    expect(ids("cha-revelacao")).toEqual(["kit-cha-revelacao-ursinhos"]);
    expect(ids("todos", "organico")).toEqual(["arco-organico-desmontavel"]);
    expect(ids("todos", "safari")).toEqual(["kit-safari-baby"]);
    expect(ids("todos", "", "menor-valor")[0]).toBe("arco-organico-desmontavel");
    expect(ids("todos", "", "maior-valor")[0]).toBe("kit-jardim-encantado");
  });

  it("normaliza kit_items do Supabase com fallback vazio para produtos antigos", () => {
    expect(normalizeKitItems(null)).toEqual([]);
    expect(normalizeKitItems(undefined)).toEqual([]);
    expect(normalizeKitItems("invalid-json")).toEqual([]);

    const parsed = normalizeKitItems([
      {
        id: "p1",
        piece_id: "painel-1",
        name: "Painel redondo 1,5m",
        quantity: 1,
        image_url: "https://example.com/painel.png",
        dimensions: "1,50m",
        notes: "Com capa",
      },
      {
        name: "Boleira",
        quantity: 0,
      },
      {
        name: "   ",
        quantity: 2,
      },
    ]);

    expect(parsed).toEqual([
      {
        id: "p1",
        pieceId: "painel-1",
        name: "Painel redondo 1,5m",
        quantity: 1,
        image: "https://example.com/painel.png",
        dimensions: "1,50m",
        notes: "Com capa",
      },
      {
        id: "kit-item-2",
        name: "Boleira",
        quantity: 1,
      },
    ]);
  });

  it("inclui código e itens do kit na mensagem de disponibilidade", () => {
    const message = buildAvailabilityMessage({
      storeName: "Loja",
      product: byId("kit-safari-baby"),
      size: "Kit Completo",
      eventDate: "2026-12-20",
      returnDate: "",
      modality: "pickup",
    });

    expect(message).toContain("(K-1001)");
    expect(message).toContain("*Itens do kit:*");
    expect(message).toContain("• 1x Painel redondo desmontável com capa de folhagens");
  });

  it("resolveKitItems prioriza kitItems estruturados e faz parse inteligente de descrições antigas", () => {
    const legacyProduct = {
      ...byId("kit-safari-baby"),
      kitItems: [],
      characteristics: [
        "Kit completo com painel arredondado em tecido sublimado lilás, 2 mesas com estrutura metálica e tampos em madeira, 3 boleiras brancas e tapete redondo 1,5m",
      ],
      description:
        "Kit completo com painel arredondado em tecido sublimado lilás, 2 mesas com estrutura metálica e tampos em madeira, 3 boleiras brancas e tapete redondo 1,5m",
    };

    const items = resolveKitItems(legacyProduct);
    expect(items).toEqual([
      {
        id: "parsed-item-1",
        name: "Painel arredondado em tecido sublimado lilás",
        quantity: 1,
      },
      {
        id: "parsed-item-2",
        name: "Mesa com estrutura metálica e tampos em madeira",
        quantity: 2,
      },
      {
        id: "parsed-item-3",
        name: "Boleira brancas",
        quantity: 3,
      },
      {
        id: "parsed-item-4",
        name: "Tapete redondo 1,5m",
        quantity: 1,
      },
    ]);

    // Parágrafo longo sem separadores de itens retorna [] para ocultar a seção em vez de duplicar a descrição
    expect(
      parseDescriptionToKitItems(
        "Decoração encantadora preparada especialmente para tornar o seu evento inesquecível do início ao fim da celebração",
      ),
    ).toEqual([]);
  });
});
