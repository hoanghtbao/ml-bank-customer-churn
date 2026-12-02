# ==============================================================================
# KIỂM THỬ ĐƠN VỊ CHO MÔ-ĐUN LÀM SẠCH DỮ LIỆU (src.data.clean_data)
# ==============================================================================

import os
import pytest
import pandas as pd
from src.data.load_data import load_raw_dataset, RAW_DATA_PATH
from src.data.clean_data import (
    clean_technical_data,
    validate_domain_ranges,
    save_interim_dataset,
    INTERIM_DATA_PATH
)


@pytest.fixture
def raw_df():
    return load_raw_dataset(RAW_DATA_PATH)


@pytest.fixture
def cleaned_df(raw_df):
    return clean_technical_data(raw_df)


# Kiểm tra tập dữ liệu sau làm sạch vẫn giữ nguyên 10.000 dòng và thêm cột cờ lỗi font
def test_clean_technical_data_shape_and_columns(cleaned_df):
    assert cleaned_df.shape[0] == 10000
    # 18 cột gốc đã chuẩn hóa tên + 1 cột cờ (Surname_Encoding_Issue) = 19 cột
    assert cleaned_df.shape[1] == 19
    assert "Satisfaction_Score" in cleaned_df.columns
    assert "Card_Type" in cleaned_df.columns
    assert "Point_Earned" in cleaned_df.columns
    assert "Surname_Encoding_Issue" in cleaned_df.columns
    assert "Satisfaction Score" not in cleaned_df.columns


# Xác nhận cột Surname không còn ký tự '?' và gắn đúng 92 cờ lỗi mã hóa
def test_surname_encoding_sanitization(cleaned_df):
    assert cleaned_df["Surname"].str.contains(r"\?").sum() == 0, "Surname still contains '?'"
    assert cleaned_df["Surname_Encoding_Issue"].sum() == 92, "Expected 92 encoding issue flags"


# Kiểm tra quy tắc miền giá trị phải đạt 0 vi phạm trên tập dữ liệu đã làm sạch
def test_validate_domain_ranges_passes(cleaned_df):
    is_valid, violations = validate_domain_ranges(cleaned_df)
    assert is_valid is True, f"Validation failed with: {violations}"
    assert len(violations) == 0


# Kiểm tra hàm kiểm định miền giá trị phát hiện đúng các giá trị ngoài biên hợp lệ
def test_validate_domain_ranges_catches_violations(cleaned_df):
    corrupted_df = cleaned_df.copy()
    corrupted_df.loc[0, "CreditScore"] = 250  # Nhỏ hơn ngưỡng tối thiểu 300
    corrupted_df.loc[1, "Age"] = 120          # Vượt quá ngưỡng tối đa 100
    corrupted_df.loc[2, "Balance"] = -50.0    # Số dư âm bất hợp lệ (< 0)

    is_valid, violations = validate_domain_ranges(corrupted_df)
    assert is_valid is False
    assert len(violations) == 3


# Kiểm tra tệp dữ liệu trung gian được lưu thành công và đọc lại đúng kích thước
def test_save_interim_dataset(cleaned_df):
    out_path = save_interim_dataset(cleaned_df)
    assert os.path.exists(out_path)
    loaded_interim = pd.read_csv(out_path)
    assert loaded_interim.shape == (10000, 19)
