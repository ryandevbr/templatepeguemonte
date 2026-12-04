import { useEffect, useState } from "react";
import heroImage from "@/assets/hero-festa.jpg";
import { storeConfig } from "@/config/store.config";
import { whatsappUrl } from "@/lib/quote";
import { fetchHeroBannerFromSupabase } from "@/lib/supabase";

interface HeroStoreConfig {
  whatsapp?: string;
  whatsappNumber?: string;
  tagline?: string;
  shortDescription?: string;
  bannerUrl?: string;
  hero?: {
    badge?: string;
    title?: string;
    subtitle?: string;
    primaryCta?: string;
    whatsappCta?: string;
    whatsappMessage?: string;
    bannerUrl?: string;
    imageUrl?: string;
  };
}

const trustItems = [
  { title: "Cabe no carro", text: "Peças desmontáveis fáceis de transportar" },
  { title: "Higienizadas e impecáveis", text: "Prontas para uso na sua festa" },
  { title: "Montagem em minutos", text: "Praticidade total sem complicação" },
  { title: "Reserva rápida", text: "Confirmação direta pelo WhatsApp" },
];

export function Hero() {
  const cfg = storeConfig as unknown as HeroStoreConfig;
  const hero = cfg.hero ?? {};

  const configuredBanner = hero.bannerUrl || hero.imageUrl || cfg.bannerUrl || "";
  const [bannerSrc, setBannerSrc] = useState<string>(configuredBanner || heroImage);

  useEffect(() => {
    let active = true;
    void fetchHeroBannerFromSupabase().then((remoteBanner) => {
      if (active && remoteBanner) {
        setBannerSrc(remoteBanner);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const badgeText = hero.badge || "✨ Locação & Pegue e Monte";
  const titleText = hero.title || "Decore sua festa com praticidade, charme e economia";
  const rawSubtitle =
    hero.subtitle ||
    cfg.tagline ||
    cfg.shortDescription ||
    "Kits completos e peças avulsas, higienizados e prontos para usar. Você retira, monta em minutos e devolve depois da festa.";

  const subtitleText =
    rawSubtitle.trim().toLowerCase() === titleText.trim().toLowerCase()
      ? cfg.tagline && cfg.tagline.trim().toLowerCase() !== titleText.trim().toLowerCase()
        ? cfg.tagline
        : "Kits completos e peças avulsas, higienizados e prontos para usar. Você retira, monta em minutos e devolve depois da festa."
      : rawSubtitle;

  const primaryCtaLabel = hero.primaryCta || "Ver kits disponíveis";
  const whatsappCtaLabel = hero.whatsappCta || "Consultar data no WhatsApp";
  const whatsappMessage =
    hero.whatsappMessage ||
    "Olá! Gostaria de consultar a disponibilidade de uma data para locação.";
  const phone = cfg.whatsapp || cfg.whatsappNumber || "";

  return (
    <section id="inicio" className="relative isolate scroll-mt-16 overflow-hidden">
      <img
        src={bannerSrc}
        alt=""
        fetchPriority="high"
        width={1600}
        height={1024}
        onError={() => {
          if (bannerSrc !== heroImage) {
            setBannerSrc(heroImage);
          }
        }}
        className="absolute inset-0 -z-20 size-full object-cover object-[78%_center]"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-background/95 via-background/75 to-background/20 md:bg-linear-to-r md:from-background md:via-background/85 md:to-transparent" />

      <div className="mx-auto max-w-6xl px-4 pb-44 pt-14 md:py-28 lg:py-36">
        <div className="max-w-xl">
          <span className="inline-flex items-center rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold tracking-wide text-foreground shadow-soft">
            {badgeText}
          </span>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.08] text-balance text-foreground sm:text-5xl lg:text-6xl">
            {titleText}
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-foreground/80 sm:text-lg">
            {subtitleText}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#catalogo"
              className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5"
            >
              {primaryCtaLabel}
            </a>
            <a
              href={whatsappUrl(phone, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center rounded-full border border-whatsapp bg-card px-7 text-base font-semibold text-whatsapp transition-colors hover:bg-whatsapp hover:text-whatsapp-foreground"
            >
              {whatsappCtaLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustBar() {
  return (
    <section aria-label="Diferenciais" className="mx-auto -mt-10 max-w-6xl px-4 md:-mt-12">
      <ul className="relative grid grid-cols-2 gap-3 lg:grid-cols-4">
        {trustItems.map((item) => (
          <li
            key={item.title}
            className="rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5"
          >
            <p className="mt-2 text-sm font-semibold text-foreground sm:text-base">{item.title}</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground sm:text-sm">
              {item.text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}