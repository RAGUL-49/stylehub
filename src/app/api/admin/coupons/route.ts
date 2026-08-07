import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { z } from "zod";

const couponSchema = z.object({
  code: z.string().min(2).max(40),
  discountType: z.enum(["FLAT", "PERCENT"]),
  value: z.number().positive(),
  minOrderValue: z.number().nonnegative().optional(),
  expiresAt: z.string().optional(),
  usageLimit: z.number().int().positive().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = couponSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { code, expiresAt, ...rest } = parsed.data;
  const upperCode = code.toUpperCase();

  const existing = await prisma.coupon.findUnique({ where: { code: upperCode } });
  if (existing) {
    return NextResponse.json({ error: "A coupon with this code already exists" }, { status: 409 });
  }

  const coupon = await prisma.coupon.create({
    data: {
      ...rest,
      code: upperCode,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
    },
  });
  return NextResponse.json({ coupon });
}
