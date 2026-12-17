import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export default async function AdminDashboardPage() {
  await connection();
  let productCount = 0;
  let orderCount = 0;
  let userCount = 0;
  let pendingOrders = 0;
  let paidRevenue = 0;

  try {
    const [products, orders, users, revenueResult, pending] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.user.count(),
      prisma.order.aggregate({ where: { status: "PAID" }, _sum: { totalAmount: true } }).catch(() => ({ _sum: { totalAmount: 0 } })),
      prisma.order.count({ where: { status: "PENDING" } }),
    ]);

    productCount = products;
    orderCount = orders;
    userCount = users;
    pendingOrders = pending;
    paidRevenue = Number(revenueResult?._sum?.totalAmount ?? 0);
  } catch (error) {
    console.warn("Unable to load admin dashboard stats:", error);
  }

  const stats = [
    { label: "Products", value: productCount },
    { label: "Orders", value: orderCount },
    { label: "Users", value: userCount },
    { label: "Pending orders", value: pendingOrders },
    { label: "Revenue (paid)", value: formatPrice(paidRevenue) },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      <div className="mb-6 rounded border border-line/80 bg-paper-raised p-4 text-sm text-ink-soft">
        Use the demo admin account to manage products, categories, orders, and coupons.
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-line p-4">
            <p className="text-xs text-ink-soft">{s.label}</p>
            <p className="mt-1 text-2xl font-semibold">{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
