import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";
import VariantsManager from "@/components/admin/VariantsManager";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { variants: true, images: { orderBy: { order: "asc" } } },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!product) notFound();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Edit product</h1>
        <DeleteProductButton productId={product.id} />
      </div>

      <ProductForm
        mode="edit"
        productId={product.id}
        categories={categories}
        initial={{
          name: product.name,
          description: product.description,
          basePrice: product.basePrice.toString(),
          brand: product.brand ?? "",
          categoryId: product.categoryId,
          images: product.images.map((image) => image.url).join("\n"),
        }}
      />

      <h2 className="mb-3 mt-10 text-lg font-semibold">Variants</h2>
      <VariantsManager
        productId={product.id}
        variants={product.variants.map((v) => ({
          id: v.id,
          size: v.size,
          color: v.color,
          sku: v.sku,
          price: v.price.toString(),
          stock: v.stock,
        }))}
      />
    </div>
  );
}
