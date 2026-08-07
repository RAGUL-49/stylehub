import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { z } from "zod";

const couponUpdateSchema = z.object({
  discountType: z.enum(["FLAT", "PERCENT"]),
  value: z.number().positive(),
  minOrderValue: z.number().nonnegative().optional(),
  expiresAt: z.string().optional(),
  usageLimit: z.number().int().positive().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const parsed = couponUpdateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { expiresAt, ...rest } = parsed.data;
  const coupon = await prisma.coupon.update({
    where: { id },
    data: { ...rest, expiresAt: expiresAt ? new Date(expiresAt) : null },
  });
  return NextResponse.json({ coupon });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  try {
    await prisma.coupon.delete({ where: { id } });
  } catch {
    return NextResponse.json(
      { error: "Can't delete a coupon that's been used on existing orders" },
      { status: 409 }
    );
  }
  return NextResponse.json({ ok: true });
}
