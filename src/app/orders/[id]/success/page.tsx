import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) return null; // middleware redirects unauthenticated requests

  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.userId !== session.userId) notFound();

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-2 text-2xl font-semibold">
        {order.status === "PAID" ? "Order placed!" : "Order received"}
      </h1>
      <p className="mb-6 text-ink-soft">
        Order #{order.id.slice(-8).toUpperCase()} — {formatPrice(order.totalAmount)}
      </p>
      <div className="flex justify-center gap-4 text-sm">
        <Link href={`/orders/${order.id}/tracking`} className="underline">
          Track order
        </Link>
        <Link href="/products" className="underline">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
