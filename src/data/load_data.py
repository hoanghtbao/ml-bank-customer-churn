# Module nạp dữ liệu thô, kiểm tra lược đồ cột và kiểm toán sơ bộ chất lượng dữ liệu BB Bank.

import os
from typing import Dict, List, Tuple
import pandas as pd
import numpy as np

# Đường dẫn mặc định tới tập dữ liệu thô bất biến
RAW_DATA_PATH = os.path.join("data", "raw", "Customer-Churn-Records.csv")

# Danh sách chuẩn xác 18 cột bắt buộc của tệp Customer-Churn-Records.csv
RAW_COLUMNS_18: List[str] = [
    "RowNumber", "CustomerId", "Surname", "CreditScore", "Geography",
    "Gender", "Age", "Tenure", "Balance", "NumOfProducts", "HasCrCard",
    "IsActiveMember", "EstimatedSalary", "Exited", "Complain",
    "Satisfaction Score", "Card Type", "Point Earned"
]

# Ánh xạ đổi tên 3 cột chứa dấu cách sang định dạng snake_case để tránh lỗi cú pháp
COLUMN_RENAME_MAP: Dict[str, str] = {
    "Satisfaction Score": "Satisfaction_Score",
    "Card Type": "Card_Type",
    "Point Earned": "Point_Earned"
}

# Phân nhóm 18 cột theo vai trò nghiệp vụ ngân hàng
COLUMN_GROUPS = {
    "identifiers": ["RowNumber", "CustomerId", "Surname"],
    "demographics": ["Geography", "Gender", "Age"],
    "credit_relationship": ["CreditScore", "Tenure"],
    "financial_wealth": ["Balance", "EstimatedSalary"],
    "product_engagement": ["NumOfProducts", "HasCrCard", "IsActiveMember", "Card_Type", "Point_Earned"],
    "experience_target": ["Satisfaction_Score", "Complain", "Exited"]
}


# Hàm nạp tệp dữ liệu gốc CSV, kiểm tra đủ 18 cột và tùy chọn chuẩn hóa tên cột
def load_raw_dataset(file_path: str = RAW_DATA_PATH, standardize_names: bool = False) -> pd.DataFrame:
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Dataset file not found at: {file_path}")

    df = pd.read_csv(file_path)

    # Kiểm tra đủ toàn bộ 18 cột theo lược đồ chuẩn
    missing_cols = set(RAW_COLUMNS_18) - set(df.columns)
    if missing_cols:
        raise ValueError(f"Dataset is missing expected columns: {missing_cols}")

    if standardize_names:
        df = df.rename(columns=COLUMN_RENAME_MAP)

    return df


# Hàm kiểm toán sơ bộ toàn vẹn dữ liệu thô (khuyết thiếu, trùng lặp, lỗi font, số dư 0, tương quan Complain)
def audit_raw_data_integrity(df: pd.DataFrame) -> Dict[str, any]:
    # Hỗ trợ cả tên cột gốc lẫn tên cột đã chuẩn hóa snake_case
    col_surname = "Surname"
    col_has_crcard = "HasCrCard"
    col_balance = "Balance"
    col_complain = "Complain"
    col_exited = "Exited"
    col_card_type = "Card_Type" if "Card_Type" in df.columns else "Card Type"

    # Đếm số dòng họ khách hàng bị lỗi ký tự đặc biệt '?'
    surname_corrupted_count = int(df[col_surname].str.contains(r"\?", na=False).sum())

    # Đếm số hồ sơ không có thẻ tín dụng (HasCrCard == 0) nhưng vẫn có hạng thẻ thành viên Card_Type
    mismatched_card_count = int(((df[col_has_crcard] == 0) & (df[col_card_type].notnull())).sum())

    # Đếm số tài khoản có số dư bằng 0 EUR
    zero_balance_count = int((df[col_balance] == 0).sum())

    # Đếm mức độ trùng khớp giữa Complain và biến mục tiêu Exited
    complain_exit_match_count = int((df[col_complain] == df[col_exited]).sum())

    total_rows = len(df)
    total_balance = float(df[col_balance].sum())
    churned_balance = float(df[df[col_exited] == 1][col_balance].sum())

    return {
        "total_rows": total_rows,
        "total_cols": df.shape[1],
        "null_count_total": int(df.isnull().sum().sum()),
        "duplicate_rows": int(df.duplicated().sum()),
        "unique_customer_ids": int(df["CustomerId"].nunique()),
        "headcount_churn_count": int((df[col_exited] == 1).sum()),
        "headcount_churn_rate_pct": round(float((df[col_exited] == 1).mean() * 100), 2),
        "total_deposit_volume_eur": total_balance,
        "churned_deposit_volume_eur": churned_balance,
        "deposit_churn_rate_pct": round(float((churned_balance / total_balance) * 100), 2),
        "surname_encoding_issue_count": surname_corrupted_count,
        "has_crcard_zero_but_card_type_count": mismatched_card_count,
        "zero_balance_count": zero_balance_count,
        "complain_exited_concordance_count": complain_exit_match_count,
        "complain_exited_concordance_pct": round((complain_exit_match_count / total_rows) * 100, 2),
    }


if __name__ == "__main__":
    df_raw = load_raw_dataset(standardize_names=True)
    audit = audit_raw_data_integrity(df_raw)
    print("=== DATA AUDIT SUMMARY ===")
    for k, v in audit.items():
        print(f"  {k}: {v}")
