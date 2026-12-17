import Link from "next/link";

export default function DemoInfoPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="mb-3 text-2xl font-semibold">Not part of this demo</h1>
      <p className="mb-6 text-sm text-ink-soft">
        Accounts, order history, and admin tools require a database and are disabled in this proof of concept.
        The shopping cart and wishlist are stored locally in this browser.
      </p>
      <Link href="/products" className="underline">Browse the demo catalog</Link>
    </div>
  );
}
