import { NextRequest, NextResponse } from "next/server";

// Protected routes: guests are redirected to /login?next=<original-path>
const PROTECTED_PREFIXES = ["/checkout", "/profile", "/orders", "/wishlist"];

const COOKIE_NAME = "stylehub_session";

/** Verify an HS256 JWT using the Web Crypto API (Edge-compatible, no Prisma/Node.js). */
async function verifyJwt(token: string, secret: string): Promise<boolean> {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return false;

        const key = await crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(secret),
            { name: "HMAC", hash: "SHA-256" },
            false,
            ["verify"]
        );

        const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
        // JWT uses base64url — convert to standard base64 for atob
        const sig = parts[2].replace(/-/g, "+").replace(/_/g, "/");
        const padded = sig + "==".slice(0, (4 - (sig.length % 4)) % 4);
        const sigBytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));

        const valid = await crypto.subtle.verify("HMAC", key, sigBytes, data);
        if (!valid) return false;

        // Check exp claim
        const payloadJson = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
        if (payloadJson.exp && Date.now() / 1000 > payloadJson.exp) return false;

        return true;
    } catch {
        return false;
    }
}

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    const isProtected = PROTECTED_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
    );

    if (!isProtected) return NextResponse.next();

    const token = req.cookies.get(COOKIE_NAME)?.value;
    const secret = process.env.JWT_SECRET ?? "";

    if (token && secret && (await verifyJwt(token, secret))) {
        return NextResponse.next(); // valid session → allow through
    }

    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(loginUrl);
}

export const config = {
    matcher: ["/checkout", "/checkout/:path*", "/profile", "/orders", "/orders/:path*", "/wishlist"],
};
