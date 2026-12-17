"use client";

import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/format";
import { useDemoStore } from "@/components/demo/DemoStore";
import type { DemoVariant } from "@/lib/demo-data";

export default function VariantSelector({
  variants,
  productSlug,
}: {
  variants: DemoVariant[];
  productSlug: string;
}) {
  const { addToCart, addToWishlist, wishlistSlugs } = useDemoStore();
  const sizes = useMemo(() => [...new Set(variants.map((v) => v.size))], [variants]);
  const colors = useMemo(() => [...new Set(variants.map((v) => v.color))], [variants]);

  const [size, setSize] = useState(sizes[0] ?? "");
  const [color, setColor] = useState(colors[0] ?? "");
  const [status, setStatus] = useState<string | null>(null);

  const selected = variants.find((v) => v.size === size && v.color === color);
  const isWishlisted = wishlistSlugs.includes(productSlug);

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
          onClick={() => {
            if (!selected) return;
            addToCart(selected.id);
            setStatus("Added to your browser-stored cart");
          }}
          disabled={!selected || selected.stock === 0}
          className="rounded-full bg-marigold px-6 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:opacity-40"
        >
          Add to cart
        </button>
        <button
          onClick={() => {
            if (isWishlisted) {
              setStatus("Already in your wishlist");
              return;
            }
            addToWishlist(productSlug);
            setStatus("Added to your browser-stored wishlist");
          }}
          className="rounded-full border border-line px-6 py-2.5 text-sm font-medium hover:bg-line/50"
        >
          {isWishlisted ? "In wishlist" : "Add to wishlist"}
        </button>
      </div>

      {status && <p className="mt-2 text-sm">{status}</p>}
    </div>
  );
}
