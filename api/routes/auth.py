# ==============================================================================
# ROUTER XÁC THỰC & PHÂN QUYỀN — HỆ THỐNG BB BANK CHURN DSS
# Chỉ cấp quyền đăng nhập độc quyền cho tài khoản vận hành nội bộ (bbbank@gmail.com).
# ==============================================================================

import base64
import hashlib
import hmac
import json
import os
import time
from typing import Any, Dict, Optional

from fastapi import APIRouter, Header, HTTPException, status

from api.schemas import AuthUserProfile, LoginRequest, LoginResponse, LogoutResponse

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

AUTHORIZED_EMAIL = os.getenv("BB_BANK_AUTH_EMAIL", "bbbank@gmail.com").strip().lower()
AUTHORIZED_PASSWORD = os.getenv("BB_BANK_AUTH_PASSWORD", "bbbank123")
SESSION_SECRET = os.getenv("BB_BANK_SESSION_SECRET", "bb-bank-dss-enterprise-2026-secret")

DEFAULT_SESSION_SECONDS = 8 * 60 * 60        # 8 giờ (1 ca làm việc ngân hàng tiêu chuẩn)
REMEMBER_SESSION_SECONDS = 7 * 24 * 60 * 60  # 7 ngày khi bật Ghi nhớ đăng nhập

AUTHORIZED_PROFILE = AuthUserProfile(
    email=AUTHORIZED_EMAIL,
    full_name="Ngân hàng BBBank",
    initials="BB",
    role="Senior CVM Lead Analyst",
    department="Khối Ngân Hàng Bán Lẻ • Hội Đồng Tín Dụng",
    clearance="Tier 1 — Executive DSS Access",
    permissions=[
        "dashboard:read",
        "advisor:predict",
        "batch:score",
        "batch:export",
        "strategy:simulate",
        "governance:audit",
    ],
)


# Mã hóa Base64 URL-safe không kèm dấu '=' ở cuối
def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


# Giải mã Base64 URL-safe (tự động bù dấu '=' padding)
def _b64url_decode(encoded: str) -> bytes:
    padding = "=" * (-len(encoded) % 4)
    return base64.urlsafe_b64decode(encoded + padding)


# Tạo token phiên làm việc ký số HMAC-SHA256 tương thích với lớp proxy Next.js
def create_session_token(email: str, ttl_seconds: int) -> str:
    now = int(time.time())
    payload = {
        "sub": email,
        "name": AUTHORIZED_PROFILE.full_name,
        "role": AUTHORIZED_PROFILE.role,
        "iat": now,
        "exp": now + ttl_seconds,
    }
    payload_bytes = json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    payload_b64 = _b64url_encode(payload_bytes)
    sig = hmac.new(SESSION_SECRET.encode("utf-8"), payload_b64.encode("ascii"), hashlib.sha256).digest()
    return f"{payload_b64}.{_b64url_encode(sig)}"


# Kiểm tra chữ ký HMAC-SHA256, thời hạn sử dụng và email được cấp phép
def verify_session_token(token: str) -> Optional[Dict[str, Any]]:
    if not token or "." not in token:
        return None
    parts = token.split(".")
    if len(parts) != 2:
        return None
    payload_b64, sig_b64 = parts
    expected_sig = hmac.new(
        SESSION_SECRET.encode("utf-8"),
        payload_b64.encode("ascii"),
        hashlib.sha256,
    ).digest()
    try:
        actual_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(actual_sig, expected_sig):
            return None
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
    except Exception:
        return None

    if payload.get("sub") != AUTHORIZED_EMAIL:
        return None
    if int(payload.get("exp", 0)) <= int(time.time()):
        return None
    return payload


# Xác thực đăng nhập độc quyền cho tài khoản vận hành BB Bank DSS
@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest):
    normalized_email = payload.email.strip().lower()

    if not hmac.compare_digest(normalized_email, AUTHORIZED_EMAIL):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tài khoản không có quyền truy cập hệ thống BB Bank DSS. Chỉ tài khoản nội bộ được cấp phép mới có thể đăng nhập.",
        )

    if not hmac.compare_digest(payload.password, AUTHORIZED_PASSWORD):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Mật khẩu không chính xác. Vui lòng kiểm tra lại và thử lại.",
        )

    ttl = REMEMBER_SESSION_SECONDS if payload.remember_me else DEFAULT_SESSION_SECONDS
    token = create_session_token(normalized_email, ttl)

    return LoginResponse(
        authenticated=True,
        access_token=token,
        expires_in=ttl,
        user=AUTHORIZED_PROFILE,
    )


# Xác thực Bearer token hiện tại và trả về hồ sơ tài khoản vận hành
@router.get("/me", response_model=AuthUserProfile)
def get_current_user(authorization: Optional[str] = Header(default=None)):
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Phiên đăng nhập không tồn tại hoặc đã hết hạn.",
        )
    token = authorization.split(" ", 1)[1].strip()
    claims = verify_session_token(token)
    if not claims:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token xác thực không hợp lệ hoặc đã hết hạn.",
        )
    return AUTHORIZED_PROFILE


# Xác nhận kết thúc phiên đăng nhập từ phía người dùng
@router.post("/logout", response_model=LogoutResponse)
def logout():
    return LogoutResponse(
        authenticated=False,
        message="Đã đăng xuất khỏi phiên làm việc BB Bank DSS.",
    )
