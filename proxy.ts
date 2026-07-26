import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/constants";

const protectedPaths = ["/admin"];
const loginPath = "/admin/login";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip login page from protection
  if (pathname === loginPath) {
    // If already authenticated, redirect to admin dashboard
    const session = request.cookies.get(AUTH_COOKIE_NAME);
    if (session?.value === "authenticated") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Check if this is a protected path
  const isProtected = protectedPaths.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // Check for auth cookie
  const session = request.cookies.get(AUTH_COOKIE_NAME);
  if (session?.value !== "authenticated") {
    const loginUrl = new URL(loginPath, request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
