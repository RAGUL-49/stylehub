import { notFound } from "next/navigation";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from "@/lib/demo-data";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ gender: string }>;
}) {
  const { gender } = await params;

  const category = DEMO_CATEGORIES.find((item) => item.slug === gender);

  if (!category) notFound();

  const subcategories = category.children;
  const products = DEMO_PRODUCTS.filter(
    (product) => product.categorySlug === category.slug
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold">{category.name}</h1>

      {subcategories.length > 0 && (
        <nav className="mt-4 flex flex-wrap gap-2">
          {subcategories.map((sub) => (
            <Link
              key={sub.slug}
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
