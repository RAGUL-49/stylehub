# StyleHub — Fashion E-commerce Website

## Problem Statement
Many online fashion stores have cluttered interfaces, making it difficult to discover products and complete purchases. StyleHub aims for a clean, fast, filter-driven shopping experience.

## Tech Stack
| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, TypeScript) |
| Styling | Tailwind CSS |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | Self-rolled email/password + JWT (httpOnly cookies), bcrypt for hashing |
| Payments | Razorpay (Checkout + Orders API), test mode first |
| Client state | Zustand (cart/wishlist), React Query or RSC + server actions for data fetching |
| Images | Cloudinary or S3-compatible storage for product images |
| Validation | Zod (shared client/server schemas) |
| Deployment | Vercel (app) + managed Postgres (Neon/Supabase/Railway) |

Single Next.js app — API routes / server actions handle the backend, no separate Express service.

## Data Model (Prisma, high level)

- **User** — id, name, email, passwordHash, role (customer/admin), addresses[], createdAt
- **Address** — id, userId, line1, line2, city, state, pincode, phone, isDefault
- **Category** — id, name, slug, parentId (nullable, for Men/Women/Kids → subcategories)
- **Product** — id, name, slug, description, basePrice, categoryId, brand, images[], createdAt
- **ProductVariant** — id, productId, size, color, sku, price, stock
- **CartItem** — id, userId, variantId, quantity
- **WishlistItem** — id, userId, productId
- **Order** — id, userId, status (pending/paid/shipped/delivered/cancelled), totalAmount, addressId, couponId, createdAt
- **OrderItem** — id, orderId, variantId, quantity, priceAtPurchase
- **Payment** — id, orderId, razorpayOrderId, razorpayPaymentId, status, amount
- **Review** — id, productId, userId, rating (1-5), comment, createdAt
- **Coupon** — id, code, discountType (flat/percent), value, minOrderValue, expiresAt, usageLimit

## Route / Page Map (20+ pages)

**Public**
- `/` — Landing Page (hero, featured categories, promo banners)
- `/login`, `/register` — Auth
- `/home` (or folded into `/`) — Home feed with personalized/recommended products
- `/categories/[gender]` — Men / Women / Kids category landing
- `/products` — Product List (search + filters: category, size, color, price range, rating)
- `/products/[slug]` — Product Details (variants, reviews, add to cart/wishlist)
- `/offers` — Active coupons & promotions

**Auth-gated**
- `/wishlist`
- `/cart`
- `/checkout` — address selection, coupon apply
- `/checkout/payment` — Razorpay handoff
- `/orders/[id]/success` — Order Success
- `/orders/[id]/tracking` — Order Tracking
- `/orders` — order history
- `/profile` — user info, addresses
- `/settings` — password change, preferences
- `/products/[slug]/reviews` — full reviews list (or inline section + modal)

**Admin (implied, not in original list but needed to manage catalog/orders)**
- `/admin/products`, `/admin/orders`, `/admin/coupons` — flagged as a decision point below

## Feature → Page Mapping
- Search & Filters → Product List
- Wishlist → Product Details, Wishlist page
- Cart → Product Details, Cart, Checkout
- Coupons → Offers, Checkout
- Multiple payment methods → Razorpay Checkout (cards/UPI/netbanking/wallets bundled)
- Order tracking → Order Tracking page, Orders list
- Ratings & reviews → Product Details, Reviews page
- Personalized recommendations → Home (based on browsing/purchase history or category affinity)

## Phased Build Plan
1. **Setup** — repo scaffold, Prisma schema + migrations, seed data, Tailwind config, folder structure
2. **Auth** — register/login, JWT session handling, protected route middleware, Profile/Settings
3. **Catalog browsing** — Landing, Home, Categories, Product List (search+filters), Product Details
4. **Cart & Wishlist** — add/remove/update, persisted per user
5. **Checkout & Payment** — address flow, coupon application, Razorpay integration, Order Success
6. **Orders** — order history, Order Tracking (status updates)
7. **Reviews & Ratings** — submit/view reviews, aggregate rating on product
8. **Recommendations & Offers** — simple rule-based recommendations (same category / frequently bought), Offers page
9. **Polish & Deploy** — responsive QA, loading/error states, deploy to Vercel + managed Postgres

## Decisions (confirmed)
1. **Admin/catalog management** — no admin panel for MVP; catalog is managed via Prisma seed scripts and Prisma Studio. Admin panel is a future phase if needed.
2. **Recommendation logic** — rule-based only (same category, "frequently bought together" via co-occurrence in past orders).
3. **Image hosting** — Cloudinary.
4. **Guest checkout** — not allowed; login required to add to cart/wishlist and to checkout. Simplifies persistence (cart/wishlist always tied to a User).
