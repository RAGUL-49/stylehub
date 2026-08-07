"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteProductButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    setError(null);
    const res = await fetch(`/api/admin/products/${productId}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not delete product");
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <div>
      <button onClick={remove} className="text-sm text-red-600 underline">
        Delete product
      </button>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
