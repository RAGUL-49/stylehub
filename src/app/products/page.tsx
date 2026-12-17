import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import { DEMO_PRODUCTS } from "@/lib/demo-data";

const SIZES = ["S", "M", "L", "XL"];
const COLORS = ["White", "Blue", "Red", "Green", "Yellow", "Black"];

interface SearchParams {
  q?: string;
  category?: string;
  size?: string;
  color?: string;
  minPrice?: string;
  maxPrice?: string;
}

function buildQueryString(params: SearchParams, overrides: SearchParams) {
  const merged = { ...params, ...overrides };
  const usp = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value) usp.set(key, value);
  }
  const qs = usp.toString();
  return qs ? `/products?${qs}` : "/products";
}

export default async function ProductListPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { q, category, size, color, minPrice, maxPrice } = params;

  const query = q?.trim().toLowerCase();
  const min = minPrice ? Number.parseFloat(minPrice) : undefined;
  const max = maxPrice ? Number.parseFloat(maxPrice) : undefined;
  const products = DEMO_PRODUCTS.filter((product) => {
    const matchesQuery =
      !query ||
      [product.name, product.description, product.brand ?? ""].some((value) =>
        value.toLowerCase().includes(query)
      );
    const matchesCategory =
      !category ||
      product.categorySlug === category ||
      product.subcategorySlug === category;
    const matchesPrice =
      (!Number.isFinite(min) || min === undefined || product.basePrice >= min) &&
      (!Number.isFinite(max) || max === undefined || product.basePrice <= max);
    const matchesVariant = product.variants.some(
      (variant) =>
        (!size || variant.size === size) && (!color || variant.color === color)
    );
    return matchesQuery && matchesCategory && matchesPrice && matchesVariant;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold">
        {q ? `Results for "${q}"` : "All products"}
      </h1>

      <div className="mt-6 flex flex-col gap-8 sm:flex-row">
        <aside className="w-full shrink-0 sm:w-48">
          <h2 className="mb-2 text-sm font-semibold">Size</h2>
          <ul className="mb-6 flex flex-wrap gap-2 text-sm">
            {SIZES.map((s) => (
              <li key={s}>
                <Link
                  href={buildQueryString(params, { size: size === s ? "" : s })}
                  className={`rounded-full border px-3 py-1 ${size === s
                    ? "border-ink bg-ink text-white"
                    : "border-line"
                    }`}
                >
                  {s}
                </Link>
              </li>
            ))}
          </ul>

          <h2 className="mb-2 text-sm font-semibold">Color</h2>
          <ul className="mb-6 flex flex-wrap gap-2 text-sm">
            {COLORS.map((c) => (
              <li key={c}>
                <Link
                  href={buildQueryString(params, { color: color === c ? "" : c })}
                  className={`rounded-full border px-3 py-1 ${color === c
                    ? "border-ink bg-ink text-white"
                    : "border-line"
                    }`}
                >
                  {c}
                </Link>
              </li>
            ))}
          </ul>

          <h2 className="mb-2 text-sm font-semibold">Category</h2>
          <ul className="mb-6 flex flex-col gap-1 text-sm">
            {["men", "women", "kids"].map((c) => (
              <li key={c}>
                <Link
                  href={buildQueryString(params, { category: category === c ? "" : c })}
                  className={category === c ? "font-semibold underline" : "hover:underline"}
                >
                  {c[0].toUpperCase() + c.slice(1)}
                </Link>
              </li>
            ))}
          </ul>

          {(size || color || category || minPrice || maxPrice) && (
            <Link href={buildQueryString({ q }, {})} className="text-sm text-ink-soft hover:underline">
              Clear filters
            </Link>
          )}
        </aside>

        <div className="flex-1">
          {products.length === 0 ? (
            <p className="text-sm text-ink-soft">No products match your filters.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
