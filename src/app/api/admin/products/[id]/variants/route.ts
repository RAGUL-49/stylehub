import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { z } from "zod";

const variantSchema = z.object({
  size: z.string().min(1).max(20),
  color: z.string().min(1).max(40),
  sku: z.string().min(1).max(80),
  price: z.number().positive(),
  stock: z.number().int().min(0),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: productId } = await params;
  const parsed = variantSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const existingSku = await prisma.productVariant.findUnique({
    where: { sku: parsed.data.sku },
  });
  if (existingSku) {
    return NextResponse.json({ error: "A variant with this SKU already exists" }, { status: 409 });
  }

  const variant = await prisma.productVariant.create({
    data: { ...parsed.data, productId },
  });
  return NextResponse.json({ variant });
}
