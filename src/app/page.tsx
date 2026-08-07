import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/product/ProductCard";

// Curated Unsplash images for each category tile
const CATEGORIES = [
  {
    label: "Men",
    slug: "men",
    image:
      "https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=600&auto=format&fit=crop&q=80",
  },
  {
    label: "Women",
    slug: "women",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop&q=80",
  },
  {
    label: "Kids",
    slug: "kids",
    image:
      "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=600&auto=format&fit=crop&q=80",
  },
];

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&h=700&fit=crop&auto=format&q=80";

export default async function LandingPage() {
  let featured: Array<{ id: string; slug: string; name: string; basePrice: number | string | { toString(): string }; brand: string | null; images: { url: string }[]; createdAt?: Date | string }> = [];

  try {
    featured = await prisma.product.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { images: { orderBy: { order: "asc" } } },
    });
  } catch (error) {
    console.warn("Unable to load featured products:", error);
  }

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={HERO_IMAGE}
            alt="StyleHub hero banner – fashion collection"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-ink/10" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-28 text-white sm:py-36">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
            New season
          </p>
          <h1 className="font-display mt-3 max-w-xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            Fashion, <em className="italic text-marigold">without</em> the clutter.
          </h1>
          <p className="mt-4 max-w-md text-white/80">
            Men&apos;s, women&apos;s, and kids&apos; styles, curated for easy browsing and
            fast checkout.
          </p>
          <Link
            href="/products"
            className="mt-7 inline-block rounded-full bg-marigold px-6 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
          >
            Shop now
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        {/* Category Tiles */}
        <section className="-mt-10 relative grid grid-cols-1 gap-4 sm:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/categories/${c.slug}`}
              className="group relative flex h-48 items-end overflow-hidden rounded-xl shadow-lg shadow-ink/10 ring-1 ring-paper/60"
            >
              <Image
                src={c.image}
                alt={`${c.label} fashion category`}
                fill
                sizes="(min-width: 640px) 33vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
              <span className="relative flex w-full items-center justify-between px-5 py-4 text-lg font-semibold tracking-wide text-white">
                {c.label}
                <span className="text-marigold transition-transform group-hover:translate-x-1">
                  &rarr;
                </span>
              </span>
            </Link>
          ))}
        </section>

        <hr className="stitch-divider mt-16" />

        {/* Featured Products */}
        <section className="mt-10 pb-16">
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-semibold text-ink">Featured</h2>
            <Link href="/products" className="text-sm text-ink-soft transition-colors hover:text-marigold-dark">
              View all
            </Link>
          </div>
          {featured.length === 0 ? (
            <p className="text-sm text-ink-faint">
              No products yet — run <code className="font-mono">npm run db:seed</code> to load sample data.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
