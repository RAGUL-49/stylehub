"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
}

function CategoryRowItem({ category, categories }: { category: CategoryRow; categories: CategoryRow[] }) {
  const router = useRouter();
  const [name, setName] = useState(category.name);
  const [error, setError] = useState<string | null>(null);
  const parent = categories.find((c) => c.id === category.parentId);

  async function save() {
    setError(null);
    const res = await fetch(`/api/admin/categories/${category.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not save");
      return;
    }
    router.refresh();
  }

  async function remove() {
    if (!confirm(`Delete "${category.name}"?`)) return;
    setError(null);
    const res = await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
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
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-40 rounded border border-line bg-transparent px-2 py-1 text-sm"
        />
      </td>
      <td className="py-1.5 pr-2 text-ink-soft">{category.slug}</td>
      <td className="py-1.5 pr-2 text-ink-soft">{parent?.name ?? "—"}</td>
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

export default function CategoriesManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [parentId, setParentId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, parentId: parentId || undefined }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not add category");
      return;
    }
    setName("");
    setSlug("");
    setParentId("");
    router.refresh();
  }

  return (
    <div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-ink-soft">
            <th className="py-1.5 pr-2">Name</th>
            <th className="py-1.5 pr-2">Slug</th>
            <th className="py-1.5 pr-2">Parent</th>
            <th className="py-1.5 pr-2" />
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <CategoryRowItem key={c.id} category={c} categories={categories} />
          ))}
        </tbody>
      </table>

      <form onSubmit={addCategory} className="mt-4 flex flex-wrap items-end gap-2">
        <div>
          <label className="block text-xs text-ink-soft">Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-32 rounded border border-line bg-transparent px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-soft">Slug</label>
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-32 rounded border border-line bg-transparent px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-soft">Parent (optional)</label>
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-40 rounded border border-line bg-transparent px-2 py-1 text-sm"
          >
            <option value="">None (top-level)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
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
