import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">New product</h1>
      <ProductForm
        mode="create"
        categories={categories}
        initial={{
          name: "",
          slug: "",
          description: "",
          basePrice: "",
          brand: "",
          categoryId: "",
          images: "",
        }}
      />
    </div>
  );
}
