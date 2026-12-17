"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEMO_PRODUCTS, type DemoProduct } from "@/lib/demo-data";

const STORAGE_KEY = "stylehub-poc-store-v1";

interface StoredCartItem {
  variantId: string;
  quantity: number;
}

interface StoredDemoState {
  cart: StoredCartItem[];
  wishlist: string[];
}

export interface DemoCartLine {
  id: string;
  quantity: number;
  variant: {
    id: string;
    size: string;
    color: string;
    price: string;
    stock: number;
    product: Pick<DemoProduct, "name" | "slug" | "images">;
  };
}

export interface DemoWishlistLine {
  id: string;
  product: Pick<DemoProduct, "name" | "slug" | "brand" | "images"> & {
    basePrice: string;
  };
}

interface DemoStoreValue {
  isLoaded: boolean;
  cartItems: DemoCartLine[];
  wishlistItems: DemoWishlistLine[];
  wishlistSlugs: string[];
  addToCart: (variantId: string) => void;
  updateCartQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  addToWishlist: (productSlug: string) => void;
  removeFromWishlist: (productSlug: string) => void;
}

const EMPTY_STATE: StoredDemoState = { cart: [], wishlist: [] };
const DemoStoreContext = createContext<DemoStoreValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStoredCartItem(value: unknown): value is StoredCartItem {
  return (
    isRecord(value) &&
    typeof value.variantId === "string" &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0
  );
}

function readStoredState(): StoredDemoState {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return EMPTY_STATE;

  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed)) return EMPTY_STATE;

  const cart = Array.isArray(parsed.cart)
    ? parsed.cart.filter(isStoredCartItem).flatMap(({ variantId, quantity }) => {
        const found = findVariant(variantId);
        if (!found) return [];
        return [{ variantId, quantity: Math.min(quantity, found.variant.stock) }];
      })
    : [];
  const knownSlugs = new Set(DEMO_PRODUCTS.map((product) => product.slug));
  const wishlist = Array.isArray(parsed.wishlist)
    ? parsed.wishlist.filter(
        (slug): slug is string => typeof slug === "string" && knownSlugs.has(slug)
      )
    : [];

  return { cart, wishlist };
}

function findVariant(variantId: string) {
  for (const product of DEMO_PRODUCTS) {
    const variant = product.variants.find((item) => item.id === variantId);
    if (variant) return { product, variant };
  }
  return null;
}

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredDemoState>(EMPTY_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        setState(readStoredState());
      } catch (error) {
        console.error("Unable to load the local demo cart and wishlist.", error);
      } finally {
        setIsLoaded(true);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Unable to save the local demo cart and wishlist.", error);
    }
  }, [isLoaded, state]);

  const cartItems = useMemo(
    () =>
      state.cart.flatMap(({ variantId, quantity }) => {
        const found = findVariant(variantId);
        if (!found) return [];
        return [
          {
            id: variantId,
            quantity,
            variant: {
              id: found.variant.id,
              size: found.variant.size,
              color: found.variant.color,
              price: String(found.variant.price),
              stock: found.variant.stock,
              product: {
                name: found.product.name,
                slug: found.product.slug,
                images: found.product.images,
              },
            },
          },
        ];
      }),
    [state.cart]
  );

  const wishlistItems = useMemo(
    () =>
      state.wishlist.flatMap((slug) => {
        const product = DEMO_PRODUCTS.find((item) => item.slug === slug);
        if (!product) return [];
        return [
          {
            id: slug,
            product: {
              name: product.name,
              slug: product.slug,
              brand: product.brand,
              basePrice: String(product.basePrice),
              images: product.images,
            },
          },
        ];
      }),
    [state.wishlist]
  );

  const value = useMemo<DemoStoreValue>(
    () => ({
      isLoaded,
      cartItems,
      wishlistItems,
      wishlistSlugs: state.wishlist,
      addToCart(variantId) {
        const found = findVariant(variantId);
        if (!found) return;
        setState((current) => {
          const existing = current.cart.find((item) => item.variantId === variantId);
          const quantity = Math.min(
            found.variant.stock,
            (existing?.quantity ?? 0) + 1
          );
          return {
            ...current,
            cart: existing
              ? current.cart.map((item) =>
                  item.variantId === variantId ? { ...item, quantity } : item
                )
              : [...current.cart, { variantId, quantity }],
          };
        });
      },
      updateCartQuantity(variantId, quantity) {
        const found = findVariant(variantId);
        if (!found || !Number.isInteger(quantity) || quantity < 1) return;
        setState((current) => ({
          ...current,
          cart: current.cart.map((item) =>
            item.variantId === variantId
              ? { ...item, quantity: Math.min(quantity, found.variant.stock) }
              : item
          ),
        }));
      },
      removeFromCart(variantId) {
        setState((current) => ({
          ...current,
          cart: current.cart.filter((item) => item.variantId !== variantId),
        }));
      },
      clearCart() {
        setState((current) => ({ ...current, cart: [] }));
      },
      addToWishlist(productSlug) {
        if (!DEMO_PRODUCTS.some((product) => product.slug === productSlug)) return;
        setState((current) =>
          current.wishlist.includes(productSlug)
            ? current
            : { ...current, wishlist: [...current.wishlist, productSlug] }
        );
      },
      removeFromWishlist(productSlug) {
        setState((current) => ({
          ...current,
          wishlist: current.wishlist.filter((slug) => slug !== productSlug),
        }));
      },
    }),
    [cartItems, isLoaded, state.wishlist, wishlistItems]
  );

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const store = useContext(DemoStoreContext);
  if (!store) {
    throw new Error("useDemoStore must be used within DemoStoreProvider.");
  }
  return store;
}
