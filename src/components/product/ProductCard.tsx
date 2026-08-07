import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";

export interface ProductCardData {
  slug: string;
  name: string;
  basePrice: number | string | { toString(): string };
  brand: string | null;
  images: { url: string }[];
  createdAt?: Date | string;
}

const NEW_WINDOW_DAYS = 14;

function isNew(createdAt?: Date | string) {
  if (!createdAt) return false;
  const created = new Date(createdAt).getTime();
  const days = (Date.now() - created) / (1000 * 60 * 60 * 24);
  return days <= NEW_WINDOW_DAYS;
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const image = product.images[0]?.url;

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-line/60">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-ink-faint">
            No image
          </div>
        )}
        {isNew(product.createdAt) && (
          <span className="absolute left-2 top-2 rounded-full bg-marigold px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
            New
          </span>
        )}
      </div>
      <div className="pt-3">
        {product.brand && (
          <p className="text-xs text-ink-faint">{product.brand}</p>
        )}
        <p className="text-sm font-medium text-ink transition-colors group-hover:text-marigold-dark">
          {product.name}
        </p>
        <p className="mt-0.5 text-sm font-semibold text-ink">
          {formatPrice(product.basePrice)}
        </p>
      </div>
    </Link>
  );
}
