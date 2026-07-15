import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("auth_token")?.value;

  const isAuthRoute = pathname === "/login";
  const isProtectedRoute = pathname.startsWith("/products");
  const isRoot = pathname === "/";


  if (isProtectedRoute && !token) {
    const url = new URL("/login", request.url);

    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }


  if (isRoot) {
    const target = token ? "/products" : "/login";
    return NextResponse.redirect(new URL(target, request.url));
  }


  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL("/products", request.url));
  }

  return NextResponse.next();
}


export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
