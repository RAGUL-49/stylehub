import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export default async function OrdersPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Your orders</h1>

      {orders.length === 0 ? (
        <p className="text-sm text-ink-soft">
          No orders yet. <Link href="/products" className="underline">Start shopping</Link>.
        </p>
      ) : (
        <div className="divide-y divide-line">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}/tracking`}
              className="flex items-center justify-between py-4 text-sm hover:underline"
            >
              <span>
                #{order.id.slice(-8).toUpperCase()} — {order.createdAt.toLocaleDateString()}
              </span>
              <span>
                {formatPrice(order.totalAmount)} · {order.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
