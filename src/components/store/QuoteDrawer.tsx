import { Minus, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { storeConfig } from "@/config/store.config";
import {
  buildQuoteMessage,
  estimateTotal,
  formatBRL,
  getUnitPrice,
  todayISO,
  whatsappUrl,
  type Modality,
} from "@/lib/quote";

import { ChoiceCard } from "./ProductDialogs";
import { useStore } from "./store-context";

export function QuoteDrawer() {
  const { items, drawerOpen, setDrawerOpen, setQty, removeItem } = useStore();
  const [customerName, setCustomerName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [theme, setTheme] = useState("");
  const [modality, setModality] = useState<Modality>("pickup");
  const [neighborhood, setNeighborhood] = useState("");
  const [error, setError] = useState("");

  const total = estimateTotal(items);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const today = todayISO();
    if (!eventDate) {
      setError("Informe a data do evento para enviar a lista.");
      return;
    }
    if (eventDate < today) {
      setError("Escolha uma data a partir de hoje.");
      return;
    }
    setError("");
    const message = buildQuoteMessage({
      storeName: storeConfig.name,
      lines: items,
      customerName,
      eventDate,
      theme,
      modality,
      neighborhood,
    });
    window.open(whatsappUrl(storeConfig.whatsapp || storeConfig.whatsappNumber, message), "_blank", "noopener,noreferrer");
  };

  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <SheetTitle className="font-display text-xl font-semibold">
            Minha Lista de Orçamento
          </SheetTitle>
          <SheetDescription>
            Junte kit, mesas extras e peças avulsas no mesmo pedido.
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="text-4xl" aria-hidden="true">
              🎈
            </span>
            <p className="mt-4 font-display text-lg font-semibold">Sua lista está vazia</p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Toque em “+ Orçamento” nos kits que você gostou para montar seu pedido.
            </p>
            <Button className="mt-6 rounded-full" onClick={() => setDrawerOpen(false)}>
              Ver catálogo
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={item.key}
                    data-testid="quote-item"
                    className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-2.5"
                  >
                    <img
                      src={item.product.image_url}
                      alt=""
                      width={64}
                      height={80}
                      className="h-20 w-16 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold leading-snug">{item.product.name}</p>
                          {item.size && (
                            <p className="text-xs text-muted-foreground">{item.size}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remover ${item.product.name}`}
                          className="-mr-1 -mt-1 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-full border border-border">
                          <button
                            type="button"
                            onClick={() => setQty(item.key, item.qty - 1)}
                            aria-label={`Diminuir quantidade de ${item.product.name}`}
                            className="flex size-8 cursor-pointer items-center justify-center rounded-full hover:bg-muted"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span
                            className="min-w-7 text-center text-sm font-semibold"
                            aria-label="Quantidade"
                          >
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(item.key, item.qty + 1)}
                            aria-label={`Aumentar quantidade de ${item.product.name}`}
                            className="flex size-8 cursor-pointer items-center justify-center rounded-full hover:bg-muted"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                        <p className="text-sm font-bold">
                          {formatBRL(getUnitPrice(item.product) * item.qty)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 grid gap-4">
                <p className="font-display text-base font-semibold">Dados da sua festa</p>
                <div className="grid gap-1.5">
                  <Label htmlFor="orc-nome">Seu Nome</Label>
                  <Input
                    id="orc-nome"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    autoComplete="name"
                    maxLength={80}
                    className="h-11 bg-card text-base md:text-sm"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="orc-data">Data do Evento *</Label>
                  <Input
                    id="orc-data"
                    type="date"
                    required
                    min={todayISO()}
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
                  <Label htmlFor="orc-tema">Tema / Idade da Festa</Label>
                  <Input
                    id="orc-tema"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    placeholder="Ex.: Safari, 1 aninho"
                    maxLength={80}
                    className="h-11 bg-card text-base md:text-sm"
                  />
                </div>
                <fieldset className="grid gap-2">
                  <legend className="mb-1.5 text-sm font-medium">Modalidade</legend>
                  <ChoiceCard
                    name="orc-modalidade"
                    value="pickup"
                    checked={modality === "pickup"}
                    onChange={() => setModality("pickup")}
                  >
                    Retirada Pegue e Monte
                  </ChoiceCard>
                  <ChoiceCard
                    name="orc-modalidade"
                    value="delivery"
                    checked={modality === "delivery"}
                    onChange={() => setModality("delivery")}
                  >
                    Entrega no endereço
                  </ChoiceCard>
                </fieldset>
                {modality === "delivery" && (
                  <div className="grid gap-1.5">
                    <Label htmlFor="orc-bairro">Bairro / Cidade</Label>
                    <Input
                      id="orc-bairro"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Para calcularmos o frete"
                      maxLength={100}
                      className="h-11 bg-card text-base md:text-sm"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-border bg-card px-5 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">
                  Valor Estimado da Locação
                </p>
                <p data-testid="quote-total" className="text-xl font-bold">
                  {formatBRL(total)}
                </p>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Frete e disponibilidade são confirmados pelo WhatsApp.
              </p>
              {error && (
                <p role="alert" className="mt-2 text-sm font-medium text-destructive">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                className="mt-3 h-12 w-full rounded-full bg-whatsapp text-sm text-whatsapp-foreground hover:bg-whatsapp/90 sm:text-base"
              >
                Enviar lista de orçamento no WhatsApp
              </Button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
