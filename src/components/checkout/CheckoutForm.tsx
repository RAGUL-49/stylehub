"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { DEMO_COUPONS } from "@/lib/demo-data";
import { formatPrice } from "@/lib/format";
import { useDemoStore } from "@/components/demo/DemoStore";

interface Confirmation {
  reference: string;
  total: number;
  discount: number;
}

export default function CheckoutForm() {
  const { cartItems, clearCart, isLoaded } = useDemoStore();
  const [couponCode, setCouponCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.variant.price) * item.quantity,
    0
  );

  function placeDemoOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const code = couponCode.trim().toUpperCase();
    const coupon = code ? DEMO_COUPONS.find((item) => item.code === code) : undefined;

    if (code && !coupon) {
      setError("That demo coupon code is not valid.");
      return;
    }
    if (coupon && subtotal < coupon.minOrderValue) {
      setError(`This code requires a subtotal of at least ${formatPrice(coupon.minOrderValue)}.`);
      return;
    }

    const discount = coupon
      ? coupon.discountType === "PERCENT"
        ? Math.round((subtotal * coupon.value) / 100)
        : Math.min(subtotal, coupon.value)
      : 0;
    setConfirmation({
      reference: `DEMO-${Date.now().toString(36).toUpperCase()}`,
      total: subtotal - discount,
      discount,
    });
    clearCart();
  }

  if (!isLoaded) {
    return <p className="text-sm text-ink-soft">Loading your browser-stored cart...</p>;
  }

  if (confirmation) {
    return (
      <section className="max-w-lg rounded-xl border border-line p-6" aria-live="polite">
        <h2 className="text-xl font-semibold">Demo order complete</h2>
        <p className="mt-2 text-sm text-ink-soft">
          This is a local simulation only. No order was submitted and no payment was processed.
        </p>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Demo reference</dt>
            <dd className="font-mono">{confirmation.reference}</dd>
          </div>
          {confirmation.discount > 0 && (
            <div className="flex justify-between">
              <dt>Demo discount</dt>
              <dd>-{formatPrice(confirmation.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between font-semibold">
            <dt>Simulated total</dt>
            <dd>{formatPrice(confirmation.total)}</dd>
          </div>
        </dl>
        <Link href="/products" className="mt-6 inline-block text-sm underline">
          Continue shopping
        </Link>
      </section>
    );
  }

  if (cartItems.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        Your cart is empty. <Link href="/products" className="underline">Browse products</Link>.
      </p>
    );
  }

  return (
    <form onSubmit={placeDemoOrder} className="max-w-md">
      <h2 className="mb-3 text-lg font-semibold">Demo shipping details</h2>
      <p className="mb-4 text-xs text-ink-faint">
        Use fictional details only. Information entered here is not saved.
      </p>
      <div className="mb-5 space-y-2">
        <input
          required
          autoComplete="off"
          placeholder="Name (fictional)"
          className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
        />
        <input
          required
          autoComplete="off"
          placeholder="Address (fictional)"
          className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <input
            required
            autoComplete="off"
            placeholder="City"
            className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
          />
          <input
            required
            autoComplete="off"
            placeholder="Postal code"
            className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
          />
        </div>
      </div>

      <label htmlFor="demo-coupon" className="mb-2 block text-sm font-medium">
        Demo coupon (optional)
      </label>
      <input
        id="demo-coupon"
        value={couponCode}
        onChange={(event) => setCouponCode(event.target.value)}
        placeholder="WELCOME10"
        className="mb-4 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
      />
      <p className="mb-4 text-sm text-ink-soft">
        Subtotal: {formatPrice(subtotal)}
      </p>
      {error && <p className="mb-4 text-sm text-red-600" role="alert">{error}</p>}

      <button
        type="submit"
        className="rounded-full bg-marigold px-6 py-2.5 text-sm font-medium text-ink hover:opacity-90"
      >
        Simulate order
      </button>
    </form>
  );
}
