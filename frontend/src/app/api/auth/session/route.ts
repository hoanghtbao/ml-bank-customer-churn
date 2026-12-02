import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_AUTHORIZED_USER,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/auth";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const claims = verifySessionToken(token);

  if (!claims) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 200 }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        ...DEFAULT_AUTHORIZED_USER,
        email: claims.sub,
        full_name: DEFAULT_AUTHORIZED_USER.full_name,
        role: DEFAULT_AUTHORIZED_USER.role,
      },
      expires_at: claims.exp,
    },
    { status: 200 }
  );
}
