import { Check } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { storeConfig } from "@/config/store.config";
import type { Product } from "@/data/catalog";
import {
  buildAvailabilityMessage,
  formatBRL,
  getListPrice,
  getUnitPrice,
  todayISO,
  whatsappUrl,
  type Modality,
} from "@/lib/quote";
import { cn } from "@/lib/utils";

import { modalityLabel } from "./Catalog";
import { KitItemsList } from "./KitItemsList";
import { defaultSize, useStore } from "./store-context";

export function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-medium transition-colors",
        checked ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary",
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="size-4 shrink-0 accent-primary"
      />
      <span className="min-w-0">{children}</span>
    </label>
  );
}

export function ProductDetailDialog() {
  const { detailProduct, openDetail } = useStore();
  return (
    <Dialog open={detailProduct !== null} onOpenChange={(open) => !open && openDetail(null)}>
      <DialogContent className="max-h-[92dvh] max-w-3xl overflow-y-auto rounded-2xl p-0 sm:rounded-2xl">
        {detailProduct && <ProductDetail key={detailProduct.id} product={detailProduct} />}
      </DialogContent>
    </Dialog>
  );
}

function ProductDetail({ product }: { product: Product }) {
  const { addItem, openDateCheck, openDetail } = useStore();
  const [size, setSize] = useState<string | null>(defaultSize(product));

  return (
    <div className="grid md:grid-cols-2 md:items-start">
      <div className="aspect-4/5 bg-muted md:sticky md:top-0">
        <img
          src={product.image_url}
          alt={product.name}
          width={832}
          height={1040}
          className="size-full object-cover"
        />
      </div>
      <div className="flex flex-col p-5 sm:p-7">
        <DialogHeader className="text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            {modalityLabel(product)} • Tema {product.material}
            {product.code ? ` • Cód. ${product.code}` : ""}
          </p>
          <DialogTitle className="font-display text-2xl font-semibold leading-tight">
            {product.name}
          </DialogTitle>
          <DialogDescription>{product.description}</DialogDescription>
        </DialogHeader>

        <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
          <span className="text-2xl font-bold text-foreground">
            {formatBRL(getUnitPrice(product))}
          </span>
          {product.is_on_sale && (
            <span className="text-sm text-muted-foreground line-through">
              {formatBRL(getListPrice(product))}
            </span>
          )}
          <span className="text-sm text-muted-foreground">{product.rental_period}</span>
        </p>

        {product.kitItems && product.kitItems.length > 0 ? (
          <KitItemsList items={product.kitItems} />
        ) : product.characteristics.length > 0 ? (
          <>
            <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-foreground">
              Itens Inclusos no Kit
            </h3>
            <ul className="mt-2.5 space-y-1.5">
              {product.characteristics.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-foreground/85">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </>
        ) : null}

        {product.sizes.length > 0 && (
          <fieldset className="mt-6">
            <legend className="text-sm font-semibold uppercase tracking-wide text-foreground">
              Escolha a opção
            </legend>
            <div className="mt-2.5 grid gap-2">
              {product.sizes.map((option) => (
                <ChoiceCard
                  key={option}
                  name={`variacao-${product.id}`}
                  value={option}
                  checked={size === option}
                  onChange={() => setSize(option)}
                >
                  {option}
                </ChoiceCard>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              O valor final da opção escolhida é confirmado pelo WhatsApp.
            </p>
          </fieldset>
        )}

        {product.dimensions && (
          <p className="mt-5 rounded-xl bg-muted px-3.5 py-3 text-sm text-foreground/85">
            <span className="font-semibold">Medidas aproximadas:</span> {product.dimensions}
          </p>
        )}

        <div className="mt-6 grid gap-2">
          <Button
            className="h-11 rounded-full font-semibold"
            onClick={() => {
              openDetail(null);
              openDateCheck(product, size);
            }}
          >
            📅 Verificar disponibilidade
          </Button>
          <Button
            variant="outline"
            className="h-11 rounded-full"
            onClick={() => {
              addItem(product, size);
              openDetail(null);
            }}
          >
            Adicionar ao Orçamento
          </Button>
        </div>
      </div>
    </div>
  );
}

export function DateCheckDialog() {
  const { dateTarget, closeDateCheck } = useStore();
  return (
    <Dialog open={dateTarget !== null} onOpenChange={(open) => !open && closeDateCheck()}>
      <DialogContent className="max-h-[92dvh] max-w-md overflow-y-auto rounded-2xl sm:rounded-2xl">
        {dateTarget && (
          <DateCheckForm
            key={`${dateTarget.product.id}-${dateTarget.size ?? ""}`}
            product={dateTarget.product}
            size={dateTarget.size}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function DateCheckForm({ product, size }: { product: Product; size: string | null }) {
  const today = todayISO();
  const [eventDate, setEventDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [modality, setModality] = useState<Modality>("pickup");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!eventDate) {
      setError("Informe a data do evento para continuar.");
      return;
    }
    if (eventDate < today) {
      setError("Escolha uma data a partir de hoje.");
      return;
    }
    if (returnDate && returnDate < eventDate) {
      setError("A devolução não pode ser antes da data do evento.");
      return;
    }
    setError("");
    const message = buildAvailabilityMessage({
      storeName: storeConfig.name,
      product,
      size,
      eventDate,
      returnDate,
      modality,
    });
    window.open(whatsappUrl(storeConfig.whatsapp || storeConfig.whatsappNumber, message), "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      <DialogHeader className="text-left">
        <DialogTitle className="font-display text-xl font-semibold">
          Consultar Disponibilidade de Data
        </DialogTitle>
        <DialogDescription>
          Escolha a data e fale com a gente — respondemos rapidinho pelo WhatsApp.
        </DialogDescription>
      </DialogHeader>

      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5">
        <img
          src={product.image_url}
          alt=""
          width={64}
          height={80}
          className="h-20 w-16 shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0">
          <p className="font-semibold leading-snug text-foreground">{product.name}</p>
          {size && <p className="text-xs text-muted-foreground">{size}</p>}
          <p className="mt-1 text-sm font-bold text-foreground">
            {formatBRL(getUnitPrice(product))}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              {product.rental_period}
            </span>
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="data-evento">Data do Evento *</Label>
          <Input
            id="data-evento"
            type="date"
            required
            min={today}
            value={eventDate}
            aria-invalid={error !== ""}
            onChange={(e) => {
              setEventDate(e.target.value);
              setError("");
            }}
            className="h-11 bg-card text-base md:text-sm"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="data-devolucao">Data de Devolução</Label>
          <Input
            id="data-devolucao"
            type="date"
            min={eventDate || today}
            value={returnDate}
            onChange={(e) => {
              setReturnDate(e.target.value);
              setError("");
            }}
            className="h-11 bg-card text-base md:text-sm"
          />
        </div>
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-1.5 text-sm font-medium">Como prefere receber?</legend>
        <ChoiceCard
          name="modalidade-data"
          value="pickup"
          checked={modality === "pickup"}
          onChange={() => setModality("pickup")}
        >
          🚗 Retirar na loja (Pegue e Monte)
        </ChoiceCard>
        <ChoiceCard
          name="modalidade-data"
          value="delivery"
          checked={modality === "delivery"}
          onChange={() => setModality("delivery")}
        >
          🚚 Entrega e montagem (consultar frete)
        </ChoiceCard>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <Button
        type="submit"
        className="h-12 rounded-full bg-whatsapp text-base text-whatsapp-foreground hover:bg-whatsapp/90"
      >
        💬 Verificar disponibilidade no WhatsApp
      </Button>
    </form>
  );
}
