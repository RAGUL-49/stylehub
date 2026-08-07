"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export interface VariantRow {
  id: string;
  size: string;
  color: string;
  sku: string;
  price: string;
  stock: number;
}

function VariantEditRow({ variant }: { variant: VariantRow }) {
  const router = useRouter();
  const [size, setSize] = useState(variant.size);
  const [color, setColor] = useState(variant.color);
  const [price, setPrice] = useState(variant.price);
  const [stock, setStock] = useState(String(variant.stock));
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setError(null);
    const res = await fetch(`/api/admin/variants/${variant.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ size, color, price: parseFloat(price), stock: parseInt(stock, 10) }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not save");
      return;
    }
    router.refresh();
  }

  async function remove() {
    setError(null);
    const res = await fetch(`/api/admin/variants/${variant.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not delete");
      return;
    }
    router.refresh();
  }

  return (
    <tr className="border-b border-line">
      <td className="py-1.5 pr-2">
        <input
          value={size}
          onChange={(e) => setSize(e.target.value)}
          className="w-16 rounded border border-line bg-transparent px-2 py-1 text-sm"
        />
      </td>
      <td className="py-1.5 pr-2">
        <input
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="w-24 rounded border border-line bg-transparent px-2 py-1 text-sm"
        />
      </td>
      <td className="py-1.5 pr-2 text-ink-soft">{variant.sku}</td>
      <td className="py-1.5 pr-2">
        <input
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-24 rounded border border-line bg-transparent px-2 py-1 text-sm"
        />
      </td>
      <td className="py-1.5 pr-2">
        <input
          type="number"
          min="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="w-20 rounded border border-line bg-transparent px-2 py-1 text-sm"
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

export default function VariantsManager({
  productId,
  variants,
}: {
  productId: string;
  variants: VariantRow[];
}) {
  const router = useRouter();
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function addVariant(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await fetch(`/api/admin/products/${productId}/variants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        size,
        color,
        sku,
        price: parseFloat(price),
        stock: parseInt(stock, 10),
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not add variant");
      return;
    }
    setSize("");
    setColor("");
    setSku("");
    setPrice("");
    setStock("0");
    router.refresh();
  }

  return (
    <div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-ink-soft">
            <th className="py-1.5 pr-2">Size</th>
            <th className="py-1.5 pr-2">Color</th>
            <th className="py-1.5 pr-2">SKU</th>
            <th className="py-1.5 pr-2">Price</th>
            <th className="py-1.5 pr-2">Stock</th>
            <th className="py-1.5 pr-2" />
          </tr>
        </thead>
        <tbody>
          {variants.map((v) => (
            <VariantEditRow key={v.id} variant={v} />
          ))}
        </tbody>
      </table>

      {variants.length === 0 && (
        <p className="mt-2 text-sm text-ink-soft">No variants yet.</p>
      )}

      <form onSubmit={addVariant} className="mt-4 flex flex-wrap items-end gap-2">
        <div>
          <label className="block text-xs text-ink-soft">Size</label>
          <input
            required
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="w-16 rounded border border-line bg-transparent px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-soft">Color</label>
          <input
            required
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-24 rounded border border-line bg-transparent px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-soft">SKU</label>
          <input
            required
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="w-32 rounded border border-line bg-transparent px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-soft">Price</label>
          <input
            required
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-24 rounded border border-line bg-transparent px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-soft">Stock</label>
          <input
            required
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-20 rounded border border-line bg-transparent px-2 py-1 text-sm"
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
