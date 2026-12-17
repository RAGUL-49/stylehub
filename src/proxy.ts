import { NextRequest, NextResponse } from "next/server";

const DISABLED_PREFIXES = [
  "/login",
  "/register",
  "/admin",
  "/orders",
  "/profile",
  "/settings",
];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "API routes are disabled in this database-free demo." },
      { status: 410 }
    );
  }

  const isDisabled = DISABLED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isDisabled) {
    return NextResponse.redirect(new URL("/demo-info", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/api/:path*",
    "/login/:path*",
    "/register/:path*",
    "/admin/:path*",
    "/orders/:path*",
    "/profile/:path*",
    "/settings/:path*",
  ],
};
