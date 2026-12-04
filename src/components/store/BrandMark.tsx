import { storeConfig } from "@/config/store.config";
import { cn } from "@/lib/utils";

/** Logo da loja: usa a imagem da configuração ou o símbolo padrão. */
export function BrandMark({ className }: { className?: string }) {
  if (storeConfig.logoUrl) {
    return (
      <img
        src={storeConfig.logoUrl}
        alt=""
        width={40}
        height={40}
        className={cn(
          "size-10 shrink-0 bg-background object-contain",
          storeConfig.logoRounded ? "rounded-full p-1" : "rounded-md",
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
