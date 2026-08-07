"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/format";

export interface WishlistLine {
  id: string;
  product: {
    name: string;
    slug: string;
    basePrice: string;
    brand: string | null;
    images: { url: string }[];
  };
}

export default function WishlistList({ items }: { items: WishlistLine[] }) {
  const router = useRouter();

  async function removeItem(id: string) {
    await fetch(`/api/wishlist/${id}`, { method: "DELETE" });
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        Your wishlist is empty. <Link href="/products" className="underline">Browse products</Link>.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {items.map((item) => (
        <div key={item.id} className="overflow-hidden rounded-lg border border-line">
          <Link href={`/products/${item.product.slug}`} className="block">
            <div className="relative aspect-[3/4] w-full bg-line/60">
              {item.product.images[0]?.url && (
                <Image
                  src={item.product.images[0].url}
                  alt={item.product.name}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover"
                />
              )}
            </div>
          </Link>
          <div className="p-3">
            <Link href={`/products/${item.product.slug}`} className="font-medium hover:underline">
              {item.product.name}
            </Link>
            {item.product.brand && (
              <p className="text-xs text-ink-soft">{item.product.brand}</p>
            )}
            <p className="mt-1 text-sm">{formatPrice(item.product.basePrice)}</p>
            <button
              onClick={() => removeItem(item.id)}
              className="mt-2 text-sm text-ink-soft hover:underline"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
