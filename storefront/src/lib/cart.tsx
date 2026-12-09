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
import {
  addToCart as addToCartAction,
  removeLineItem,
  retrieveCart,
  updateLineItem,
  type CartDTO,
  type CartLineDTO,
} from "@/lib/medusa/cart";

export type BoxPick = {
  handle: string;
  title: string;
  image: string;
};

export type CartLine = {
  id: string;
  kind: "product" | "box";
  handle: string;
  title: string;
  image: string;
  quantity: number;
  unitPrice?: number | null;
  currencyCode?: string;
  variantId?: string | null;
  boxItems?: BoxPick[];
};

type CartContextValue = {
  lines: CartLine[];
  cart: CartDTO | null;
  ready: boolean;
  pending: boolean;
  itemCount: number;
  drawerOpen: boolean;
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
  /** Build-a-box stays in the browser until online box checkout is enabled. */
  addBox: (picks: BoxPick[]) => void;
  setQuantity: (id: string, quantity: number) => Promise<void>;
  removeLine: (id: string) => Promise<void>;
  clear: () => void;
};

const LOCAL_BOX_KEY = "choccor-box-lines-v1";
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

function uid() {
  return `box_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartDTO | null>(null);
  const [boxLines, setBoxLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const refresh = useCallback(async () => {
    const next = await retrieveCart();
    setCart(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = window.localStorage.getItem(LOCAL_BOX_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CartLine[];
          if (Array.isArray(parsed)) setBoxLines(parsed.filter((l) => l.kind === "box"));
        }
      } catch {
        /* ignore */
      }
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

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(LOCAL_BOX_KEY, JSON.stringify(boxLines));
    } catch {
      /* ignore */
    }
  }, [boxLines, ready]);

  const medusaLines = useMemo(
    () => (cart?.items || []).map((l) => mapMedusaLine(l, cart?.currency_code)),
    [cart]
  );

  const lines = useMemo(() => [...medusaLines, ...boxLines], [medusaLines, boxLines]);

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
      const result = await addToCartAction(item.variantId, item.quantity ?? 1);
      if (!result.ok) return result;
      await refresh();
      setDrawerOpen(true);
      return { ok: true };
    },
    [refresh]
  );

  const addBox = useCallback((picks: BoxPick[]) => {
    setBoxLines((prev) => [
      ...prev,
      {
        id: uid(),
        kind: "box",
        handle: "build-a-box",
        title: "Build a box of 9",
        image: picks[0]?.image || "/products/build-your-own-bar-milk.webp",
        quantity: 1,
        boxItems: picks,
      },
    ]);
    setDrawerOpen(true);
  }, []);

  const setQuantity = useCallback(
    async (id: string, quantity: number) => {
      if (boxLines.some((l) => l.id === id)) {
        setBoxLines((prev) =>
          prev
            .map((l) => (l.id === id ? { ...l, quantity } : l))
            .filter((l) => l.quantity > 0)
        );
        return;
      }
      startTransition(() => {
        void (async () => {
          await updateLineItem(id, quantity);
          await refresh();
        })();
      });
    },
    [boxLines, refresh]
  );

  const removeLine = useCallback(
    async (id: string) => {
      if (boxLines.some((l) => l.id === id)) {
        setBoxLines((prev) => prev.filter((l) => l.id !== id));
        return;
      }
      startTransition(() => {
        void (async () => {
          await removeLineItem(id);
          await refresh();
        })();
      });
    },
    [boxLines, refresh]
  );

  const clear = useCallback(() => {
    setBoxLines([]);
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
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      toggleDrawer: () => setDrawerOpen((v) => !v),
      refresh,
      addProduct,
      addBox,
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
      refresh,
      addProduct,
      addBox,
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
