import type { Metadata } from "next";
import { Fraunces, Manrope, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Chatbot from "@/components/layout/Chatbot";
import { DemoStoreProvider } from "@/components/demo/DemoStore";

// Display face: Fraunces — a soft-contrast serif with real character at large
// sizes, used sparingly for headlines. Body face: Manrope — a warm geometric
// sans that stays legible in dense product grids and price listings.
const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StyleHub — Fashion, uncluttered",
  description: "Discover and shop men's, women's, and kids' fashion on StyleHub.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <DemoStoreProvider>
          <Navbar />
          <div className="bg-marigold/15 px-4 py-2 text-center text-xs text-ink">
            POC demo: sample catalog is in code; cart and wishlist stay in this browser. No real accounts or payments.
          </div>
          <main className="flex-1">{children}</main>
          <Footer />
          <Chatbot />
        </DemoStoreProvider>
      </body>
    </html>
  );
}
