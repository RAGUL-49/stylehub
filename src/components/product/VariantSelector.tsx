"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/format";

interface Variant {
  id: string;
  size: string;
  color: string;
  price: string;
  stock: number;
}

export default function VariantSelector({
  variants,
  productId,
  productSlug,
  isLoggedIn,
}: {
  variants: Variant[];
  productId: string;
  productSlug: string;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const sizes = useMemo(() => [...new Set(variants.map((v) => v.size))], [variants]);
  const colors = useMemo(() => [...new Set(variants.map((v) => v.color))], [variants]);

  const [size, setSize] = useState(sizes[0] ?? "");
  const [color, setColor] = useState(colors[0] ?? "");
  const [status, setStatus] = useState<string | null>(null);

  const selected = variants.find((v) => v.size === size && v.color === color);

  function requireLogin() {
    // Return the user to the exact product page they were on after login
    const next =
      typeof window !== "undefined"
        ? window.location.pathname
        : `/products/${productSlug}`;
    router.push(`/login?next=${encodeURIComponent(next)}`);
  }

  async function addToCart() {
    if (!isLoggedIn) return requireLogin();
    if (!selected) return;
    setStatus(null);
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: selected.id, quantity: 1 }),
    });
    setStatus(res.ok ? "Added to cart" : "Could not add to cart");
    router.refresh();
  }

  async function addToWishlist() {
    if (!isLoggedIn) return requireLogin();
    setStatus(null);
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    setStatus(res.ok ? "Added to wishlist" : "Could not add to wishlist");
    router.refresh();
  }

  return (
    <div>
      <p className="text-xl font-semibold">
        {formatPrice(selected?.price ?? variants[0]?.price ?? 0)}
      </p>

      <div className="mt-4">
        <p className="mb-1 text-sm font-medium">Size</p>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={`rounded-full border px-3 py-1 text-sm ${size === s
                  ? "border-ink bg-ink text-white"
                  : "border-line"
                }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-1 text-sm font-medium">Color</p>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`rounded-full border px-3 py-1 text-sm ${color === c
                  ? "border-ink bg-ink text-white"
                  : "border-line"
                }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3 text-xs text-ink-soft">
        {selected
          ? selected.stock > 0
            ? `${selected.stock} in stock`
            : "Out of stock"
          : "Select a size and color"}
      </p>

      <div className="mt-6 flex gap-3">
        <button
          onClick={addToCart}
          disabled={!selected || selected.stock === 0}
          className="rounded-full bg-marigold px-6 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:opacity-40"
        >
          Add to cart
        </button>
        <button
          onClick={addToWishlist}
          className="rounded-full border border-line px-6 py-2.5 text-sm font-medium hover:bg-line/50"
        >
          Add to wishlist
        </button>
      </div>

      {status && <p className="mt-2 text-sm">{status}</p>}
    </div>
  );
}
