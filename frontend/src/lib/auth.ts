import crypto from "node:crypto";

export const SESSION_COOKIE_NAME = "bb_bank_session";
export const AUTHORIZED_EMAIL = (
  process.env.BB_BANK_AUTH_EMAIL || "bbbank@gmail.com"
)
  .trim()
  .toLowerCase();

const SESSION_SECRET =
  process.env.BB_BANK_SESSION_SECRET || "bb-bank-dss-enterprise-2026-secret";

export interface AuthUser {
  email: string;
  full_name: string;
  initials: string;
  role: string;
  department: string;
  clearance: string;
  permissions: string[];
}

export interface SessionClaims {
  sub: string;
  name: string;
  role: string;
  iat: number;
  exp: number;
}

export const DEFAULT_AUTHORIZED_USER: AuthUser = {
  email: AUTHORIZED_EMAIL,
  full_name: "Ngân hàng BBBank",
  initials: "BB",
  role: "Senior CVM Lead Analyst",
  department: "Khối Ngân Hàng Bán Lẻ • Hội Đồng Tín Dụng",
  clearance: "Tier 1 — Executive DSS Access",
  permissions: [
    "dashboard:read",
    "advisor:predict",
    "batch:score",
    "batch:export",
    "strategy:simulate",
    "governance:audit",
  ],
};

function fromBase64Url(input: string): Buffer {
  const padLen = (4 - (input.length % 4)) % 4;
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
  return Buffer.from(base64, "base64");
}

// Xác thực token phiên ký số HMAC-SHA256 do FastAPI /api/auth/login cấp (chạy đồng bộ trên Node.js runtime)
export function verifySessionToken(token: string | undefined | null): SessionClaims | null {
  if (!token || !token.includes(".")) {
    return null;
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) {
    return null;
  }

  try {
    const expectedSig = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(payloadB64, "ascii")
      .digest();
    const actualSig = fromBase64Url(sigB64);

    if (actualSig.length !== expectedSig.length) {
      return null;
    }
    if (!crypto.timingSafeEqual(actualSig, expectedSig)) {
      return null;
    }

    const decoded = JSON.parse(fromBase64Url(payloadB64).toString("utf-8")) as Partial<SessionClaims>;
    if (
      !decoded ||
      typeof decoded.sub !== "string" ||
      decoded.sub.toLowerCase() !== AUTHORIZED_EMAIL ||
      typeof decoded.exp !== "number"
    ) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (decoded.exp <= nowSec) {
      return null;
    }

    return {
      sub: decoded.sub,
      name: DEFAULT_AUTHORIZED_USER.full_name,
      role: DEFAULT_AUTHORIZED_USER.role,
      iat: typeof decoded.iat === "number" ? decoded.iat : nowSec,
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}

// Đảm bảo đường dẫn chuyển hướng sau khi đăng nhập luôn nằm an toàn trong cùng tên miền
export function sanitizeNextPath(rawPath: string | null | undefined): string {
  if (!rawPath || typeof rawPath !== "string") {
    return "/";
  }
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/login")) {
    return "/";
  }
  return trimmed;
}
