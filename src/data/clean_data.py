# Module làm sạch kỹ thuật, chuẩn hóa lược đồ cột, xử lý lỗi font họ tên và kiểm toán miền giá trị.

import os
from typing import Dict, List, Tuple
import pandas as pd
import numpy as np

from src.data.load_data import (
    load_raw_dataset,
    RAW_DATA_PATH,
    COLUMN_RENAME_MAP
)

INTERIM_DATA_PATH = os.path.join("data", "interim", "churn_technical_cleaned.csv")

# Tập giá trị hợp lệ của các thuộc tính phân loại nghiệp vụ ngân hàng
VALID_GEOGRAPHIES = {"France", "Germany", "Spain"}
VALID_GENDERS = {"Male", "Female"}
VALID_CARD_TYPES = {"DIAMOND", "GOLD", "SILVER", "PLATINUM"}


# Hàm làm sạch kỹ thuật: đổi tên cột snake_case, gắn cờ & xóa ký tự '?' ở Surname và chuẩn hóa kiểu dữ liệu
def clean_technical_data(df: pd.DataFrame) -> pd.DataFrame:
    cleaned_df = df.copy()

    # 1. Chuẩn hóa tên cột chứa khoảng trắng sang snake_case
    cleaned_df = cleaned_df.rename(columns=COLUMN_RENAME_MAP)

    # 2. Xử lý lỗi mã hóa ký tự '?' ở cột họ khách hàng (Surname)
    # Gắn cờ truy vết Surname_Encoding_Issue = 1 cho các dòng bị lỗi font gốc
    cleaned_df["Surname_Encoding_Issue"] = cleaned_df["Surname"].str.contains(r"\?", na=False).astype(int)
    # Loại bỏ ký tự '?' để hiển thị sạch trên giao diện Web và phiếu tư vấn RM
    cleaned_df["Surname"] = cleaned_df["Surname"].str.replace(r"\?", "", regex=True).str.strip()
    # Phòng ngừa trường hợp chuỗi rỗng sau khi xóa ký tự lỗi
    cleaned_df["Surname"] = cleaned_df["Surname"].replace("", "Unknown")

    # 3. Ép kiểu dữ liệu chuẩn cho từng nhóm cột (int64, float64, str)
    int_cols = [
        "RowNumber", "CustomerId", "CreditScore", "Age", "Tenure",
        "NumOfProducts", "HasCrCard", "IsActiveMember", "Exited",
        "Complain", "Satisfaction_Score", "Point_Earned", "Surname_Encoding_Issue"
    ]
    float_cols = ["Balance", "EstimatedSalary"]
    str_cols = ["Surname", "Geography", "Gender", "Card_Type"]

    for col in int_cols:
        if col in cleaned_df.columns:
            cleaned_df[col] = cleaned_df[col].astype(np.int64)

    for col in float_cols:
        if col in cleaned_df.columns:
            cleaned_df[col] = cleaned_df[col].astype(np.float64)

    for col in str_cols:
        if col in cleaned_df.columns:
            cleaned_df[col] = cleaned_df[col].astype(str).str.strip()

    return cleaned_df


# Hàm kiểm toán 15 quy tắc miền giá trị nghiệp vụ trên tập dữ liệu đã làm sạch
def validate_domain_ranges(df: pd.DataFrame) -> Tuple[bool, List[str]]:
    violations = []

    # Kiểm tra điểm tín dụng CreditScore trong đoạn [300, 850]
    invalid_cs = df[(df["CreditScore"] < 300) | (df["CreditScore"] > 850)]
    if not invalid_cs.empty:
        violations.append(f"CreditScore out of bounds [300, 850]: {len(invalid_cs)} rows")

    # Kiểm tra quốc gia thuộc tập {France, Germany, Spain}
    invalid_geo = df[~df["Geography"].isin(VALID_GEOGRAPHIES)]
    if not invalid_geo.empty:
        violations.append(f"Invalid Geography values found: {invalid_geo['Geography'].unique()}")

    # Kiểm tra giới tính thuộc tập {Male, Female}
    invalid_gender = df[~df["Gender"].isin(VALID_GENDERS)]
    if not invalid_gender.empty:
        violations.append(f"Invalid Gender values found: {invalid_gender['Gender'].unique()}")

    # Kiểm tra độ tuổi khách hàng trong đoạn [18, 100]
    invalid_age = df[(df["Age"] < 18) | (df["Age"] > 100)]
    if not invalid_age.empty:
        violations.append(f"Age out of bounds [18, 100]: {len(invalid_age)} rows")

    # Kiểm tra số năm gắn bó Tenure trong đoạn [0, 10]
    invalid_tenure = df[(df["Tenure"] < 0) | (df["Tenure"] > 10)]
    if not invalid_tenure.empty:
        violations.append(f"Tenure out of bounds [0, 10]: {len(invalid_tenure)} rows")

    # Kiểm tra số dư tài khoản không âm (Balance >= 0)
    invalid_bal = df[df["Balance"] < 0]
    if not invalid_bal.empty:
        violations.append(f"Negative Balance found: {len(invalid_bal)} rows")

    # Kiểm tra số lượng sản phẩm trong đoạn [1, 4]
    invalid_prod = df[(df["NumOfProducts"] < 1) | (df["NumOfProducts"] > 4)]
    if not invalid_prod.empty:
        violations.append(f"NumOfProducts out of bounds [1, 4]: {len(invalid_prod)} rows")

    # Kiểm tra các cột nhị phân chỉ nhận giá trị {0, 1}
    for b_col in ["HasCrCard", "IsActiveMember", "Exited", "Complain"]:
        invalid_binary = df[~df[b_col].isin({0, 1})]
        if not invalid_binary.empty:
            violations.append(f"Invalid binary values in {b_col}: {invalid_binary[b_col].unique()}")

    # Kiểm tra điểm hài lòng Satisfaction_Score trong thang [1, 5]
    invalid_sat = df[(df["Satisfaction_Score"] < 1) | (df["Satisfaction_Score"] > 5)]
    if not invalid_sat.empty:
        violations.append(f"Satisfaction_Score out of bounds [1, 5]: {len(invalid_sat)} rows")

    # Kiểm tra hạng thẻ thuộc tập {DIAMOND, GOLD, SILVER, PLATINUM}
    invalid_card = df[~df["Card_Type"].isin(VALID_CARD_TYPES)]
    if not invalid_card.empty:
        violations.append(f"Invalid Card_Type found: {invalid_card['Card_Type'].unique()}")

    # Kiểm tra điểm thưởng tích lũy trong đoạn [0, 1000]
    invalid_pts = df[(df["Point_Earned"] < 0) | (df["Point_Earned"] > 1000)]
    if not invalid_pts.empty:
        violations.append(f"Point_Earned out of bounds [0, 1000]: {len(invalid_pts)} rows")

    # Kiểm tra thu nhập ước tính luôn dương (EstimatedSalary > 0)
    invalid_sal = df[df["EstimatedSalary"] <= 0]
    if not invalid_sal.empty:
        violations.append(f"EstimatedSalary <= 0 found: {len(invalid_sal)} rows")

    return (len(violations) == 0, violations)


# Hàm lưu bảng dữ liệu sạch kỹ thuật ra thư mục trung gian data/interim/
def save_interim_dataset(df: pd.DataFrame, output_path: str = INTERIM_DATA_PATH) -> str:
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    df.to_csv(output_path, index=False, encoding="utf-8")
    return output_path


if __name__ == "__main__":
    print("Executing technical data cleansing...")
    raw_df = load_raw_dataset(RAW_DATA_PATH)
    clean_df = clean_technical_data(raw_df)
    is_valid, issues = validate_domain_ranges(clean_df)
    print(f"Domain validation passed: {is_valid}")
    if not is_valid:
        print(f"Issues: {issues}")
    out_file = save_interim_dataset(clean_df)
    print(f"Saved cleaned interim dataset to: {out_file} ({clean_df.shape[0]} rows x {clean_df.shape[1]} cols)")
