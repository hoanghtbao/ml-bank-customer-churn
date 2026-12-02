import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  sanitizeNextPath,
  verifySessionToken,
} from "@/lib/auth";

// Lớp bảo vệ biên mạng Next.js 16 (proxy.ts): bắt buộc xác thực cho tài khoản nội bộ BB Bank DSS (bbbank@gmail.com)
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (pathname === "/login") {
    if (session) {
      const target = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
      return NextResponse.redirect(new URL(target, request.url));
    }
    return NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    const requestedPath = `${pathname}${search}`;
    if (requestedPath && requestedPath !== "/") {
      loginUrl.searchParams.set("next", requestedPath);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Bảo vệ mọi đường dẫn ứng dụng, ngoại trừ tài nguyên nội bộ Next.js, API xác thực và tệp tĩnh
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
