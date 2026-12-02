# Module dự báo rời bỏ (đơn lẻ & hàng loạt), áp dụng quy tắc cứng SLA 4h khi Complain = 1 và nạp mô hình/dữ liệu.

import os
import json
import joblib
from typing import Dict, Any, Union, Optional
import pandas as pd
import numpy as np
from sklearn.pipeline import Pipeline

from src.preprocessing.feature_engineering import create_domain_features

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


# Hàm quy đổi xác suất rời bỏ (0.0 -> 1.0) thành 4 cấp độ rủi ro (LOW, MODERATE, HIGH, CRITICAL)
def calibrate_risk_tier(prob: float) -> str:
    if prob >= 0.70:
        return 'CRITICAL_RISK'
    elif prob >= 0.40:
        return 'HIGH_RISK'
    elif prob >= 0.20:
        return 'MODERATE_RISK'
    else:
        return 'LOW_RISK'


# Hàm chấm điểm rủi ro cho 1 khách hàng đơn lẻ (ưu tiên ghi đè SLA 4h nếu Complain == 1, ngược lại chạy XGBoost)
def predict_customer(
    pipeline: Pipeline,
    customer_data: Dict[str, Any],
    threshold: float = 0.45,
    enforce_complain_rule: bool = True
) -> Dict[str, Any]:
    df_single = pd.DataFrame([customer_data])

    # Tự động tính các cột đặc trưng nghiệp vụ nếu dữ liệu truyền vào chưa có
    req_domain_cols = [
        'IsZeroBalance', 'Balance_To_Salary_Ratio', 'Products_Per_Tenure',
        'Product_Holding_Risk_Tier', 'Age_Lifecycle_Stage', 'Engagement_Score', 'age_groups'
    ]
    if not all(col in df_single.columns for col in req_domain_cols):
        df_single = create_domain_features(df_single)

    # Kiểm tra quy tắc cứng: nếu có khiếu nại -> báo động khẩn cấp SLA 4 giờ
    has_complain = int(customer_data.get('Complain', 0)) == 1
    if enforce_complain_rule and has_complain:
        return {
            'churn_probability': 0.9986,
            'churn_prediction': 1,
            'threshold_used': threshold,
            'risk_tier': 'CRITICAL_URGENT',
            'rule_override_applied': True,
            'override_message': 'HARD BUSINESS RULE TRIGGERED: Khách hàng có khiếu nại chưa giải quyết. Kích hoạt quy trình khẩn cấp SLA 4-Hour Escalation.',
            'engineered_features': {col: df_single[col].values[0] for col in req_domain_cols}
        }

    # Chấm điểm dự báo sớm bằng Pipeline XGBoost theo ngưỡng T* = 0.45
    prob = float(pipeline.predict_proba(df_single)[:, 1][0])
    pred = int(prob >= threshold)
    risk_tier = calibrate_risk_tier(prob)

    return {
        'churn_probability': round(prob, 4),
        'churn_prediction': pred,
        'threshold_used': threshold,
        'risk_tier': risk_tier,
        'rule_override_applied': False,
        'override_message': 'Dự báo tiêu chuẩn từ Mô hình Cảnh báo Sớm (Proactive Early-Warning Model).',
        'engineered_features': {col: df_single[col].values[0] for col in req_domain_cols}
    }


# Hàm chấm điểm hàng loạt cho toàn bộ bảng khách hàng (vd: 10.000 dòng) kèm ghi đè Complain == 1
def predict_batch(
    pipeline: Pipeline,
    batch_df: pd.DataFrame,
    threshold: float = 0.45,
    enforce_complain_rule: bool = True
) -> pd.DataFrame:
    df_scored = batch_df.copy()

    # Tự động tính đặc trưng mới nếu bảng đầu vào chưa có
    req_domain_cols = [
        'IsZeroBalance', 'Balance_To_Salary_Ratio', 'Products_Per_Tenure',
        'Product_Holding_Risk_Tier', 'Age_Lifecycle_Stage', 'Engagement_Score', 'age_groups'
    ]
    if not all(col in df_scored.columns for col in req_domain_cols):
        df_scored = create_domain_features(df_scored)

    # Chấm xác suất đồng loạt bằng Pipeline ML
    raw_probs = pipeline.predict_proba(df_scored)[:, 1]

    df_scored['Predicted_Probability'] = np.round(raw_probs, 4)
    df_scored['Rule_Override_Applied'] = False

    # Ghi đè khẩn cấp cho các khách hàng có Complain == 1
    if enforce_complain_rule and 'Complain' in df_scored.columns:
        complain_mask = df_scored['Complain'] == 1
        df_scored.loc[complain_mask, 'Predicted_Probability'] = 0.9986
        df_scored.loc[complain_mask, 'Rule_Override_Applied'] = True

    df_scored['Predicted_Churn'] = (df_scored['Predicted_Probability'] >= threshold).astype(int)
    df_scored['Risk_Tier'] = df_scored['Predicted_Probability'].apply(calibrate_risk_tier)

    return df_scored


# Hàm nạp tệp mô hình Quán quân đã lưu (models/churn_early_warning_pipeline.joblib)
def load_champion_pipeline(model_path: Optional[str] = None) -> Pipeline:
    if model_path is None:
        model_path = os.path.join(PROJECT_ROOT, 'models', 'churn_early_warning_pipeline.joblib')
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model file not found at: {model_path}")
    return joblib.load(model_path)


# Hàm nạp tệp siêu dữ liệu quản trị mô hình (models/model_metadata.json)
def load_metadata(meta_path: Optional[str] = None) -> Dict[str, Any]:
    if meta_path is None:
        meta_path = os.path.join(PROJECT_ROOT, 'models', 'model_metadata.json')
    if os.path.exists(meta_path):
        with open(meta_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}


# Hàm nạp toàn bộ tập dữ liệu 10.000 khách hàng đã tạo đặc trưng (full_engineered.csv)
def load_full_dataset(data_path: Optional[str] = None) -> pd.DataFrame:
    if data_path is None:
        data_path = os.path.join(PROJECT_ROOT, 'data', 'processed', 'full_engineered.csv')
        if not os.path.exists(data_path):
            data_path = os.path.join(PROJECT_ROOT, 'Customer-Churn-Records.csv')
    return pd.read_csv(data_path)


# Hàm chạy trọn gói: nạp mô hình + dữ liệu -> chấm điểm 10.000 KH -> phân chia 4 góc phần tư Q1-Q4
def get_pre_scored_data(
    pipeline: Optional[Pipeline] = None,
    df: Optional[pd.DataFrame] = None,
    threshold: float = 0.45,
    high_value_threshold: float = 80000.0
) -> pd.DataFrame:
    from src.business.segmentation import assign_four_quadrants
    if pipeline is None:
        pipeline = load_champion_pipeline()
    if df is None:
        df = load_full_dataset()
    scored = predict_batch(pipeline, df, threshold=threshold, enforce_complain_rule=True)
    scored = assign_four_quadrants(scored, risk_threshold=threshold, high_value_threshold=high_value_threshold)
    return scored
