import { prisma } from "@/lib/prisma";

export default async function OffersPage() {
  const coupons = await prisma.coupon.findMany({
    where: { OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
    orderBy: { code: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Offers</h1>

      {coupons.length === 0 ? (
        <p className="text-sm text-ink-soft">No active offers right now.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="rounded-lg border border-dashed border-marigold/60 bg-paper-raised p-4"
            >
              <p className="font-mono text-lg font-semibold text-ink">{c.code}</p>
              <p className="text-sm font-medium text-madder">
                {c.discountType === "PERCENT" ? `${c.value}% off` : `₹${c.value} off`}
                {c.minOrderValue ? ` on orders above ₹${c.minOrderValue}` : ""}
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                Apply this code at checkout.
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
