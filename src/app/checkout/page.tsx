import CheckoutForm from "@/components/checkout/CheckoutForm";

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-semibold">Demo checkout</h1>
      <p className="mb-6 text-sm text-ink-soft">
        This checkout is simulated. Do not enter real personal or payment information.
      </p>
      <CheckoutForm />
    </div>
  );
}
