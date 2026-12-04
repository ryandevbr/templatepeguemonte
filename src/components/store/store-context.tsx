import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import type { Product } from "@/data/catalog";
import type { QuoteLine } from "@/lib/quote";

export interface QuoteItem extends QuoteLine {
  key: string;
}

interface DateTarget {
  product: Product;
  size: string | null;
}

interface StoreContextValue {
  items: QuoteItem[];
  itemCount: number;
  addItem: (product: Product, size: string | null) => void;
  setQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  detailProduct: Product | null;
  openDetail: (product: Product | null) => void;
  dateTarget: DateTarget | null;
  openDateCheck: (product: Product, size?: string | null) => void;
  closeDateCheck: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

/** Variação padrão: a última opção (a mais completa) quando o kit tem variações. */
export function defaultSize(product: Product): string | null {
  return product.sizes.at(-1) ?? null;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [dateTarget, setDateTarget] = useState<DateTarget | null>(null);

  const addItem = useCallback((product: Product, size: string | null) => {
    const key = `${product.id}::${size ?? ""}`;
    setItems((prev) =>
      prev.some((item) => item.key === key)
        ? prev.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item))
        : [...prev, { key, product, size, qty: 1 }],
    );
    toast.success(`${product.name} adicionado ao orçamento`, {
      action: { label: "Ver lista", onClick: () => setDrawerOpen(true) },
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((item) => item.key !== key)
        : prev.map((item) => (item.key === key ? { ...item, qty } : item)),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      items,
      itemCount: items.reduce((sum, item) => sum + item.qty, 0),
      addItem,
      setQty,
      removeItem,
      drawerOpen,
      setDrawerOpen,
      detailProduct,
      openDetail: setDetailProduct,
      dateTarget,
      openDateCheck: (product, size) =>
        setDateTarget({ product, size: size === undefined ? defaultSize(product) : size }),
      closeDateCheck: () => setDateTarget(null),
    }),
    [items, addItem, setQty, removeItem, drawerOpen, detailProduct, dateTarget],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}
