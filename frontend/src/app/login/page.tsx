"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Landmark,
  Loader2,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useAuth, useTheme } from "@/components/AppShell";
import { fetchApi } from "@/lib/api";

interface FieldErrors {
  email?: string;
  password?: string;
  server?: string;
}

const PORTFOLIO_PROOFS = [
  {
    value: "10.000",
    label: "Hồ sơ khách hàng bán lẻ",
    sub: "Pháp • Đức • Tây Ban Nha",
  },
  {
    value: "€764,86M",
    label: "Tổng nguồn vốn huy động",
    sub: "€185,68M tiền gửi rủi ro",
  },
  {
    value: "0,8437",
    label: "ROC-AUC Test (XGBoost)",
    sub: "Val: 0,8702 • Ngưỡng T* = 0,45",
  },
  {
    value: "4 giờ",
    label: "Cam kết SLA Khiếu nại",
    sub: "Định tuyến nóng RM 1-1",
  },
];

function validateEmailValue(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "Vui lòng nhập địa chỉ email nội bộ được cấp quyền.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return "Định dạng email không hợp lệ (ví dụ: bbbank@gmail.com).";
  }
  return undefined;
}

function validatePasswordValue(raw: string): string | undefined {
  if (!raw) {
    return "Vui lòng nhập mật khẩu đăng nhập.";
  }
  return undefined;
}

function sanitizeClientRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/login")) {
    return "/";
  }
  return raw;
}

function LoginPortalContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme, toggleTheme } = useTheme();
  const { setUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");

  const errorSummaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetchApi("/api/health")
      .then((res) => {
        if (active) setBackendStatus(res?.status === "healthy" ? "online" : "offline");
      })
      .catch(() => {
        if (active) setBackendStatus("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  const handleEmailBlur = () => {
    setTouched((prev) => ({ ...prev, email: true }));
    setErrors((prev) => ({ ...prev, email: validateEmailValue(email) }));
  };

  const handlePasswordBlur = () => {
    setTouched((prev) => ({ ...prev, password: true }));
    setErrors((prev) => ({ ...prev, password: validatePasswordValue(password) }));
  };

  const handlePasswordKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === "function") {
      setCapsLockOn(e.getModifierState("CapsLock"));
    }
  };

  const focusErrorSummary = () => {
    requestAnimationFrame(() => {
      errorSummaryRef.current?.focus();
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ email: true, password: true });

    const emailErr = validateEmailValue(email);
    const passwordErr = validatePasswordValue(password);

    if (emailErr || passwordErr) {
      setErrors({ email: emailErr, password: passwordErr, server: undefined });
      focusErrorSummary();
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          remember_me: rememberMe,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const message =
          typeof data?.detail === "string"
            ? data.detail
            : "Xác thực không thành công. Vui lòng kiểm tra lại thông tin đăng nhập.";

        const nextErrors: FieldErrors = { server: message };
        if (res.status === 403) {
          nextErrors.email = "Email này không nằm trong danh sách được cấp quyền.";
        } else if (res.status === 401) {
          nextErrors.password = "Mật khẩu không khớp với tài khoản được cấp quyền.";
        }

        setErrors(nextErrors);
        setSubmitting(false);
        focusErrorSummary();
        return;
      }

      if (data?.user) {
        setUser(data.user);
      }
      setLoginSuccess(true);

      const nextPath = sanitizeClientRedirect(searchParams.get("next"));
      router.replace(nextPath);
      router.refresh();
    } catch {
      setErrors({
        server: "Không thể kết nối tới cổng xác thực nội bộ. Vui lòng thử lại sau giây lát.",
      });
      setSubmitting(false);
      focusErrorSummary();
    }
  };

  const summaryItems: { id: string; message: string }[] = [];
  if (errors.server) summaryItems.push({ id: "login-email", message: errors.server });
  if (errors.email && errors.email !== errors.server) {
    summaryItems.push({ id: "login-email", message: errors.email });
  }
  if (errors.password && errors.password !== errors.server) {
    summaryItems.push({ id: "login-password", message: errors.password });
  }

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#f8fafc] dark:bg-[#020617] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* CỘT TRÁI: Thông tin tổ chức, tuân thủ và số liệu xác thực danh mục */}
      <section
        aria-label="Thông tin hệ thống BB Bank DSS"
        className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-[#061024] text-slate-100 flex-col justify-between p-10 xl:p-14 border-r border-slate-800/80"
      >
        {/* Lưới mảnh trang trí và ánh sáng nền nhẹ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 w-[460px] h-[460px] rounded-full bg-blue-600/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-0 w-[420px] h-[420px] rounded-full bg-indigo-500/15 blur-3xl"
        />

        {/* Phần đầu nhận diện thương hiệu và chuẩn tuân thủ */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-600/25 ring-1 ring-white/15 shrink-0">
              <Landmark className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <div className="font-extrabold text-base tracking-tight text-white leading-tight">
                BB BANK AG
              </div>
              <div className="text-[11px] font-semibold text-blue-300 tracking-[0.16em] uppercase">
                Churn Analytics &amp; Retention DSS
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/80 text-[11px] font-mono text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>Basel III &bull; GDPR Art. 22</span>
          </div>
        </div>

        {/* Tuyên bố chính và các chỉ số định lượng quy mô hệ thống */}
        <div className="relative z-10 my-auto py-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-5">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Khu Vực Phân Quyền Nội Bộ &bull; Tier 1 Executive</span>
          </div>

          <h2 className="text-3xl xl:text-4xl font-bold tracking-tight text-white leading-[1.18]">
            Nền tảng dự báo rời bỏ &amp; điều phối giữ chân khách hàng ngân hàng bán lẻ
          </h2>

          <p className="mt-4 text-sm xl:text-[15px] text-slate-300/90 leading-relaxed max-w-xl">
            Quyền truy cập vào bảng điều hành danh mục, mô phỏng lợi nhuận ROI, kịch bản tư vấn RM
            1-1 và kiểm toán mô hình SHAP chỉ dành riêng cho nhân sự được Hội đồng Tín Dụng BB Bank
            cấp phép.
          </p>

          {/* Lưới 2x2 thẻ số liệu xác thực danh mục */}
          <div className="mt-8 grid grid-cols-2 gap-3.5">
            {PORTFOLIO_PROOFS.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl bg-slate-900/75 border border-slate-800/90 p-4 backdrop-blur-sm"
              >
                <div className="text-2xl font-bold font-mono tabular-nums text-white tracking-tight">
                  {metric.value}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-200">{metric.label}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{metric.sub}</div>
              </div>
            ))}
          </div>

          {/* Thanh trạng thái bảo mật và kết nối trực tiếp tới máy chủ xác thực */}
          <div className="mt-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 px-4 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                {backendStatus === "online" && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                    backendStatus === "online"
                      ? "bg-emerald-500"
                      : backendStatus === "offline"
                      ? "bg-rose-500"
                      : "bg-amber-400"
                  }`}
                />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-100 truncate">
                  {backendStatus === "online"
                    ? "Cổng xác thực & FastAPI ML Engine sẵn sàng"
                    : backendStatus === "offline"
                    ? "FastAPI Backend chưa phản hồi (cổng 8000)"
                    : "Đang kiểm tra trạng thái FastAPI Auth Engine..."}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Phiên làm việc ký số HMAC-SHA256 &bull; Cookie bảo vệ HttpOnly
                </div>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-1 rounded-lg bg-slate-800 text-blue-300 border border-slate-700 shrink-0">
              v2.4.0
            </span>
          </div>
        </div>

        {/* Chân trang thông tin khu vực hoạt động */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-5">
          <span>BB Bank AG &bull; Frankfurt &bull; Paris &bull; Madrid</span>
          <span className="font-mono text-[11px] text-slate-500">
            Authorized Personnel Only
          </span>
        </div>
      </section>

      {/* CỘT PHẢI: Khu vực đăng nhập tương phản cao đạt chuẩn truy cập */}
      <main className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between min-h-screen px-5 py-6 sm:px-10 lg:px-12">
        {/* Thanh tiện ích phía trên */}
        <div className="flex items-center justify-between gap-3">
          {/* Logo thương hiệu rút gọn trên màn hình nhỏ */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-sm">
              <Landmark className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight">
                BB BANK
              </div>
              <div className="text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                Executive DSS
              </div>
            </div>
          </div>

          <div className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            <Lock className="w-3 h-3 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>Restricted Internal Portal</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Chuyển sang giao diện Tối" : "Chuyển sang giao diện Sáng"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {theme === "light" ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                <span>Sáng</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
                <span>Tối</span>
              </>
            )}
          </button>
        </div>

        {/* Thẻ biểu mẫu đăng nhập căn giữa */}
        <div className="w-full max-w-[420px] mx-auto my-auto py-8">
          <div className="mb-7">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/80 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            </div>
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">
              Đăng nhập hệ thống DSS
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Nhập tài khoản được cấp quyền để truy cập bảng điều khiển phân tích và dự báo rời bỏ
              khách hàng BB Bank.
            </p>
          </div>

          {/* Khối tổng hợp lỗi chuẩn WCAG 2.2 AA hỗ trợ tự động focus */}
          {summaryItems.length > 0 && (
            <div
              ref={errorSummaryRef}
              role="alert"
              tabIndex={-1}
              aria-labelledby="login-error-summary-title"
              className="mb-6 rounded-2xl border border-rose-300 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/40 p-4 text-rose-900 dark:text-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <h2
                    id="login-error-summary-title"
                    className="text-xs font-bold uppercase tracking-wide text-rose-800 dark:text-rose-200"
                  >
                    Không thể đăng nhập
                  </h2>
                  <ul className="mt-1.5 space-y-1 text-xs leading-relaxed">
                    {summaryItems.map((item, idx) => (
                      <li key={`${item.id}-${idx}`}>
                        <a
                          href={`#${item.id}`}
                          className="underline decoration-rose-400/80 underline-offset-2 hover:text-rose-700 dark:hover:text-white"
                        >
                          {item.message}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Biểu ngữ thông báo thành công trước khi chuyển hướng */}
          {loginSuccess && (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 flex items-center gap-2.5 text-emerald-900 dark:text-emerald-100 text-xs font-medium"
            >
              <CheckCircle2
                className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>Xác thực thành công! Đang chuyển hướng vào bảng điều hành BB Bank DSS...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Ô nhập địa chỉ Email */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Email nội bộ được cấp quyền
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="username"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setEmail(nextVal);
                    if (touched.email) {
                      setErrors((prev) => ({
                        ...prev,
                        email: validateEmailValue(nextVal),
                        server: undefined,
                      }));
                    }
                  }}
                  onBlur={handleEmailBlur}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "login-email-error" : "login-email-hint"}
                  placeholder="bbbank@gmail.com"
                  className={`w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-900 border transition-colors text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-rose-400 dark:border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 dark:border-slate-700 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                />
              </div>
              {errors.email ? (
                <p
                  id="login-email-error"
                  className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {errors.email}
                </p>
              ) : (
                <p
                  id="login-email-hint"
                  className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400"
                >
                  Sử dụng email quản trị đã được Hội đồng Tín Dụng phê duyệt.
                </p>
              )}
            </div>

            {/* Ô nhập mật khẩu kèm nút hiện/ẩn và cảnh báo Caps Lock */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Mật khẩu
                </label>
                {capsLockOn && (
                  <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    Đang bật Caps Lock
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setPassword(nextVal);
                    if (touched.password) {
                      setErrors((prev) => ({
                        ...prev,
                        password: validatePasswordValue(nextVal),
                        server: undefined,
                      }));
                    }
                  }}
                  onBlur={handlePasswordBlur}
                  onKeyUp={handlePasswordKeyEvent}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-error" : undefined}
                  placeholder="Nhập mật khẩu truy cập"
                  className={`w-full pl-10 pr-12 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-900 border transition-colors text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.password
                      ? "border-rose-400 dark:border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 dark:border-slate-700 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p
                  id="login-password-error"
                  className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {errors.password}
                </p>
              )}
            </div>

            {/* Tùy chọn duy trì phiên đăng nhập 7 ngày */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label
                htmlFor="login-remember"
                className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none"
              >
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
                />
                <span>Duy trì phiên làm việc 7 ngày</span>
              </label>

              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                HttpOnly Session
              </span>
            </div>

            {/* Nút gửi yêu cầu đăng nhập chính */}
            <button
              type="submit"
              disabled={submitting || loginSuccess}
              aria-busy={submitting}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-500/70 text-white font-semibold text-sm shadow-sm shadow-blue-600/25 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Đang xác thực quyền truy cập...</span>
                </>
              ) : loginSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Đã xác thực — Đang vào hệ thống</span>
                </>
              ) : (
                <>
                  <span>Đăng nhập vào BB Bank DSS</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Thông báo chính sách giới hạn tài khoản truy cập độc quyền */}
          <div className="mt-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-slate-200">
                  Quyền truy cập độc quyền:
                </span>{" "}
                Cổng này chỉ cấp phép cho tài khoản quản trị{" "}
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  bbbank@gmail.com
                </span>
                . Mọi tài khoản ngoài danh sách sẽ bị chặn trực tiếp tại máy chủ xác thực.
              </div>
            </div>
          </div>
        </div>

        {/* Dòng thông tin pháp lý cuối trang */}
        <footer className="text-center lg:text-left text-[11px] text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200/70 dark:border-slate-800/70">
          BB Bank AG &bull; Customer Value Management &amp; Churn DSS v2.4 &bull; Nội bộ
        </footer>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#020617] text-slate-600 dark:text-slate-300 text-sm gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-hidden="true" />
          <span>Đang tải cổng xác thực BB Bank DSS...</span>
        </div>
      }
    >
      <LoginPortalContent />
    </Suspense>
  );
}
