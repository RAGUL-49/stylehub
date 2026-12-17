import Link from "next/link";

export default function DemoPaymentPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-4 text-2xl font-semibold">Payments are disabled</h1>
      <p className="mb-6 text-sm text-ink-soft">
        This proof of concept does not connect to a payment provider.
      </p>
      <Link href="/checkout" className="underline">Return to demo checkout</Link>
    </div>
  );
}
