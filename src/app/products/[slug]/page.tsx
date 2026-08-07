import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import VariantSelector from "@/components/product/VariantSelector";
import ReviewForm from "@/components/product/ReviewForm";
import ProductGallery from "@/components/product/ProductGallery";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      variants: true,
      images: { orderBy: { order: "asc" } },
      reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!product) notFound();

  const session = await getSession();
  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <ProductGallery images={product.images} alt={product.name} />

        <div>
          {product.brand && (
            <p className="text-sm text-ink-soft">{product.brand}</p>
          )}
          <h1 className="text-2xl font-semibold">{product.name}</h1>
          {avgRating !== null && (
            <p className="mt-1 text-sm text-ink-soft">
              {avgRating.toFixed(1)} ★ ({product.reviews.length} review
              {product.reviews.length === 1 ? "" : "s"})
            </p>
          )}
          <p className="mt-4 text-sm text-ink-soft">
            {product.description}
          </p>

          <div className="mt-6">
            <VariantSelector
              productId={product.id}
              productSlug={slug}
              isLoggedIn={!!session}
              variants={product.variants.map((v) => ({
                id: v.id,
                size: v.size,
                color: v.color,
                price: v.price.toString(),
                stock: v.stock,
              }))}
            />
          </div>
        </div>
      </div>

      <section className="mt-16" id="reviews">
        <h2 className="mb-4 text-xl font-semibold">Reviews</h2>

        <div className="mb-8 space-y-4">
          {product.reviews.length === 0 && (
            <p className="text-sm text-ink-soft">No reviews yet.</p>
          )}
          {product.reviews.map((r) => (
            <div key={r.id} className="border-b border-line pb-4">
              <p className="text-sm font-medium">
                {r.user.name} — {r.rating} ★
              </p>
              {r.comment && (
                <p className="mt-1 text-sm text-ink-soft">{r.comment}</p>
              )}
            </div>
          ))}
        </div>

        <ReviewForm productId={product.id} isLoggedIn={!!session} />
      </section>
    </div>
  );
}
