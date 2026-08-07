import { prisma } from "@/lib/prisma";
import CategoriesManager from "@/components/admin/CategoriesManager";

export default async function AdminCategoriesPage() {
  let categories: Awaited<ReturnType<typeof prisma.category.findMany>> = [];

  try {
    categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  } catch (error) {
    console.warn("Unable to load categories for admin:", error);
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Categories</h1>
      <CategoriesManager
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          parentId: c.parentId,
        }))}
      />
    </div>
  );
}
