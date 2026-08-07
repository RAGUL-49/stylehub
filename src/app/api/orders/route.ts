import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getRazorpay } from "@/lib/razorpay";
import { z } from "zod";

const addressSchema = z.object({
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().min(4),
  phone: z.string().min(7),
});

const orderSchema = z.object({
  addressId: z.string().optional(),
  address: addressSchema.optional(),
  couponCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = orderSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { addressId, address, couponCode } = parsed.data;

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.userId },
    include: { variant: true },
  });
  if (cartItems.length === 0) {
    return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  }

  let resolvedAddressId = addressId;
  if (!resolvedAddressId) {
    if (!address) {
      return NextResponse.json({ error: "Address is required" }, { status: 400 });
    }
    const created = await prisma.address.create({
      data: { ...address, userId: session.userId },
    });
    resolvedAddressId = created.id;
  } else {
    const existing = await prisma.address.findUnique({ where: { id: resolvedAddressId } });
    if (!existing || existing.userId !== session.userId) {
      return NextResponse.json({ error: "Invalid address" }, { status: 400 });
    }
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.variant.price) * item.quantity,
    0
  );

  let coupon = null;
  let discount = 0;
  if (couponCode) {
    coupon = await prisma.coupon.findUnique({ where: { code: couponCode.toUpperCase() } });
    if (!coupon || (coupon.expiresAt && coupon.expiresAt < new Date())) {
      return NextResponse.json({ error: "Coupon is invalid or expired" }, { status: 400 });
    }
    if (coupon.minOrderValue && subtotal < Number(coupon.minOrderValue)) {
      return NextResponse.json(
        { error: `Coupon requires a minimum order of ₹${coupon.minOrderValue}` },
        { status: 400 }
      );
    }
    discount =
      coupon.discountType === "PERCENT"
        ? (subtotal * Number(coupon.value)) / 100
        : Number(coupon.value);
  }

  const total = Math.max(subtotal - discount, 0);

  const order = await prisma.order.create({
    data: {
      userId: session.userId,
      addressId: resolvedAddressId,
      couponId: coupon?.id,
      totalAmount: total,
      items: {
        create: cartItems.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
          priceAtPurchase: item.variant.price,
        })),
      },
    },
  });

  const razorpayOrder = await getRazorpay().orders.create({
    amount: Math.round(total * 100),
    currency: "INR",
    receipt: order.id,
  });

  await prisma.payment.create({
    data: {
      orderId: order.id,
      razorpayOrderId: razorpayOrder.id,
      amount: total,
      status: "CREATED",
    },
  });

  return NextResponse.json({
    orderId: order.id,
    razorpayOrderId: razorpayOrder.id,
    amount: total,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
}
