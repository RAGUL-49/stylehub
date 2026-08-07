import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import OrderStatusForm from "@/components/admin/OrderStatusForm";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: true,
      address: true,
      payment: true,
      coupon: true,
      items: { include: { variant: { include: { product: true } } } },
    },
  });

  if (!order) notFound();

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">Order #{order.id.slice(-8).toUpperCase()}</h1>
      <p className="mb-6 text-sm text-ink-soft">
        Placed {order.createdAt.toLocaleString()} by {order.user.name} ({order.user.email})
      </p>

      <div className="mb-8">
        <OrderStatusForm orderId={order.id} status={order.status} />
      </div>

      <h2 className="mb-2 text-lg font-semibold">Items</h2>
      <div className="mb-8 divide-y divide-line">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center justify-between py-2 text-sm">
            <span>
              {item.variant.product.name} ({item.variant.size}/{item.variant.color}) × {item.quantity}
            </span>
            <span>{formatPrice(Number(item.priceAtPurchase) * item.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <h2 className="mb-2 text-lg font-semibold">Shipping address</h2>
          <p className="text-sm text-ink-soft">
            {order.address.line1}
            {order.address.line2 ? `, ${order.address.line2}` : ""}
            <br />
            {order.address.city}, {order.address.state} {order.address.pincode}
            <br />
            {order.address.phone}
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-lg font-semibold">Payment</h2>
          <p className="text-sm text-ink-soft">
            Status: {order.payment?.status ?? "—"}
            <br />
            Total: {formatPrice(order.totalAmount)}
            {order.coupon && (
              <>
                <br />
                Coupon: {order.coupon.code}
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
