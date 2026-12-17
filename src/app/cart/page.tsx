import CartList from "@/components/cart/CartList";

export default function CartPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Your cart</h1>
      <CartList />
    </div>
  );
}
