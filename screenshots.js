const { chromium } = require("playwright");
const { mkdirSync, existsSync } = require("fs");
const path = require("path");

const OUT_DIR = path.join(__dirname, "screenshots");
if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

const BASE = "http://localhost:3000";
const PAGES = [
  { name: "landing",            url: "/" },
  { name: "products_list",      url: "/products" },
  { name: "product_oxford",     url: "/products/classic-oxford-shirt" },
  { name: "product_dress",      url: "/products/floral-wrap-dress" },
  { name: "product_dino",       url: "/products/dino-print-tee" },
  { name: "login",              url: "/login" },
];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();

  for (const { name, url } of PAGES) {
    await page.goto(BASE + url, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(2000);
    const dest = path.join(OUT_DIR, `${name}.png`);
    await page.screenshot({ path: dest, fullPage: true });
    console.log(`✓ ${name} → ${dest}`);
  }

  await browser.close();
  console.log("Done.");
})();
