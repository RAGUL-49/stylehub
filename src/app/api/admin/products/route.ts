import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { z } from "zod";

const variantInputSchema = z.object({
  size: z.string().min(1).max(20),
  color: z.string().min(1).max(40),
  price: z.number().positive(),
  stock: z.number().int().min(0),
});

const productSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, hyphen-separated"),
  description: z.string().min(1).max(2000),
  basePrice: z.number().positive(),
  brand: z.string().max(120).optional(),
  categoryId: z.string().min(1),
  images: z.array(z.string().url()).max(10).default([]),
  variants: z.array(variantInputSchema).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = productSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const existing = await prisma.product.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) {
    return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
  }

  const { variants, images, ...productBase } = parsed.data;

  const product = await prisma.$transaction(async (tx) => {
    const created = await tx.product.create({
      data: {
        ...productBase,
        images: {
          create: images.map((url, i) => ({ url, order: i }))
        }
      }
    });

    if (variants && variants.length > 0) {
      const variantRows = variants.map((v) => ({
        productId: created.id,
        size: v.size,
        color: v.color,
        sku: `${parsed.data.slug}-${v.color}-${v.size}`.toUpperCase().replace(/\s+/g, "-"),
        price: v.price,
        stock: v.stock,
      }));
      await tx.productVariant.createMany({ data: variantRows });
    }

    return created;
  });

  return NextResponse.json({ product });
}
