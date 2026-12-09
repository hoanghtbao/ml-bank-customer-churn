import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

const API_BASE_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

export async function POST(request: NextRequest) {
  let body: { email?: string; password?: string; remember_me?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { detail: "Dữ liệu đăng nhập không hợp lệ." },
      { status: 400 }
    );
  }

  const email = (body.email || "").trim();
  const password = body.password || "";
  const rememberMe = Boolean(body.remember_me);

  if (!email || !password) {
    return NextResponse.json(
      { detail: "Vui lòng nhập đầy đủ email và mật khẩu được cấp quyền." },
      { status: 400 }
    );
  }

  let backendRes: Response;
  try {
    backendRes = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        remember_me: rememberMe,
      }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        detail:
          "Không thể kết nối máy chủ xác thực FastAPI (http://127.0.0.1:8000). Vui lòng đảm bảo backend đang hoạt động.",
      },
      { status: 503 }
    );
  }

  const data = await backendRes.json().catch(() => ({}));
  if (!backendRes.ok) {
    return NextResponse.json(
      {
        detail:
          typeof data?.detail === "string"
            ? data.detail
            : "Xác thực không thành công. Vui lòng thử lại.",
      },
      { status: backendRes.status }
    );
  }

  const response = NextResponse.json(
    {
      authenticated: true,
      user: data.user,
      expires_in: data.expires_in,
    },
    { status: 200 }
  );

  const isHttps = request.nextUrl.protocol === "https:";
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: data.access_token,
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: typeof data.expires_in === "number" ? data.expires_in : 8 * 60 * 60,
  });

  return response;
}
