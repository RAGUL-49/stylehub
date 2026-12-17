"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { useDemoStore } from "@/components/demo/DemoStore";

export default function CartList() {
  const { cartItems, isLoaded, removeFromCart, updateCartQuantity } = useDemoStore();
  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.variant.price) * item.quantity,
    0
  );

  if (!isLoaded) {
    return <p className="text-sm text-ink-soft">Loading your browser-stored cart...</p>;
  }

  if (cartItems.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        Your cart is empty. <Link href="/products" className="underline">Browse products</Link>.
      </p>
    );
  }

  return (
    <div>
      <div className="divide-y divide-line">
        {cartItems.map((item) => (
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
                onClick={() =>
                  item.quantity === 1
                    ? removeFromCart(item.id)
                    : updateCartQuantity(item.id, item.quantity - 1)
                }
                aria-label={`Decrease quantity of ${item.variant.product.name}`}
                className="h-7 w-7 rounded border border-line"
              >
                -
              </button>
              <span className="w-6 text-center text-sm">{item.quantity}</span>
              <button
                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                disabled={item.quantity >= item.variant.stock}
                aria-label={`Increase quantity of ${item.variant.product.name}`}
                className="h-7 w-7 rounded border border-line disabled:opacity-40"
              >
                +
              </button>
            </div>
            <button
              onClick={() => removeFromCart(item.id)}
              className="text-sm text-ink-soft hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
        <p className="text-lg font-semibold">Subtotal: {formatPrice(total)}</p>
        <Link
          href="/checkout"
          className="rounded-full bg-marigold px-6 py-2.5 text-sm font-medium text-ink hover:opacity-90"
        >
          Checkout
        </Link>
      </div>
      <p className="mt-2 text-right text-xs text-ink-faint">
        Cart is stored only in this browser.
      </p>
    </div>
  );
}
