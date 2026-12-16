"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { DEMO_PRICES_CAD, isDemoVariantId } from "@/lib/demoCart";
import {
  addToCart as addToCartAction,
  removeLineItem,
  retrieveCart,
  updateLineItem,
  type CartDTO,
  type CartLineDTO,
} from "@/lib/medusa/cart";

export type CartLine = {
  id: string;
  kind: "product";
  handle: string;
  title: string;
  image: string;
  quantity: number;
  unitPrice?: number | null;
  currencyCode?: string;
  variantId?: string | null;
};

type CartContextValue = {
  lines: CartLine[];
  cart: CartDTO | null;
  ready: boolean;
  pending: boolean;
  itemCount: number;
  drawerOpen: boolean;
  /** Increments on each successful add — drives cart icon bump. */
  cartBump: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  refresh: () => Promise<void>;
  addProduct: (item: {
    handle: string;
    title: string;
    image: string;
    quantity?: number;
    variantId?: string | null;
  }) => Promise<{ ok: boolean; error?: string }>;
  setQuantity: (id: string, quantity: number) => Promise<void>;
  removeLine: (id: string) => Promise<void>;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function mapMedusaLine(line: CartLineDTO, currencyCode?: string): CartLine {
  const handle =
    line.product?.handle ||
    line.product_handle ||
    line.variant?.product?.handle ||
    line.variant_id ||
    line.id;
  return {
    id: line.id,
    kind: "product",
    handle: String(handle),
    title: line.title || "Item",
    image: line.thumbnail || line.product?.thumbnail || "/products/baileys-dream.webp",
    quantity: line.quantity,
    unitPrice: line.unit_price ?? null,
    currencyCode,
    variantId: line.variant_id,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartDTO | null>(null);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cartBump, setCartBump] = useState(0);
  const [pending, startTransition] = useTransition();

  const refresh = useCallback(async () => {
    const next = await retrieveCart();
    setCart(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const next = await retrieveCart();
        if (!cancelled) setCart(next);
      } catch {
        /* offline / no key */
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const lines = useMemo(
    () => (cart?.items || []).map((l) => mapMedusaLine(l, cart?.currency_code)),
    [cart]
  );

  const addProduct = useCallback(
    async (item: {
      handle: string;
      title: string;
      image: string;
      quantity?: number;
      variantId?: string | null;
    }) => {
      if (!item.variantId) {
        return { ok: false, error: "Price coming soon — this item can’t be added yet." };
      }

      // Local demo cart (no Medusa key) — still drives bump + drawer for motion demos.
      if (isDemoVariantId(item.variantId)) {
        const qty = item.quantity ?? 1;
        const unit = DEMO_PRICES_CAD[item.handle] ?? null;
        setCart((prev) => {
          const lines = [...(prev?.items || [])];
          const existing = lines.findIndex((l) => l.variant_id === item.variantId);
          if (existing >= 0) {
            lines[existing] = {
              ...lines[existing],
              quantity: lines[existing].quantity + qty,
            };
          } else {
            lines.push({
              id: `demo_line_${item.variantId}`,
              title: item.title,
              thumbnail: item.image,
              quantity: qty,
              unit_price: unit,
              variant_id: item.variantId,
              product_handle: item.handle,
              product: { handle: item.handle, thumbnail: item.image },
            });
          }
          const item_subtotal = lines.reduce(
            (sum, l) => sum + (l.unit_price || 0) * l.quantity,
            0
          );
          return {
            id: prev?.id || "demo_cart",
            currency_code: "cad",
            item_subtotal,
            subtotal: item_subtotal,
            total: item_subtotal,
            items: lines,
          };
        });
        setCartBump((n) => n + 1);
        // Brief beat so the header cart bump reads before the drawer covers focus.
        await new Promise((r) => window.setTimeout(r, 280));
        setDrawerOpen(true);
        return { ok: true };
      }

      const result = await addToCartAction(item.variantId, item.quantity ?? 1);
      if (!result.ok) return result;
      await refresh();
      setCartBump((n) => n + 1);
      await new Promise((r) => window.setTimeout(r, 280));
      setDrawerOpen(true);
      return { ok: true };
    },
    [refresh]
  );

  const setQuantity = useCallback(
    async (id: string, quantity: number) => {
      if (id.startsWith("demo_line_")) {
        setCart((prev) => {
          if (!prev?.items) return prev;
          const items =
            quantity <= 0
              ? prev.items.filter((l) => l.id !== id)
              : prev.items.map((l) =>
                  l.id === id ? { ...l, quantity } : l
                );
          const item_subtotal = items.reduce(
            (sum, l) => sum + (l.unit_price || 0) * l.quantity,
            0
          );
          return {
            ...prev,
            items,
            item_subtotal,
            subtotal: item_subtotal,
            total: item_subtotal,
          };
        });
        return;
      }
      startTransition(() => {
        void (async () => {
          await updateLineItem(id, quantity);
          await refresh();
        })();
      });
    },
    [refresh]
  );

  const removeLine = useCallback(
    async (id: string) => {
      if (id.startsWith("demo_line_")) {
        setCart((prev) => {
          if (!prev?.items) return prev;
          const items = prev.items.filter((l) => l.id !== id);
          const item_subtotal = items.reduce(
            (sum, l) => sum + (l.unit_price || 0) * l.quantity,
            0
          );
          return {
            ...prev,
            items,
            item_subtotal,
            subtotal: item_subtotal,
            total: item_subtotal,
          };
        });
        return;
      }
      startTransition(() => {
        void (async () => {
          await removeLineItem(id);
          await refresh();
        })();
      });
    },
    [refresh]
  );

  const clear = useCallback(() => {
    /* cart cleared after order via cookie removal */
  }, []);

  const itemCount = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity, 0),
    [lines]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      cart,
      ready,
      pending,
      itemCount,
      drawerOpen,
      cartBump,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      toggleDrawer: () => setDrawerOpen((v) => !v),
      refresh,
      addProduct,
      setQuantity,
      removeLine,
      clear,
    }),
    [
      lines,
      cart,
      ready,
      pending,
      itemCount,
      drawerOpen,
      cartBump,
      refresh,
      addProduct,
      setQuantity,
      removeLine,
      clear,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
