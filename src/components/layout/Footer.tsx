import Link from "next/link";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "Men", href: "/categories/men" },
      { label: "Women", href: "/categories/women" },
      { label: "Kids", href: "/categories/kids" },
      { label: "Offers", href: "/offers" },
    ],
  },
  {
    title: "Demo",
    links: [
      { label: "All products", href: "/products" },
      { label: "Cart", href: "/cart" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Checkout", href: "/checkout" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-20 bg-ink text-white/70">
      <hr className="stitch-divider stitch-divider--light" />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2">
            <p className="font-display text-lg font-semibold text-white">StyleHub</p>
            <p className="mt-2 max-w-xs text-sm">
              Fashion, without the clutter — men&apos;s, women&apos;s, and kids&apos; styles,
              curated for easy browsing and fast checkout.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold uppercase tracking-wide text-white/40">
                {col.title}
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-marigold">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 text-xs text-white/40">
          &copy; {new Date().getFullYear()} StyleHub. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
