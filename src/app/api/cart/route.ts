import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.cartItem.findMany({
    where: { userId: session.userId },
    include: { variant: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { variantId, quantity = 1 } = await req.json();
  if (!variantId) {
    return NextResponse.json({ error: "variantId is required" }, { status: 400 });
  }

  const item = await prisma.cartItem.upsert({
    where: { userId_variantId: { userId: session.userId, variantId } },
    update: { quantity: { increment: quantity } },
    create: { userId: session.userId, variantId, quantity },
    include: { variant: { include: { product: true } } },
  });

  return NextResponse.json({ item });
}
