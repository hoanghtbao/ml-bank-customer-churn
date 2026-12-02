# Module giải thích mô hình AI (XGBoost) bằng SHAP ở cả mức toàn cục và cục bộ.

from typing import List, Dict, Any, Tuple
import os
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import shap
from sklearn.pipeline import Pipeline


# Hàm tách bộ tiền xử lý & mô hình cây từ Pipeline để khởi tạo SHAP TreeExplainer
def get_tree_explainer_and_features(
    pipeline: Pipeline,
    df_sample: pd.DataFrame,
    feature_cols: List[str]
) -> Tuple[shap.TreeExplainer, np.ndarray, List[str]]:
    preprocessor = pipeline.named_steps['preprocessor']
    classifier = pipeline.named_steps['classifier']

    X_trans = preprocessor.transform(df_sample[feature_cols])
    raw_feature_names = preprocessor.get_feature_names_out()

    # Bỏ tiền tố 'num__', 'cat__' để tên đặc trưng hiển thị gọn trên biểu đồ
    cleaned_feature_names = [
        f.replace('num__', '').replace('cat__', '') for f in raw_feature_names
    ]

    explainer = shap.TreeExplainer(classifier)
    return explainer, X_trans, cleaned_feature_names


# Hàm vẽ và lưu biểu đồ SHAP Beeswarm toàn cục (fig_14) xếp hạng tác động của các đặc trưng
def plot_and_save_shap_summary(
    explainer: shap.TreeExplainer,
    X_trans: np.ndarray,
    feature_names: List[str],
    output_path: str = 'reports/figures/fig_14_shap_summary.png',
    max_display: int = 15
) -> None:
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    shap_vals = explainer(X_trans)
    shap_vals.feature_names = feature_names

    plt.figure(figsize=(10, 7))
    shap.plots.beeswarm(shap_vals, max_display=max_display, show=False)
    plt.title("Biểu đồ Phân bổ Đóng góp Đặc trưng Toàn cục (Global SHAP Beeswarm Plot)", fontsize=12, pad=15)
    plt.tight_layout()
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()


# Hàm vẽ và lưu biểu đồ SHAP Waterfall cục bộ (fig_15) giải thích rủi ro cho 1 khách hàng cụ thể
def plot_and_save_shap_waterfall(
    explainer: shap.TreeExplainer,
    X_trans: np.ndarray,
    feature_names: List[str],
    sample_index: int = 0,
    output_path: str = 'reports/figures/fig_15_shap_waterfall_sample.png',
    max_display: int = 10
) -> None:
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    shap_vals = explainer(X_trans)
    shap_vals.feature_names = feature_names

    plt.figure(figsize=(9, 6))
    shap.plots.waterfall(shap_vals[sample_index], max_display=max_display, show=False)
    plt.title(f"Giải thích Rủi ro Cục bộ Khách hàng Mẫu #{sample_index} (Local SHAP Waterfall)", fontsize=11, pad=15)
    plt.tight_layout()
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    plt.close()


# Hàm trích xuất Top N yếu tố đẩy tăng hoặc kéo giảm rủi ro mạnh nhất cho 1 khách hàng
def get_customer_top_drivers(
    explainer: shap.TreeExplainer,
    pipeline: Pipeline,
    customer_df: pd.DataFrame,
    feature_cols: List[str],
    top_n: int = 3
) -> List[Dict[str, Any]]:
    preprocessor = pipeline.named_steps['preprocessor']
    X_trans = preprocessor.transform(customer_df[feature_cols])
    raw_feature_names = preprocessor.get_feature_names_out()
    cleaned_names = [f.replace('num__', '').replace('cat__', '') for f in raw_feature_names]

    shap_vals = explainer(X_trans)
    values = shap_vals[0].values

    drivers = []
    for name, val in zip(cleaned_names, values):
        drivers.append({
            'Feature': name,
            'SHAP_Value': round(float(val), 4),
            'Impact': 'Tăng rủi ro (Risk Factor)' if val > 0 else 'Giảm rủi ro (Protective Factor)'
        })

    # Sắp xếp giảm dần theo độ lớn tuyệt đối |SHAP_Value| để lấy Top N yếu tố chính
    drivers_sorted = sorted(drivers, key=lambda x: abs(x['SHAP_Value']), reverse=True)
    return drivers_sorted[:top_n]
