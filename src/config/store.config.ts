/**
 * Configurações centrais da loja.
 * Edite este arquivo para trocar nome, WhatsApp, cor principal, endereço e textos.
 */
const address = "Rua Exemplo, 123 — Seu Bairro, Sua Cidade/MG";

export const ACTIVE_STORE_SLUG = import.meta.env["VITE_STORE_SLUG"] || "peguemonte";

export const STORE_CONFIG = {
  slug: ACTIVE_STORE_SLUG,
  supabaseUrl: import.meta.env["VITE_SUPABASE_URL"] || "",
  supabaseAnonKey: import.meta.env["VITE_SUPABASE_ANON_KEY"] || "",
  name: "Ateliê Monta Festa",
  shortDescription:
    "Locação de decoração e kits Pegue e Monte para festas, chás e eventos — práticos, lindos e que cabem no seu carro.",

  /** URL do logo. Deixe vazio para usar o símbolo padrão. */
  logoUrl: "",
  /** Acabamento circular (indicado para logos com fundo transparente). */
  logoRounded: true,

  /** Somente dígitos, com DDI + DDD. */
  whatsappNumber: "5531997515007",
  whatsappDisplay: "(31) 99751-5007",

  /** Cor principal da loja (hex). O texto sobre ela é escolhido por contraste. */
  primaryColor: "#C87D55",

  address,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
  pickupHours: ["Segunda a sexta: 9h às 18h", "Sábado: 9h às 13h"],
  instagramHandle: "@ateliemontafesta",
  instagramUrl: "https://www.instagram.com/ateliemontafesta",

  announcement:
    "Reserve sua data com antecedência • Kits práticos que cabem no porta-malas!",

  hero: {
    badge: "✨ Locação & Pegue e Monte",
    title: "Decore sua festa com praticidade, charme e economia",
    subtitle:
      "Kits completos e peças avulsas, higienizados e prontos para usar. Você retira, monta em minutos e devolve depois da festa.",
    primaryCta: "Ver kits disponíveis",
    whatsappCta: "Consultar data no WhatsApp",
    whatsappMessage: "Olá! Gostaria de consultar a disponibilidade de uma data para locação.",
  },

  about: {
    title: "Decoração afetiva, do nosso ateliê para a sua festa",
    paragraphs: [
      "Somos um ateliê de locação apaixonado por festas feitas em casa, com carinho e sem complicação. Cuidamos de cada peça para que ela chegue impecável até você.",
      "Com o Pegue e Monte, você leva a decoração no próprio carro, monta do seu jeito e economiza — sem abrir mão de uma mesa linda nas fotos.",
    ],
  },
} as const;

export const storeConfig = STORE_CONFIG;

export type StoreConfig = typeof STORE_CONFIG;
