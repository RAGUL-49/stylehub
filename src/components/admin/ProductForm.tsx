"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export interface ProductFormValues {
  name: string;
  slug?: string;
  description: string;
  basePrice: string;
  brand: string;
  categoryId: string;
  images: string;
}

interface VariantDraft {
  id: number; // local-only key
  size: string;
  color: string;
  price: string;
  stock: string;
}

let nextId = 0;

function emptyVariant(): VariantDraft {
  return { id: nextId++, size: "", color: "", price: "", stock: "0" };
}

export default function ProductForm({
  mode,
  productId,
  categories,
  initial,
}: {
  mode: "create" | "edit";
  productId?: string;
  categories: { id: string; name: string }[];
  initial: ProductFormValues;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Variant draft state — only used in create mode
  const [variants, setVariants] = useState<VariantDraft[]>([emptyVariant()]);

  function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  // ── variant helpers ──────────────────────────────────────────────────────
  function setVariantField<K extends keyof VariantDraft>(
    id: number,
    key: K,
    value: VariantDraft[K]
  ) {
    setVariants((rows) => rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  }

  function addVariantRow() {
    setVariants((rows) => [...rows, emptyVariant()]);
  }

  function removeVariantRow(id: number) {
    setVariants((rows) => rows.filter((r) => r.id !== id));
  }

  // ── validation ───────────────────────────────────────────────────────────
  function variantsValid(): boolean {
    if (mode !== "create") return true;
    return variants.some(
      (v) =>
        v.size.trim() !== "" &&
        v.color.trim() !== "" &&
        v.price !== "" &&
        parseInt(v.stock, 10) > 0
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "create" && !variantsValid()) {
      setError("Add at least one variant with size, color, price, and stock > 0.");
      return;
    }

    setSubmitting(true);

    const body: Record<string, unknown> = {
      name: values.name,
      description: values.description,
      basePrice: parseFloat(values.basePrice),
      brand: values.brand || undefined,
      categoryId: values.categoryId,
      images: values.images
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      ...(mode === "create" ? { slug: values.slug } : {}),
    };

    if (mode === "create") {
      body.variants = variants
        .filter(
          (v) =>
            v.size.trim() !== "" &&
            v.color.trim() !== "" &&
            v.price !== ""
        )
        .map((v) => ({
          size: v.size.trim(),
          color: v.color.trim(),
          price: parseFloat(v.price),
          stock: parseInt(v.stock, 10) || 0,
        }));
    }

    const res = await fetch(
      mode === "create" ? "/api/admin/products" : `/api/admin/products/${productId}`,
      {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );

    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not save product");
      return;
    }

    if (mode === "create") {
      const data = await res.json();
      router.push(`/admin/products/${data.product.id}/edit`);
    } else {
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-3">
      <div>
        <label className="block text-sm font-medium">Name</label>
        <input
          required
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          className="mt-1 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
        />
      </div>

      {mode === "create" && (
        <div>
          <label className="block text-sm font-medium">Slug</label>
          <input
            required
            value={values.slug}
            onChange={(e) => set("slug", e.target.value)}
            placeholder="e.g. classic-oxford-shirt"
            className="mt-1 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium">Description</label>
        <textarea
          required
          rows={3}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          className="mt-1 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
        />
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium">Base price (₹)</label>
          <input
            required
            type="number"
            min="0"
            step="0.01"
            value={values.basePrice}
            onChange={(e) => set("basePrice", e.target.value)}
            className="mt-1 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium">Brand</label>
          <input
            value={values.brand}
            onChange={(e) => set("brand", e.target.value)}
            className="mt-1 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Category</label>
        <select
          required
          value={values.categoryId}
          onChange={(e) => set("categoryId", e.target.value)}
          className="mt-1 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
        >
          <option value="" disabled>
            Select a category
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium">Image URLs (one per line)</label>
        <textarea
          rows={3}
          value={values.images}
          onChange={(e) => set("images", e.target.value)}
          placeholder="https://images.unsplash.com/..."
          className="mt-1 w-full rounded border border-line bg-transparent px-3 py-2 text-sm"
        />
      </div>

      {/* ── Inline Variants (create mode only) ─────────────────────────── */}
      {mode === "create" && (
        <div className="rounded border border-line p-3">
          <p className="mb-2 text-sm font-medium">
            Variants{" "}
            <span className="font-normal text-ink-soft">
              — SKU is auto-generated from slug + color + size
            </span>
          </p>

          <div className="space-y-2">
            {variants.map((v, idx) => (
              <div key={v.id} className="flex flex-wrap items-end gap-2">
                {/* Size */}
                <div>
                  {idx === 0 && (
                    <label className="block text-xs text-ink-soft">Size</label>
                  )}
                  <input
                    value={v.size}
                    onChange={(e) => setVariantField(v.id, "size", e.target.value)}
                    placeholder="M"
                    className="w-16 rounded border border-line bg-transparent px-2 py-1 text-sm"
                  />
                </div>

                {/* Color */}
                <div>
                  {idx === 0 && (
                    <label className="block text-xs text-ink-soft">Color</label>
                  )}
                  <input
                    value={v.color}
                    onChange={(e) => setVariantField(v.id, "color", e.target.value)}
                    placeholder="Black"
                    className="w-24 rounded border border-line bg-transparent px-2 py-1 text-sm"
                  />
                </div>

                {/* Price */}
                <div>
                  {idx === 0 && (
                    <label className="block text-xs text-ink-soft">Price (₹)</label>
                  )}
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={v.price}
                    onChange={(e) => setVariantField(v.id, "price", e.target.value)}
                    className="w-24 rounded border border-line bg-transparent px-2 py-1 text-sm"
                  />
                </div>

                {/* Stock */}
                <div>
                  {idx === 0 && (
                    <label className="block text-xs text-ink-soft">Stock</label>
                  )}
                  <input
                    type="number"
                    min="0"
                    value={v.stock}
                    onChange={(e) => setVariantField(v.id, "stock", e.target.value)}
                    className="w-20 rounded border border-line bg-transparent px-2 py-1 text-sm"
                  />
                </div>

                {/* Remove row */}
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeVariantRow(v.id)}
                    className="pb-1 text-xs text-red-600 underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addVariantRow}
            className="mt-2 text-xs underline"
          >
            + Add another variant
          </button>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting || (mode === "create" && !variantsValid())}
        className="rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Saving..." : mode === "create" ? "Create product" : "Save changes"}
      </button>
    </form>
  );
}
