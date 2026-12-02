// Bộ tiện ích chuẩn hóa định dạng số tiếng Việt (vi-VN) cho toàn bộ giao diện BB Bank
// Dấu phân tách hàng nghìn: '.' (VD: 10.000) | Dấu thập phân: ',' (VD: 32,44%)

export function formatInt(value: number): string {
  return new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatDecimal(value: number, decimals = 2): string {
  return new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatAuto(value: number, maxDecimals = 2): string {
  return new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  return `${formatDecimal(value, decimals)}%`;
}

// Chuyển chuỗi số trả về từ API (VD: "39.67%", "3.97x", "0.8437", "1,500") sang chuẩn vi-VN
// mà không làm sai lệch chuỗi phiên bản nhiều đoạn như "2.4.0"
export function formatViDisplay(input: string | number): string {
  if (typeof input === "number") {
    return formatAuto(input, 4);
  }
  return input
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (m) => m.replace(/,/g, "."))
    .replace(/(?<![.\d])(\d+)\.(\d+)(?![.\d])/g, "$1,$2");
}
