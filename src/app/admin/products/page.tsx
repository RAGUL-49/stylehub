import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export default async function AdminProductsPage() {
  await connection();
  let products: Array<{
    id: string;
    name: string;
    basePrice: number | string | { toString(): string };
    createdAt: Date;
    category: { name: string } | null;
    _count: { variants: number };
  }> = [];

  try {
    products = await prisma.product.findMany({
      include: { category: true, _count: { select: { variants: true } } },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.warn("Unable to load products for admin:", error);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Link
          href="/admin/products/new"
          className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          New product
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-ink-soft">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-4">Price</th>
              <th className="py-2 pr-4">Variants</th>
              <th className="py-2 pr-4" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="py-2 pr-4 font-medium">{p.name}</td>
                <td className="py-2 pr-4 text-ink-soft">{p.category?.name ?? "—"}</td>
                <td className="py-2 pr-4">{formatPrice(p.basePrice)}</td>
                <td className="py-2 pr-4">{p._count.variants}</td>
                <td className="py-2 pr-4">
                  <Link href={`/admin/products/${p.id}/edit`} className="underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <p className="py-6 text-sm text-ink-soft">No products yet.</p>
        )}
      </div>
    </div>
  );
}
