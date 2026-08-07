import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export default async function CheckoutPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/checkout");

  const [cartItems, addresses] = await Promise.all([
    prisma.cartItem.findMany({
      where: { userId: session.userId },
      include: { variant: true },
    }),
    prisma.address.findMany({ where: { userId: session.userId } }),
  ]);

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-sm text-ink-soft">
          Your cart is empty. <Link href="/products" className="underline">Browse products</Link>.
        </p>
      </div>
    );
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.variant.price) * item.quantity,
    0
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Checkout</h1>
      <CheckoutForm
        subtotal={subtotal}
        addresses={addresses.map((a) => ({
          id: a.id,
          line1: a.line1,
          city: a.city,
          state: a.state,
          pincode: a.pincode,
        }))}
      />
    </div>
  );
}
