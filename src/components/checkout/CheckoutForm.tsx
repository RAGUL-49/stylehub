"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatPrice } from "@/lib/format";

interface Address {
  id: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export default function CheckoutForm({
  subtotal,
  addresses,
}: {
  subtotal: number;
  addresses: Address[];
}) {
  const router = useRouter();
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? "");
  const [useNewAddress, setUseNewAddress] = useState(addresses.length === 0);
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [phone, setPhone] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);

        const body = useNewAddress
          ? { address: { line1, city, state, pincode, phone }, couponCode: couponCode || undefined }
          : { addressId, couponCode: couponCode || undefined };

        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        setSubmitting(false);

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error ?? "Could not place order");
          return;
        }

        const data = await res.json();
        router.push(`/checkout/payment?orderId=${data.orderId}`);
      }}
      className="max-w-md"
    >
      <h2 className="mb-3 text-lg font-semibold">Shipping address</h2>

      {addresses.length > 0 && (
        <div className="mb-4 space-y-2">
          {addresses.map((a) => (
            <label key={a.id} className="flex items-start gap-2 text-sm">
              <input
                type="radio"
                name="address"
                checked={!useNewAddress && addressId === a.id}
                onChange={() => {
                  setUseNewAddress(false);
                  setAddressId(a.id);
                }}
              />
              <span>
                {a.line1}, {a.city}, {a.state} {a.pincode}
              </span>
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="address"
              checked={useNewAddress}
              onChange={() => setUseNewAddress(true)}
            />
            Use a new address
          </label>
        </div>
      )}

      {useNewAddress && (
        <div className="mb-4 space-y-2">
          <input
            required
            placeholder="Address line"
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
            className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              required
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <input
              required
              placeholder="Pincode"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      <h2 className="mb-2 text-lg font-semibold">Coupon</h2>
      <input
        placeholder="Coupon code (optional)"
        value={couponCode}
        onChange={(e) => setCouponCode(e.target.value)}
        className="mb-4 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
      />

      <p className="mb-4 text-sm text-ink-soft">
        Subtotal: {formatPrice(subtotal)} — discount applied at payment step
      </p>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-marigold px-6 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Placing order..." : "Continue to payment"}
      </button>
    </form>
  );
}
