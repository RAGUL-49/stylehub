import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SearchBar from "./SearchBar";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const session = await getSession();

  let cartCount = 0;
  let wishlistCount = 0;
  if (session) {
    [cartCount, wishlistCount] = await Promise.all([
      prisma.cartItem.count({ where: { userId: session.userId } }),
      prisma.wishlistItem.count({ where: { userId: session.userId } }),
    ]);
  }

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-5 px-4 py-4">
        <Link
          href="/"
          className="font-display text-xl font-semibold tracking-tight text-ink"
        >
          StyleHub
        </Link>

        <nav className="flex items-center gap-5 text-sm text-ink-soft">
          <Link href="/categories/men" className="transition-colors hover:text-ink">Men</Link>
          <Link href="/categories/women" className="transition-colors hover:text-ink">Women</Link>
          <Link href="/categories/kids" className="transition-colors hover:text-ink">Kids</Link>
          <Link href="/offers" className="transition-colors hover:text-madder">Offers</Link>
        </nav>

        <div className="flex-1" />

        <SearchBar />

        <nav className="flex items-center gap-4 text-sm text-ink-soft">
          <Link
            href="/wishlist"
            className="relative flex items-center transition-colors hover:text-ink"
            aria-label={`Wishlist${wishlistCount > 0 ? `, ${wishlistCount} items` : ""}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 20.5s-7.6-4.6-10-9.3C.6 8.1 2 4.8 5.2 4c2-.5 3.9.3 5.1 2 .8 1.1.9 1.3 1.7 2.4.8-1.1.9-1.3 1.7-2.4 1.2-1.7 3.1-2.5 5.1-2 3.2.8 4.6 4.1 3.2 7.2-2.4 4.7-10 9.3-10 9.3Z" />
            </svg>
            {wishlistCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-madder px-1 text-[10px] font-semibold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>
          <Link
            href="/cart"
            className="relative flex items-center transition-colors hover:text-ink"
            aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 5h2l2.4 12.1a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.6L21 8H6.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="10" cy="21" r="1.4" />
              <circle cx="17" cy="21" r="1.4" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-marigold px-1 text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          {session ? (
            <>
              {session.role === "ADMIN" && (
                <Link href="/admin" className="transition-colors hover:text-ink">Admin</Link>
              )}
              <Link href="/profile" className="transition-colors hover:text-ink">Profile</Link>
              <LogoutButton />
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-ink px-4 py-1.5 text-white transition-opacity hover:opacity-90"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
      <hr className="stitch-divider" />
    </header>
  );
}
