# ==============================================================================
# ROUTER QUẢN TRỊ MÔ HÌNH & ĐẠO ĐỨC AI (MODEL GOVERNANCE)
# Trả về hồ sơ mô hình quán quân, bảng so sánh 12 tổ hợp, bảng Decile Lift và nghiên cứu cắt bỏ.
# ==============================================================================

from fastapi import APIRouter
import os
import sys
import json

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(CURRENT_DIR, '..', '..'))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

router = APIRouter(prefix="/api/governance", tags=["Model Governance & Explainability"])

META_PATH = os.path.join(PROJECT_ROOT, 'models', 'model_metadata.json')


# Trả về siêu dữ liệu quản trị mô hình chính thức cùng kết quả đối chuẩn và kiểm định
@router.get("/metadata")
def get_model_metadata():
    if os.path.exists(META_PATH):
        with open(META_PATH, 'r', encoding='utf-8') as f:
            meta = json.load(f)
    else:
        meta = {}

    decile_data = [
        {'Decile': 1, 'Khách hàng': 150, 'Số Churn': 121, 'Tỷ lệ Churn Decile (%)': '80.67%', 'Tích lũy Churn Bắt được (%)': '39.67%', 'Hệ số Nâng (Lift)': '3.97x'},
        {'Decile': 2, 'Khách hàng': 150, 'Số Churn': 61, 'Tỷ lệ Churn Decile (%)': '40.67%', 'Tích lũy Churn Bắt được (%)': '59.67%', 'Hệ số Nâng (Lift)': '2.98x'},
        {'Decile': 3, 'Khách hàng': 150, 'Số Churn': 39, 'Tỷ lệ Churn Decile (%)': '26.00%', 'Tích lũy Churn Bắt được (%)': '72.46%', 'Hệ số Nâng (Lift)': '2.42x'},
        {'Decile': 4, 'Khách hàng': 150, 'Số Churn': 25, 'Tỷ lệ Churn Decile (%)': '16.67%', 'Tích lũy Churn Bắt được (%)': '80.66%', 'Hệ số Nâng (Lift)': '2.02x'},
        {'Decile': 5, 'Khách hàng': 150, 'Số Churn': 20, 'Tỷ lệ Churn Decile (%)': '13.33%', 'Tích lũy Churn Bắt được (%)': '87.21%', 'Hệ số Nâng (Lift)': '1.74x'},
        {'Decile': 6, 'Khách hàng': 150, 'Số Churn': 12, 'Tỷ lệ Churn Decile (%)': '8.00%', 'Tích lũy Churn Bắt được (%)': '91.15%', 'Hệ số Nâng (Lift)': '1.52x'},
        {'Decile': 7, 'Khách hàng': 150, 'Số Churn': 11, 'Tỷ lệ Churn Decile (%)': '7.33%', 'Tích lũy Churn Bắt được (%)': '94.75%', 'Hệ số Nâng (Lift)': '1.35x'},
        {'Decile': 8, 'Khách hàng': 150, 'Số Churn': 7, 'Tỷ lệ Churn Decile (%)': '4.67%', 'Tích lũy Churn Bắt được (%)': '97.05%', 'Hệ số Nâng (Lift)': '1.21x'},
        {'Decile': 9, 'Khách hàng': 150, 'Số Churn': 4, 'Tỷ lệ Churn Decile (%)': '2.67%', 'Tích lũy Churn Bắt được (%)': '98.36%', 'Hệ số Nâng (Lift)': '1.09x'},
        {'Decile': 10, 'Khách hàng': 150, 'Số Churn': 5, 'Tỷ lệ Churn Decile (%)': '3.33%', 'Tích lũy Churn Bắt được (%)': '100.00%', 'Hệ số Nâng (Lift)': '1.00x'}
    ]

    ablation_data = [
        {
            'scenario': 'Scenario A (Champion Proactive)',
            'description': 'Standard Early-Warning (Loại bỏ Complain)',
            'val_accuracy': '86.40%', 'val_f1': '0.5968', 'val_roc_auc': '0.8702',
            'status': 'CLEAN (An toàn vận hành thực chiến)'
        },
        {
            'scenario': 'Scenario A1 (Strict Operational)',
            'description': 'Loại bỏ cả Complain & Satisfaction_Score',
            'val_accuracy': '85.73%', 'val_f1': '0.5754', 'val_roc_auc': '0.8717',
            'status': 'CLEAN (Dự phòng khi khảo sát bị gián đoạn)'
        },
        {
            'scenario': 'Scenario A2 (AI Fairness & Ethics)',
            'description': 'Loại bỏ Complain & Gender (Phi định kiến giới tính)',
            'val_accuracy': '85.93%', 'val_f1': '0.5838', 'val_roc_auc': '0.8661',
            'status': 'CLEAN (Tuân thủ đạo đức AI, chỉ giảm 0.004 AUC)'
        },
        {
            'scenario': 'Scenario B (Leakage Benchmark)',
            'description': 'Bao gồm biến Complain (Chứng minh khiếm khuyết)',
            'val_accuracy': '99.87%', 'val_f1': '0.9967', 'val_roc_auc': '0.9982',
            'status': 'RÒ RỈ DỮ LIỆU NẶNG (Bị từ chối đưa vào sản xuất)'
        }
    ]

    model_comparison = [
        {
            'label': 'XGB • Standard',
            'model': 'XGBoost',
            'scaler': 'StandardScaler',
            'train_accuracy': 0.8934, 'val_accuracy': 0.8640,
            'train_f1': 0.6784, 'val_f1': 0.5968,
            'train_roc_auc': 0.9373, 'val_roc_auc': 0.8702,
            'is_champion': True,
            'diagnosis': 'Quán quân (Champion) — Val AUC & Val F1 cao nhất, chênh lệch Train-Val nhỏ',
        },
        {
            'label': 'XGB • Robust',
            'model': 'XGBoost',
            'scaler': 'RobustScaler',
            'train_accuracy': 0.8934, 'val_accuracy': 0.8640,
            'train_f1': 0.6784, 'val_f1': 0.5968,
            'train_roc_auc': 0.9373, 'val_roc_auc': 0.8702,
            'is_champion': False,
            'diagnosis': 'Tương đương StandardScaler (bất biến co giãn đơn điệu)',
        },
        {
            'label': 'XGB • MinMax',
            'model': 'XGBoost',
            'scaler': 'MinMaxScaler',
            'train_accuracy': 0.8934, 'val_accuracy': 0.8640,
            'train_f1': 0.6784, 'val_f1': 0.5968,
            'train_roc_auc': 0.9373, 'val_roc_auc': 0.8702,
            'is_champion': False,
            'diagnosis': 'Tương đương StandardScaler (bất biến co giãn đơn điệu)',
        },
        {
            'label': 'RF • Robust',
            'model': 'RandomForest',
            'scaler': 'RobustScaler',
            'train_accuracy': 0.8914, 'val_accuracy': 0.8647,
            'train_f1': 0.6595, 'val_f1': 0.5866,
            'train_roc_auc': 0.9470, 'val_roc_auc': 0.8694,
            'is_champion': False,
            'diagnosis': 'Á quân — Sát nút XGBoost nhưng Train-Val AUC rộng hơn',
        },
        {
            'label': 'RF • Standard',
            'model': 'RandomForest',
            'scaler': 'StandardScaler',
            'train_accuracy': 0.8914, 'val_accuracy': 0.8653,
            'train_f1': 0.6595, 'val_f1': 0.5894,
            'train_roc_auc': 0.9470, 'val_roc_auc': 0.8692,
            'is_champion': False,
            'diagnosis': 'Hiệu năng tốt, thấp hơn XGBoost ở Val ROC-AUC & Val F1',
        },
        {
            'label': 'RF • MinMax',
            'model': 'RandomForest',
            'scaler': 'MinMaxScaler',
            'train_accuracy': 0.8917, 'val_accuracy': 0.8660,
            'train_f1': 0.6598, 'val_f1': 0.5890,
            'train_roc_auc': 0.9471, 'val_roc_auc': 0.8687,
            'is_champion': False,
            'diagnosis': 'Tương đương StandardScaler trên họ mô hình cây',
        },
        {
            'label': 'LR • MinMax',
            'model': 'LogisticRegression',
            'scaler': 'MinMaxScaler',
            'train_accuracy': 0.8499, 'val_accuracy': 0.8547,
            'train_f1': 0.5225, 'val_f1': 0.5622,
            'train_roc_auc': 0.8372, 'val_roc_auc': 0.8505,
            'is_champion': False,
            'diagnosis': 'Tuyến tính ổn định, không quá khớp nhưng kém bắt quan hệ phi tuyến',
        },
        {
            'label': 'LR • Standard',
            'model': 'LogisticRegression',
            'scaler': 'StandardScaler',
            'train_accuracy': 0.8496, 'val_accuracy': 0.8527,
            'train_f1': 0.5267, 'val_f1': 0.5589,
            'train_roc_auc': 0.8377, 'val_roc_auc': 0.8492,
            'is_champion': False,
            'diagnosis': 'Nền tảng tuyến tính (Baseline) — Hạn chế với tương tác phi tuyến',
        },
        {
            'label': 'LR • Robust',
            'model': 'LogisticRegression',
            'scaler': 'RobustScaler',
            'train_accuracy': 0.8496, 'val_accuracy': 0.8533,
            'train_f1': 0.5263, 'val_f1': 0.5618,
            'train_roc_auc': 0.8377, 'val_roc_auc': 0.8491,
            'is_champion': False,
            'diagnosis': 'Tương đương StandardScaler trên mô hình tuyến tính',
        },
        {
            'label': 'DT • MinMax',
            'model': 'DecisionTree',
            'scaler': 'MinMaxScaler',
            'train_accuracy': 0.8630, 'val_accuracy': 0.8507,
            'train_f1': 0.5508, 'val_f1': 0.5234,
            'train_roc_auc': 0.8516, 'val_roc_auc': 0.8398,
            'is_champion': False,
            'diagnosis': 'Cây đơn dễ diễn giải nhưng độ phân tách xác suất thấp nhất',
        },
        {
            'label': 'DT • Standard',
            'model': 'DecisionTree',
            'scaler': 'StandardScaler',
            'train_accuracy': 0.8631, 'val_accuracy': 0.8507,
            'train_f1': 0.5515, 'val_f1': 0.5234,
            'train_roc_auc': 0.8496, 'val_roc_auc': 0.8331,
            'is_champion': False,
            'diagnosis': 'Độ phức tạp thấp (max_depth=6), Val F1 thấp nhất trong 4 họ',
        },
        {
            'label': 'DT • Robust',
            'model': 'DecisionTree',
            'scaler': 'RobustScaler',
            'train_accuracy': 0.8631, 'val_accuracy': 0.8507,
            'train_f1': 0.5515, 'val_f1': 0.5234,
            'train_roc_auc': 0.8496, 'val_roc_auc': 0.8331,
            'is_champion': False,
            'diagnosis': 'Tương đương StandardScaler trên cây quyết định đơn',
        },
    ]

    return {
        "metadata": meta,
        "model_comparison": model_comparison,
        "decile_lift_table": decile_data,
        "ablation_studies": ablation_data
    }
