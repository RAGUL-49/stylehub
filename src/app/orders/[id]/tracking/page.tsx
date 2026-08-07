import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

const STEPS = ["PENDING", "PAID", "SHIPPED", "DELIVERED"] as const;

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) return null; // middleware redirects unauthenticated requests

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { variant: { include: { product: true } } } }, address: true },
  });
  if (!order || order.userId !== session.userId) notFound();

  const currentIndex = order.status === "CANCELLED" ? -1 : STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-semibold">
        Order #{order.id.slice(-8).toUpperCase()}
      </h1>
      <p className="mb-8 text-sm text-ink-soft">
        Placed on {order.createdAt.toLocaleDateString()}
      </p>

      {order.status === "CANCELLED" ? (
        <p className="mb-8 text-sm text-red-600">This order was cancelled.</p>
      ) : (
        <ol className="mb-8 flex justify-between text-xs">
          {STEPS.map((step, i) => (
            <li key={step} className="flex-1 text-center">
              <div
                className={`mx-auto mb-1 h-2.5 w-2.5 rounded-full ${
                  i <= currentIndex ? "bg-ink" : "bg-ink/15"
                }`}
              />
              {step[0] + step.slice(1).toLowerCase()}
            </li>
          ))}
        </ol>
      )}

      <div className="mb-6 divide-y divide-line">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center justify-between py-3 text-sm">
            <span>
              {item.variant.product.name} ({item.variant.size}/{item.variant.color}) × {item.quantity}
            </span>
            <span>{formatPrice(Number(item.priceAtPurchase) * item.quantity)}</span>
          </div>
        ))}
      </div>

      <p className="mb-1 text-sm font-semibold">Total: {formatPrice(order.totalAmount)}</p>
      <p className="text-sm text-ink-soft">
        Shipping to {order.address.line1}, {order.address.city}, {order.address.state}{" "}
        {order.address.pincode}
      </p>
    </div>
  );
}
