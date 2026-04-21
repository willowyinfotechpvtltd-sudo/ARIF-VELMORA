import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  try {
    const pathname = request.nextUrl.pathname;

    const publicRoutes = [
      "/",
      "/login",
      "/sign-up",
      "/dashboard-login",
      "/contact",
      "/our-story",
      "/product",
      "/shop",
      "/local-cart",
    ];

    const isPublic = publicRoutes.some(
      (route) => pathname === route || pathname.startsWith(route + "/")
    );

    if (isPublic) {
      return NextResponse.next();
    }

    // ✅ Get session from cookies ONLY (safe for middleware)
    const cookie = request.cookies.get("better-auth.session_token");

    if (pathname === "/cart") {
      if (!cookie) {
        return NextResponse.redirect(new URL("/local-cart", request.url));
      }
      return NextResponse.next();
    }

    if (!cookie) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
  } catch (err) {
    console.log("Middleware crash:", err);
    return NextResponse.next(); // never crash
  }
}

export const config = {
  matcher: [
    "/((?!api|_next|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|map)$).*)",
  ],
};