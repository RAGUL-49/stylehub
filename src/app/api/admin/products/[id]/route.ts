import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { z } from "zod";

const productUpdateSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(1).max(2000),
  basePrice: z.number().positive(),
  brand: z.string().max(120).optional(),
  categoryId: z.string().min(1),
  images: z.array(z.string().url()).max(10).default([]),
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
  const parsed = productUpdateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { images, ...productBase } = parsed.data;
  const product = await prisma.product.update({
    where: { id },
    data: {
      ...productBase,
      images: {
        deleteMany: {},
        create: images.map((url, i) => ({ url, order: i }))
      }
    }
  });
  return NextResponse.json({ product });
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
    await prisma.product.delete({ where: { id } });
  } catch {
    return NextResponse.json(
      { error: "Can't delete a product that has existing orders" },
      { status: 409 }
    );
  }
  return NextResponse.json({ ok: true });
}
