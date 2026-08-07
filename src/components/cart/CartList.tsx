"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { formatPrice } from "@/lib/format";

export interface CartLine {
  id: string;
  quantity: number;
  variant: {
    size: string;
    color: string;
    price: string;
    stock: number;
    product: { name: string; slug: string; images: { url: string }[] };
  };
}

export default function CartList({ items }: { items: CartLine[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  async function updateQuantity(id: string, quantity: number) {
    if (quantity < 1) return;
    await fetch(`/api/cart/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    startTransition(() => router.refresh());
  }

  async function removeItem(id: string) {
    await fetch(`/api/cart/${id}`, { method: "DELETE" });
    startTransition(() => router.refresh());
  }

  const total = items.reduce(
    (sum, item) => sum + parseFloat(item.variant.price) * item.quantity,
    0
  );

  if (items.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        Your cart is empty. <Link href="/products" className="underline">Browse products</Link>.
      </p>
    );
  }

  return (
    <div className={isPending ? "opacity-60" : ""}>
      <div className="divide-y divide-line">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 py-4">
            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded bg-line/60">
              {item.variant.product.images[0]?.url && (
                <Image
                  src={item.variant.product.images[0].url}
                  alt={item.variant.product.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              )}
            </div>
            <div className="flex-1">
              <Link href={`/products/${item.variant.product.slug}`} className="font-medium hover:underline">
                {item.variant.product.name}
              </Link>
              <p className="text-sm text-ink-soft">
                {item.variant.size} / {item.variant.color}
              </p>
              <p className="text-sm">{formatPrice(item.variant.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="h-7 w-7 rounded border border-line"
              >
                -
              </button>
              <span className="w-6 text-center text-sm">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                disabled={item.quantity >= item.variant.stock}
                className="h-7 w-7 rounded border border-line disabled:opacity-40"
              >
                +
              </button>
            </div>
            <button
              onClick={() => removeItem(item.id)}
              className="text-sm text-ink-soft hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
        <p className="text-lg font-semibold">Total: {formatPrice(total)}</p>
        <Link
          href="/checkout"
          className="rounded-full bg-marigold px-6 py-2.5 text-sm font-medium text-ink hover:opacity-90"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}
