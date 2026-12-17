export interface DemoVariant {
  id: string;
  size: string;
  color: string;
  price: number;
  stock: number;
}

export interface DemoProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  basePrice: number;
  brand: string | null;
  categorySlug: string;
  subcategorySlug: string;
  images: { url: string }[];
  variants: DemoVariant[];
}

const SIZES = ["S", "M", "L", "XL"];

function variants(slug: string, price: number, colors: string[]): DemoVariant[] {
  return colors.flatMap((color) =>
    SIZES.map((size) => ({
      id: `${slug}-${color.toLowerCase()}-${size.toLowerCase()}`,
      size,
      color,
      price,
      stock: 25,
    }))
  );
}

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "demo-oxford",
    slug: "classic-oxford-shirt",
    name: "Classic Oxford Shirt",
    description: "A timeless button-down oxford shirt for everyday wear.",
    basePrice: 1499,
    brand: "StyleHub Basics",
    categorySlug: "men",
    subcategorySlug: "men-shirts",
    images: [
      { url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80" },
      { url: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80" },
    ],
    variants: variants("classic-oxford-shirt", 1499, ["White", "Blue"]),
  },
  {
    id: "demo-denim",
    slug: "tailored-denim-jacket",
    name: "Tailored Denim Jacket",
    description: "A lightweight jacket with a clean, modern fit.",
    basePrice: 1899,
    brand: "StyleHub Men",
    categorySlug: "men",
    subcategorySlug: "men-jeans",
    images: [
      { url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=80" },
      { url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&auto=format&fit=crop&q=80" },
    ],
    variants: variants("tailored-denim-jacket", 1899, ["Blue", "Black"]),
  },
  {
    id: "demo-dress",
    slug: "floral-wrap-dress",
    name: "Floral Wrap Dress",
    description: "Lightweight floral wrap dress, perfect for summer.",
    basePrice: 2199,
    brand: "StyleHub Studio",
    categorySlug: "women",
    subcategorySlug: "women-dresses",
    images: [
      { url: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop&q=80" },
      { url: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=800&auto=format&fit=crop&q=80" },
    ],
    variants: variants("floral-wrap-dress", 2199, ["Red", "Green"]),
  },
  {
    id: "demo-tote",
    slug: "sculptural-tote-bag",
    name: "Sculptural Tote Bag",
    description: "A refined everyday bag with a sculptural silhouette.",
    basePrice: 1299,
    brand: "StyleHub Accessories",
    categorySlug: "women",
    subcategorySlug: "women-accessories",
    images: [
      { url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80" },
      { url: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&auto=format&fit=crop&q=80" },
    ],
    variants: variants("sculptural-tote-bag", 1299, ["Tan", "Black"]),
  },
  {
    id: "demo-tee",
    slug: "dino-print-tee",
    name: "Dino Print Tee",
    description: "Soft cotton t-shirt with a fun dinosaur print.",
    basePrice: 599,
    brand: "StyleHub Kids",
    categorySlug: "kids",
    subcategorySlug: "kids-tshirts",
    images: [
      { url: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80" },
      { url: "https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=800&auto=format&fit=crop&q=80" },
    ],
    variants: variants("dino-print-tee", 599, ["Yellow", "Blue"]),
  },
  {
    id: "demo-jacket",
    slug: "rain-ready-hooded-jacket",
    name: "Rain-Ready Hooded Jacket",
    description: "A cozy, weather-ready jacket for active kids.",
    basePrice: 1399,
    brand: "StyleHub Kids",
    categorySlug: "kids",
    subcategorySlug: "kids-outerwear",
    images: [
      { url: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&auto=format&fit=crop&q=80" },
      { url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=80" },
    ],
    variants: variants("rain-ready-hooded-jacket", 1399, ["Navy", "Mint"]),
  },
];

export const DEMO_CATEGORIES = [
  {
    slug: "men",
    name: "Men",
    children: [
      { slug: "men-shirts", name: "Shirts" },
      { slug: "men-jeans", name: "Jeans" },
    ],
  },
  {
    slug: "women",
    name: "Women",
    children: [
      { slug: "women-dresses", name: "Dresses" },
      { slug: "women-accessories", name: "Accessories" },
    ],
  },
  {
    slug: "kids",
    name: "Kids",
    children: [
      { slug: "kids-tshirts", name: "T-Shirts" },
      { slug: "kids-outerwear", name: "Outerwear" },
    ],
  },
];

export const DEMO_COUPONS = [
  { code: "WELCOME10", discountType: "PERCENT", value: 10, minOrderValue: 999 },
  { code: "MEN15", discountType: "PERCENT", value: 15, minOrderValue: 1999 },
  { code: "WOMEN20", discountType: "PERCENT", value: 20, minOrderValue: 2499 },
  { code: "KIDS5", discountType: "FLAT", value: 500, minOrderValue: 1499 },
] as const;
