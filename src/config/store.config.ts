/**
 * Configurações centrais da loja — Template Pegue e Monte (Vitrine Studio)
 */
export const ACTIVE_STORE_SLUG = import.meta.env["VITE_STORE_SLUG"] || "peguemonte";

export const STORE_CONFIG = {
  storeSlug: ACTIVE_STORE_SLUG,
  slug: ACTIVE_STORE_SLUG,
  supabaseUrl: import.meta.env["VITE_SUPABASE_URL"] || "",
  supabaseAnonKey: import.meta.env["VITE_SUPABASE_ANON_KEY"] || "",

  name: "Ateliê Monta Festa",
  niche: "festas",
  tagline: "Locação de decoração e kits Pegue e Monte para festas, chás e eventos.",
  shortDescription:
    "Locação de decoração e kits Pegue e Monte para festas, chás e eventos — práticos, lindos e que cabem no seu carro.",

  /** URL do logo. Deixe vazio para usar /logo.png. */
  logoUrl: "/logo.png",
  logoRounded: true,

  /** Somente dígitos, com DDI + DDD. */
  whatsapp: "5531997515007",
  whatsappNumber: "5531997515007",
  whatsappDisplay: "(31) 99751-5007",

  /** Paleta de cores dinâmica injetada pelo Vitrine Studio */
  theme: {
  primary: "#C87D55",
  secondary: "#F3E8E2",
  background: "#FBF9F6",
  surface: "#FFFFFF",
  foreground: "#1F1A17",
},
get primaryColor() {
  return this.theme.primary;
},

  address: "Rua Exemplo, 123 — Seu Bairro, Sua Cidade/MG",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Rua+Exemplo+123",
  pickupHours: ["Segunda a sexta: 9h às 18h", "Sábado: 9h às 13h"],
  instagramHandle: "@ateliemontafesta",
  instagramUrl: "https://www.instagram.com/ateliemontafesta",

  physicalStore: {
    active: true,
    title: "Ateliê / Retirada",
    address: "Rua Exemplo, 123",
    neighborhood: "Centro",
    cityState: "Sua Cidade - MG",
  },

  splashScreen: {
    enabled: true,
    style: "fade",
  },

  defaultAnnouncement:
    "Reserve sua data com antecedência • Kits práticos que cabem no porta-malas!",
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

  aboutTitle: "Decoração afetiva, do nosso ateliê para a sua festa",
  aboutText:
    "Somos um ateliê de locação apaixonado por festas feitas em casa, com carinho e sem complicação. Cuidamos de cada peça para que ela chegue impecável até você.",
  about: {
    title: "Decoração afetiva, do nosso ateliê para a sua festa",
    paragraphs: [
      "Somos um ateliê de locação apaixonado por festas feitas em casa, com carinho e sem complicação. Cuidamos de cada peça para que ela chegue impecável até você.",
      "Com o Pegue e Monte, você leva a decoração no próprio carro, monta do seu jeito e economiza — sem abrir mão de uma mesa linda nas fotos.",
    ],
  },
}

export const storeConfig = STORE_CONFIG;

export type StoreConfig = typeof STORE_CONFIG;