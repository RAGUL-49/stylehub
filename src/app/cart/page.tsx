import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CartList from "@/components/cart/CartList";

export default async function CartPage() {
  const session = await getSession();
  if (!session) return null; // middleware redirects unauthenticated requests

  const items = await prisma.cartItem.findMany({
    where: { userId: session.userId },
    include: { variant: { include: { product: { include: { images: { orderBy: { order: "asc" } } } } } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Your cart</h1>
      <CartList
        items={items.map((i) => ({
          id: i.id,
          quantity: i.quantity,
          variant: {
            size: i.variant.size,
            color: i.variant.color,
            price: i.variant.price.toString(),
            stock: i.variant.stock,
            product: {
              name: i.variant.product.name,
              slug: i.variant.product.slug,
              images: i.variant.product.images,
            },
          },
        }))}
      />
    </div>
  );
}
