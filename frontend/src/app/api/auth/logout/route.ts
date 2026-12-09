import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

const API_BASE_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

export async function POST(request: NextRequest) {
  // Gửi thông báo đăng xuất tới backend (không chặn luồng nếu backend tạm ngoại tuyến)
  try {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: "POST",
      cache: "no-store",
    });
  } catch {
    // Xóa cookie phiên HttpOnly phía trình duyệt là đủ để kết thúc phiên đăng nhập an toàn
  }

  const response = NextResponse.json(
    { authenticated: false, message: "Đã đăng xuất khỏi hệ thống BB Bank DSS." },
    { status: 200 }
  );

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge: 0,
  });

  return response;
}
