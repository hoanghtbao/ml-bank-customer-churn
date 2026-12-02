# ==============================================================================
# KIỂM THỬ ĐƠN VỊ CHO MÔ-ĐUN KIỂM ĐỊNH THỐNG KÊ (src.eda.statistical_tests)
# ==============================================================================

import os
import pytest
import pandas as pd
import numpy as np
from src.data.clean_data import clean_technical_data
from src.data.load_data import load_raw_dataset, RAW_DATA_PATH
from src.eda.statistical_tests import (
    calculate_categorical_association,
    calculate_continuous_difference,
    calculate_woe_iv,
    calculate_vif_dataframe
)


@pytest.fixture(scope="module")
def cleaned_df():
    raw_df = load_raw_dataset(RAW_DATA_PATH)
    return clean_technical_data(raw_df)


# Kiểm thử Chi-Square và hệ số Cramer's V trên biến Quốc gia (Geography)
def test_calculate_categorical_association(cleaned_df):
    res = calculate_categorical_association(cleaned_df, "Geography", "Exited")
    assert res["test"] == "Chi-Square"
    assert res["p_value"] < 0.05
    assert 0.0 <= res["effect_size"] <= 1.0
    assert res["dof"] == 2


# Kiểm thử Welch's t-test và Mann-Whitney U trên biến Độ tuổi (Age)
def test_calculate_continuous_difference(cleaned_df):
    res = calculate_continuous_difference(cleaned_df, "Age", "Exited")
    assert res["mean_1"] > res["mean_0"]  # Nhóm khách hàng rời bỏ có tuổi trung bình cao hơn
    assert res["welch_p_value"] < 0.001
    assert res["mann_whitney_p_value"] < 0.001
    assert res["cohens_d"] > 0.5  # Mức độ tác động trung bình đến lớn


# Xác nhận biến Age có chỉ số IV cao còn EstimatedSalary có IV rất thấp (< 0,05)
def test_calculate_woe_iv_ranking(cleaned_df):
    _, iv_age = calculate_woe_iv(cleaned_df, "Age", "Exited", bins=5)
    _, iv_salary = calculate_woe_iv(cleaned_df, "EstimatedSalary", "Exited", bins=5)

    assert iv_age > 0.30, f"Expected Age IV > 0.30, got {iv_age}"
    assert iv_salary < 0.05, f"Expected EstimatedSalary IV < 0.05, got {iv_salary}"


# Kiểm tra bảng VIF và đảm bảo các biến số đều có VIF < 5 (không đa cộng tuyến nghiêm trọng)
def test_calculate_vif_dataframe(cleaned_df):
    num_cols = ["CreditScore", "Age", "Tenure", "Balance", "NumOfProducts", "EstimatedSalary", "Point_Earned"]
    vif_df = calculate_vif_dataframe(cleaned_df, num_cols)
    assert len(vif_df) == len(num_cols)
    assert (vif_df["VIF"] < 5.0).all(), "Detected multicollinearity with VIF >= 5.0"
