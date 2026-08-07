"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export interface CouponRow {
  id: string;
  code: string;
  discountType: "FLAT" | "PERCENT";
  value: string;
  minOrderValue: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
}

function CouponRowItem({ coupon }: { coupon: CouponRow }) {
  const router = useRouter();
  const [discountType, setDiscountType] = useState(coupon.discountType);
  const [value, setValue] = useState(coupon.value);
  const [minOrderValue, setMinOrderValue] = useState(coupon.minOrderValue ?? "");
  const [expiresAt, setExpiresAt] = useState(coupon.expiresAt ?? "");
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setError(null);
    const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        discountType,
        value: parseFloat(value),
        minOrderValue: minOrderValue ? parseFloat(minOrderValue) : undefined,
        expiresAt: expiresAt || undefined,
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not save");
      return;
    }
    router.refresh();
  }

  async function remove() {
    if (!confirm(`Delete coupon "${coupon.code}"?`)) return;
    setError(null);
    const res = await fetch(`/api/admin/coupons/${coupon.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not delete");
      return;
    }
    router.refresh();
  }

  return (
    <tr className="border-b border-line">
      <td className="py-1.5 pr-2 font-mono">{coupon.code}</td>
      <td className="py-1.5 pr-2">
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as "FLAT" | "PERCENT")}
          className="rounded border border-line bg-transparent px-2 py-1 text-sm"
        >
          <option value="PERCENT">%</option>
          <option value="FLAT">₹ flat</option>
        </select>
      </td>
      <td className="py-1.5 pr-2">
        <input
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-20 rounded border border-line bg-transparent px-2 py-1 text-sm"
        />
      </td>
      <td className="py-1.5 pr-2">
        <input
          type="number"
          min="0"
          step="0.01"
          value={minOrderValue}
          onChange={(e) => setMinOrderValue(e.target.value)}
          placeholder="none"
          className="w-24 rounded border border-line bg-transparent px-2 py-1 text-sm"
        />
      </td>
      <td className="py-1.5 pr-2">
        <input
          type="date"
          value={expiresAt ? expiresAt.slice(0, 10) : ""}
          onChange={(e) => setExpiresAt(e.target.value)}
          className="rounded border border-line bg-transparent px-2 py-1 text-sm"
        />
      </td>
      <td className="py-1.5 pr-2">
        <button onClick={save} className="mr-3 text-sm underline">
          Save
        </button>
        <button onClick={remove} className="text-sm text-red-600 underline">
          Delete
        </button>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </td>
    </tr>
  );
}

export default function CouponsManager({ coupons }: { coupons: CouponRow[] }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"FLAT" | "PERCENT">("PERCENT");
  const [value, setValue] = useState("");
  const [minOrderValue, setMinOrderValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function addCoupon(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        discountType,
        value: parseFloat(value),
        minOrderValue: minOrderValue ? parseFloat(minOrderValue) : undefined,
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not add coupon");
      return;
    }
    setCode("");
    setValue("");
    setMinOrderValue("");
    router.refresh();
  }

  return (
    <div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-ink-soft">
            <th className="py-1.5 pr-2">Code</th>
            <th className="py-1.5 pr-2">Type</th>
            <th className="py-1.5 pr-2">Value</th>
            <th className="py-1.5 pr-2">Min order</th>
            <th className="py-1.5 pr-2">Expires</th>
            <th className="py-1.5 pr-2" />
          </tr>
        </thead>
        <tbody>
          {coupons.map((c) => (
            <CouponRowItem key={c.id} coupon={c} />
          ))}
        </tbody>
      </table>

      {coupons.length === 0 && (
        <p className="mt-2 text-sm text-ink-soft">No coupons yet.</p>
      )}

      <form onSubmit={addCoupon} className="mt-4 flex flex-wrap items-end gap-2">
        <div>
          <label className="block text-xs text-ink-soft">Code</label>
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-28 rounded border border-line bg-transparent px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-soft">Type</label>
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as "FLAT" | "PERCENT")}
            className="rounded border border-line bg-transparent px-2 py-1 text-sm"
          >
            <option value="PERCENT">%</option>
            <option value="FLAT">₹ flat</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-ink-soft">Value</label>
          <input
            required
            type="number"
            min="0"
            step="0.01"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-20 rounded border border-line bg-transparent px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-soft">Min order (optional)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={minOrderValue}
            onChange={(e) => setMinOrderValue(e.target.value)}
            className="w-24 rounded border border-line bg-transparent px-2 py-1 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
        >
          Add
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
