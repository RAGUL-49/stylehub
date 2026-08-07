import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import WishlistList from "@/components/product/WishlistList";

export default async function WishlistPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/wishlist");

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.userId },
    include: { product: { include: { images: { orderBy: { order: "asc" } } } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Your wishlist</h1>
      <WishlistList
        items={items.map((i) => ({
          id: i.id,
          product: {
            name: i.product.name,
            slug: i.product.slug,
            basePrice: i.product.basePrice.toString(),
            brand: i.product.brand,
            images: i.product.images,
          },
        }))}
      />
    </div>
  );
}
