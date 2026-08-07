import { prisma } from "@/lib/prisma";
import CouponsManager from "@/components/admin/CouponsManager";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { code: "asc" } });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Coupons</h1>
      <CouponsManager
        coupons={coupons.map((c) => ({
          id: c.id,
          code: c.code,
          discountType: c.discountType,
          value: c.value.toString(),
          minOrderValue: c.minOrderValue?.toString() ?? null,
          expiresAt: c.expiresAt?.toISOString() ?? null,
          usageLimit: c.usageLimit,
        }))}
      />
    </div>
  );
}
