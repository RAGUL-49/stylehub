import { notFound } from "next/navigation";
import VariantSelector from "@/components/product/VariantSelector";
import ReviewForm from "@/components/product/ReviewForm";
import ProductGallery from "@/components/product/ProductGallery";
import { DEMO_PRODUCTS } from "@/lib/demo-data";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = DEMO_PRODUCTS.find((item) => item.slug === slug);

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <ProductGallery images={product.images} alt={product.name} />

        <div>
          {product.brand && (
            <p className="text-sm text-ink-soft">{product.brand}</p>
          )}
          <h1 className="text-2xl font-semibold">{product.name}</h1>
          <p className="mt-4 text-sm text-ink-soft">
            {product.description}
          </p>

          <div className="mt-6">
            <VariantSelector
              productSlug={slug}
              variants={product.variants}
            />
          </div>
        </div>
      </div>

      <section className="mt-16" id="reviews">
        <h2 className="mb-4 text-xl font-semibold">Reviews</h2>
        <p className="mb-8 text-sm text-ink-soft">
          Product reviews are disabled in this demo.
        </p>
        <ReviewForm />
      </section>
    </div>
  );
}
