import { useState } from "react";
import { Clock, Instagram, MapPin, MessageCircle } from "lucide-react";

import sobreImage from "@/assets/kit-boho-terracota.jpg";
import { ACTIVE_STORE_SLUG, STORE_CONFIG, storeConfig } from "@/config/store.config";
import { whatsappUrl } from "@/lib/quote";

import { BrandMark } from "./BrandMark";

interface FlexibleStoreConfig {
  name?: string;
  tagline?: string;
  shortDescription?: string;
  whatsapp?: string;
  whatsappNumber?: string;
  whatsappDisplay?: string;
  address?: string;
  mapsUrl?: string;
  pickupHours?: string[];
  instagramHandle?: string;
  instagramUrl?: string;
  aboutTitle?: string;
  aboutText?: string;
  about?: {
    title?: string;
    paragraphs?: string[];
  };
  hero?: {
    whatsappMessage?: string;
  };
  physicalStore?: {
    title?: string;
    address?: string;
    neighborhood?: string;
    cityState?: string;
    hours?: string;
  };
}

const steps = [
  {
    title: "Escolha o kit e a data",
    text: "Navegue pelo catálogo, monte seu kit e confirme a disponibilidade pelo WhatsApp.",
  },
  {
    title: "Retire com facilidade",
    text: "Todas as estruturas são desmontáveis e cabem no porta-malas ou banco traseiro de um carro comum.",
  },
  {
    title: "Monte, celebre e devolva",
    text: "Monte em poucos minutos com nossas dicas, aproveite o evento e devolva no dia combinado.",
  },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-16 border-y border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Simples assim
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-foreground sm:text-4xl">
            Como funciona o Pegue e Monte
          </h2>
        </div>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-border bg-background p-6">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary font-display text-xl font-semibold text-primary-foreground">
                {index + 1}
              </span>
              <h3 className="mt-5 text-xl font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function About() {
  const cfg = storeConfig as unknown as FlexibleStoreConfig;
  const aboutTitle = cfg.about?.title || cfg.aboutTitle || "Nossa história";
  const paragraphs: string[] = Array.isArray(cfg.about?.paragraphs)
    ? cfg.about.paragraphs
    : cfg.aboutText
      ? [cfg.aboutText]
      : [
          "Somos um ateliê de locação apaixonado por festas feitas em casa, com carinho e sem complicação.",
        ];

  const supabaseUrl = (
    import.meta.env["VITE_SUPABASE_URL"] ||
    STORE_CONFIG.supabaseUrl ||
    ""
  ).replace(/\/+$/, "");
  const slug = import.meta.env["VITE_STORE_SLUG"] || ACTIVE_STORE_SLUG;

  const storageAboutUrl =
    supabaseUrl && slug
      ? `${supabaseUrl}/storage/v1/object/public/store-assets/${encodeURIComponent(slug)}/about/cover.jpg`
      : "";

  const [aboutSrc, setAboutSrc] = useState<string>(storageAboutUrl || sobreImage);

  return (
    <section id="sobre" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16 md:py-20">
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
        <img
          src={aboutSrc}
          alt={`Foto da loja ${cfg.name || ""}`}
          loading="lazy"
          width={832}
          height={1040}
          onError={() => {
            if (aboutSrc !== sobreImage) {
              setAboutSrc(sobreImage);
            }
          }}
          className="aspect-[4/5] w-full max-w-md rounded-3xl object-cover md:justify-self-end"
        />
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Sobre</p>
          <h2 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
            {aboutTitle}
          </h2>
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-4 leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const cfg = storeConfig as unknown as FlexibleStoreConfig;
  const description = cfg.tagline || cfg.shortDescription || "";
  const phone = cfg.whatsapp || cfg.whatsappNumber || "";
  const heroMessage =
    cfg.hero?.whatsappMessage ||
    "Olá! Gostaria de consultar a disponibilidade de uma data para locação.";

  const fullAddress =
    cfg.address ||
    [cfg.physicalStore?.address, cfg.physicalStore?.neighborhood, cfg.physicalStore?.cityState]
      .filter(Boolean)
      .join(" — ");

  const mapsHref =
    cfg.mapsUrl ||
    (fullAddress
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`
      : "");

  const pickupLines: string[] = Array.isArray(cfg.pickupHours)
    ? cfg.pickupHours
    : cfg.physicalStore?.hours
      ? [cfg.physicalStore.hours]
      : ["Segunda a sexta: 9h às 18h", "Sábado: 9h às 13h"];

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <BrandMark className="bg-primary text-primary-foreground" />
            <span className="font-display text-lg font-semibold">{cfg.name}</span>
          </div>
          {description && (
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
          <a
            href={whatsappUrl(phone, heroMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-semibold text-whatsapp-foreground transition-opacity hover:opacity-90"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Falar no WhatsApp
          </a>
        </div>

        {fullAddress && (
          <div>
            <h3 className="text-base font-semibold">
              {cfg.physicalStore?.title || "Loja física"}
            </h3>
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-start gap-2 text-sm text-muted-foreground hover:text-primary"
            >
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>
                {fullAddress}
                <span className="mt-1 block font-medium text-foreground underline underline-offset-4">
                  Ver no Google Maps
                </span>
              </span>
            </a>
          </div>
        )}

        <div>
          <h3 className="text-base font-semibold">Retirada e devolução</h3>
          <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            {pickupLines.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
          {cfg.instagramUrl && (
            <a
              href={cfg.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary"
            >
              <Instagram className="size-4" aria-hidden="true" />
              {cfg.instagramHandle}
            </a>
          )}
          {cfg.whatsappDisplay && (
            <p className="mt-2 text-sm text-muted-foreground">{cfg.whatsappDisplay}</p>
          )}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-muted-foreground">
          <p>© {cfg.name}. Valores por evento, sujeitos à confirmação de data.</p>
          <a
            href="/admin"
            className="opacity-60 transition-opacity hover:text-foreground hover:opacity-100"
          >
            Admin
          </a>
        </div>
      </div>
    </footer>
  );
}