import { useState } from "react";
import { storeConfig } from "@/config/store.config";
import { cn } from "@/lib/utils";

interface BrandLogoConfig {
  name?: string;
  logo?: string;
  logoUrl?: string;
  logoRounded?: boolean;
  circularLogo?: boolean;
}

/** Logo da loja: usa a imagem da configuração (/logo.png do Vitrine Studio) ou o símbolo padrão. */
export function BrandMark({ className }: { className?: string }) {
  const cfg = storeConfig as unknown as BrandLogoConfig;
  const resolvedSrc = cfg.logo || cfg.logoUrl || "/logo.png";
  const [imgFailed, setImgFailed] = useState(false);

  const isRounded = cfg.circularLogo ?? cfg.logoRounded ?? true;

  if (resolvedSrc && !imgFailed) {
    return (
      <img
        src={resolvedSrc}
        alt={cfg.name || ""}
        width={40}
        height={40}
        onError={() => setImgFailed(true)}
        className={cn(
          "size-10 shrink-0 bg-background object-cover",
          isRounded ? "rounded-full" : "rounded-md p-0.5",
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground text-primary",
        className,
      )}
    >
      <svg viewBox="0 0 64 64" className="size-7" fill="none">
        <path
          d="M18 50V30a14 14 0 0 1 28 0v20"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="37" r="6" fill="currentColor" />
        <path d="M32 43v7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}