import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const SIZES = ["S", "M", "L", "XL"];

async function main() {
  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@stylehub.com" },
    update: { role: "ADMIN" },
    create: {
      name: "StyleHub Admin",
      email: "admin@stylehub.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const men = await prisma.category.upsert({
    where: { slug: "men" },
    update: {},
    create: { name: "Men", slug: "men" },
  });
  const women = await prisma.category.upsert({
    where: { slug: "women" },
    update: {},
    create: { name: "Women", slug: "women" },
  });
  const kids = await prisma.category.upsert({
    where: { slug: "kids" },
    update: {},
    create: { name: "Kids", slug: "kids" },
  });

  const menShirts = await prisma.category.upsert({
    where: { slug: "men-shirts" },
    update: {},
    create: { name: "Shirts", slug: "men-shirts", parentId: men.id },
  });
  const menJeans = await prisma.category.upsert({
    where: { slug: "men-jeans" },
    update: {},
    create: { name: "Jeans", slug: "men-jeans", parentId: men.id },
  });
  const womenDresses = await prisma.category.upsert({
    where: { slug: "women-dresses" },
    update: {},
    create: { name: "Dresses", slug: "women-dresses", parentId: women.id },
  });
  const womenAccessories = await prisma.category.upsert({
    where: { slug: "women-accessories" },
    update: {},
    create: { name: "Accessories", slug: "women-accessories", parentId: women.id },
  });
  const kidsTshirts = await prisma.category.upsert({
    where: { slug: "kids-tshirts" },
    update: {},
    create: { name: "T-Shirts", slug: "kids-tshirts", parentId: kids.id },
  });
  const kidsOuterwear = await prisma.category.upsert({
    where: { slug: "kids-outerwear" },
    update: {},
    create: { name: "Outerwear", slug: "kids-outerwear", parentId: kids.id },
  });

  const products = [
    {
      name: "Classic Oxford Shirt",
      slug: "classic-oxford-shirt",
      description: "A timeless button-down oxford shirt for everyday wear.",
      basePrice: 1499,
      brand: "StyleHub Basics",
      categoryId: menShirts.id,
      colors: ["White", "Blue"],
      images: [
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Tailored Denim Jacket",
      slug: "tailored-denim-jacket",
      description: "A lightweight jacket with a clean, modern fit.",
      basePrice: 1899,
      brand: "StyleHub Men",
      categoryId: menJeans.id,
      colors: ["Blue", "Black"],
      images: [
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Floral Wrap Dress",
      slug: "floral-wrap-dress",
      description: "Lightweight floral wrap dress, perfect for summer.",
      basePrice: 2199,
      brand: "StyleHub Studio",
      categoryId: womenDresses.id,
      colors: ["Red", "Green"],
      images: [
        "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Sculptural Tote Bag",
      slug: "sculptural-tote-bag",
      description: "A refined everyday bag with a sculptural silhouette.",
      basePrice: 1299,
      brand: "StyleHub Accessories",
      categoryId: womenAccessories.id,
      colors: ["Tan", "Black"],
      images: [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Dino Print Tee",
      slug: "dino-print-tee",
      description: "Soft cotton t-shirt with a fun dinosaur print.",
      basePrice: 599,
      brand: "StyleHub Kids",
      categoryId: kidsTshirts.id,
      colors: ["Yellow", "Blue"],
      images: [
        "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=800&auto=format&fit=crop&q=80",
      ],
    },
    {
      name: "Rain-Ready Hooded Jacket",
      slug: "rain-ready-hooded-jacket",
      description: "A cozy, weather-ready jacket for active kids.",
      basePrice: 1399,
      brand: "StyleHub Kids",
      categoryId: kidsOuterwear.id,
      colors: ["Navy", "Mint"],
      images: [
        "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=80",
      ],
    },
  ];

  for (const p of products) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        description: p.description,
        basePrice: p.basePrice,
        brand: p.brand,
        categoryId: p.categoryId,
        images: {
          deleteMany: {},
          create: p.images.map((url, order) => ({ url, order })),
        },
      },
      create: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        basePrice: p.basePrice,
        brand: p.brand,
        categoryId: p.categoryId,
        images: {
          create: p.images.map((url, order) => ({ url, order })),
        },
      },
    });

    for (const color of p.colors) {
      for (const size of SIZES) {
        const sku = `${p.slug}-${color}-${size}`.toUpperCase();
        await prisma.productVariant.upsert({
          where: { sku },
          update: {},
          create: {
            productId: product.id,
            size,
            color,
            sku,
            price: p.basePrice,
            stock: 25,
          },
        });
      }
    }
  }

  const coupons = [
    {
      code: "WELCOME10",
      discountType: "PERCENT" as const,
      value: 10,
      minOrderValue: 999,
      usageLimit: 1000,
    },
    {
      code: "MEN15",
      discountType: "PERCENT" as const,
      value: 15,
      minOrderValue: 1999,
      usageLimit: 500,
    },
    {
      code: "WOMEN20",
      discountType: "PERCENT" as const,
      value: 20,
      minOrderValue: 2499,
      usageLimit: 500,
    },
    {
      code: "KIDS5",
      discountType: "FLAT" as const,
      value: 500,
      minOrderValue: 1499,
      usageLimit: 250,
    },
  ];

  for (const coupon of coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: coupon,
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
