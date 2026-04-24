// ============================================================
// src/middleware.ts
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { verifyAccessTokenEdge } from "@/lib/jwt-edge";

const PROTECTED_ROUTES = ["/dashboard", "/admin"];
const AUTH_ROUTES = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("accessToken")?.value;

  let isAuthenticated = false;
  let userRole: string | null = null;

  if (accessToken) {
    try {
      const payload = await verifyAccessTokenEdge(accessToken);
      isAuthenticated = true;
      userRole = payload.role;
    } catch {
      isAuthenticated = false;
    }
  }

  // Log para debug (lo ves en la terminal donde corre npm run dev)
  console.log(`[middleware] ${pathname} | auth=${isAuthenticated} | token=${accessToken ? "✓" : "✗"}`);

  const isProtected = PROTECTED_ROUTES.some((r) => pathname.startsWith(r));
  if (isProtected && !isAuthenticated) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("accessToken");
    return response;
  }

  if (pathname.startsWith("/admin") && userRole !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }


  const isAuthRoute = AUTH_ROUTES.some((r) => pathname.startsWith(r));
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/register"],
};
