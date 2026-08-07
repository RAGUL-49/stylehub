import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Orders</h1>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-ink-soft">
              <th className="py-2 pr-4">Order</th>
              <th className="py-2 pr-4">Customer</th>
              <th className="py-2 pr-4">Total</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="py-2 pr-4">
                  <Link href={`/admin/orders/${o.id}`} className="underline">
                    #{o.id.slice(-8).toUpperCase()}
                  </Link>
                </td>
                <td className="py-2 pr-4">
                  {o.user.name} <span className="text-ink-soft">({o.user.email})</span>
                </td>
                <td className="py-2 pr-4">{formatPrice(o.totalAmount)}</td>
                <td className="py-2 pr-4">{o.status}</td>
                <td className="py-2 pr-4 text-ink-soft">
                  {o.createdAt.toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="py-6 text-sm text-ink-soft">No orders yet.</p>
        )}
      </div>
    </div>
  );
}
