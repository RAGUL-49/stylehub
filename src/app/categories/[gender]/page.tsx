import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/product/ProductCard";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ gender: string }>;
}) {
  const { gender } = await params;

  const category = await prisma.category.findUnique({
    where: { slug: gender },
    include: { children: true },
  });

  if (!category) notFound();

  const subcategories = Array.isArray(category.children) ? category.children : [];
  const categoryIds = [category.id, ...subcategories.map((c) => c.id)];
  const products = await prisma.product.findMany({
    where: { categoryId: { in: categoryIds } },
    orderBy: { createdAt: "desc" },
    include: { images: { orderBy: { order: "asc" } } },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold">{category.name}</h1>

      {subcategories.length > 0 && (
        <nav className="mt-4 flex flex-wrap gap-2">
          {subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/products?category=${sub.slug}`}
              className="rounded-full border border-line px-3 py-1 text-sm hover:bg-line/50"
            >
              {sub.name}
            </Link>
          ))}
        </nav>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      {products.length === 0 && (
        <p className="mt-4 text-sm text-ink-soft">
          No products in this category yet.
        </p>
      )}
    </div>
  );
}
