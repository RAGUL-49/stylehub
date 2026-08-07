import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { z } from "zod";

const variantUpdateSchema = z.object({
  size: z.string().min(1).max(20),
  color: z.string().min(1).max(40),
  price: z.number().positive(),
  stock: z.number().int().min(0),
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
  const parsed = variantUpdateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const variant = await prisma.productVariant.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ variant });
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
    await prisma.productVariant.delete({ where: { id } });
  } catch {
    return NextResponse.json(
      { error: "Can't delete a variant that has existing orders" },
      { status: 409 }
    );
  }
  return NextResponse.json({ ok: true });
}
