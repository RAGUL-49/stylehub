# StyleHub POC

StyleHub is a database-free fashion storefront proof of concept built with Next.js.
It uses hard-coded sample products and coupons, stores the cart and wishlist in
the current browser's `localStorage`, and simulates checkout without creating an
order or processing a payment.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo behavior

- The catalog, categories, variants, and coupons are defined in
  `src/lib/demo-data.ts`.
- Cart and wishlist data are local to the current browser and device.
- Checkout accepts fictional shipping details and displays a simulated result.
  Do not enter real personal or payment information.
- Login, registration, account, admin, and order-history pages are disabled.
- API routes return `410 Gone` in this POC.

## Netlify

Connect the repository to Netlify and deploy the `netlify-deploy` branch. The
build command in `netlify.toml` generates the Prisma client and builds the app;
the deployment does not require `DATABASE_URL` or a database migration.
