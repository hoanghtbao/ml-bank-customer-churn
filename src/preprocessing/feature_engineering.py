# Module kiến tạo đặc trưng nghiệp vụ (Feature Engineering) độc lập theo từng dòng và chia 3 tập Train / Val / Test.

from typing import Tuple, Dict
import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split


# Hàm phân loại nhóm tuổi (age_groups) thành 4 giai đoạn: youth, adult_prime, adult_mature, senior
def categorize_age(row) -> str:
    age = row['Age'] if 'Age' in row else row.get('age', 35)
    if age < 30:
        return 'youth'
    elif age < 45:
        return 'adult_prime'
    elif age < 60:
        return 'adult_mature'
    else:
        return 'senior'


# Hàm tạo 7 đặc trưng nghiệp vụ mới theo từng dòng (không rò rỉ dữ liệu): IsZeroBalance, Balance_To_Salary_Ratio, Products_Per_Tenure, Product_Holding_Risk_Tier, Age_Lifecycle_Stage, Engagement_Score, age_groups
def create_domain_features(df: pd.DataFrame) -> pd.DataFrame:
    df_out = df.copy()

    # 1. Cờ nhị phân tài khoản có số dư bằng 0 EUR (xử lý phân phối hai đỉnh Balance)
    df_out['IsZeroBalance'] = (df_out['Balance'] == 0.0).astype(int)

    # 2. Tỷ lệ Số dư / Thu nhập ước tính (cộng 1.0 ở mẫu số để tránh chia cho 0)
    salary_safe = df_out['EstimatedSalary'].fillna(0.0).clip(lower=0.0) + 1.0
    balance_safe = df_out['Balance'].fillna(0.0).clip(lower=0.0)
    df_out['Balance_To_Salary_Ratio'] = np.round(balance_safe / salary_safe, 4)

    # 3. Tốc độ sở hữu sản phẩm theo năm gắn bó (cộng 1.0 để tránh chia cho 0 khi Tenure = 0)
    tenure_safe = df_out['Tenure'].fillna(0.0).clip(lower=0.0) + 1.0
    products_safe = df_out['NumOfProducts'].fillna(1.0)
    df_out['Products_Per_Tenure'] = np.round(products_safe / tenure_safe, 4)

    # 4. Phân tầng rủi ro đường cong chữ U ngược của Số lượng sản phẩm (2 SP tối ưu, 1 SP trung bình, 3-4 SP nguy kịch)
    def classify_product_risk(num_prod: int) -> str:
        if num_prod == 2:
            return 'Optimal'
        elif num_prod == 1:
            return 'Moderate_Risk'
        else:
            return 'Extreme_Danger'

    df_out['Product_Holding_Risk_Tier'] = df_out['NumOfProducts'].apply(classify_product_risk)

    # 5. Phân nhóm vòng đời độ tuổi cố định 5 mốc (<30, 30-40, 41-50, 51-60, >60)
    age_bins = [0, 30, 40, 50, 60, 150]
    age_labels = ['<30', '30-40', '41-50', '51-60', '>60']
    df_out['Age_Lifecycle_Stage'] = pd.cut(
        df_out['Age'],
        bins=age_bins,
        labels=age_labels,
        right=True
    ).astype(str)

    # 6. Điểm gắn kết hành vi tổng hợp (thang 0 đến 4 từ Active, Thẻ tín dụng và dùng đúng 2 SP)
    active_comp = df_out['IsActiveMember'].fillna(0).astype(int) * 2
    crcard_comp = df_out['HasCrCard'].fillna(0).astype(int) * 1
    optimal_prod_comp = (df_out['NumOfProducts'] == 2).astype(int) * 1
    df_out['Engagement_Score'] = (active_comp + crcard_comp + optimal_prod_comp).astype(int)

    # 7. Nhóm tuổi vòng đời phục vụ trực quan hóa EDA (age_groups)
    df_out['age_groups'] = df_out.apply(categorize_age, axis=1)

    return df_out


# Hàm chia dữ liệu thành 3 tập phân tầng độc lập: Train (70%), Validation (15%) và Test (15%) theo random_state=42
def split_dataset_3way(
    df: pd.DataFrame,
    target_col: str = 'Exited',
    train_ratio: float = 0.70,
    val_ratio: float = 0.15,
    test_ratio: float = 0.15,
    random_state: int = 42
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    total_ratio = train_ratio + val_ratio + test_ratio
    if not np.isclose(total_ratio, 1.0):
        raise ValueError(f"Sum of ratios must equal 1.0, got {total_ratio}")

    if target_col not in df.columns:
        raise KeyError(f"Target column '{target_col}' not found in DataFrame.")

    # Lần chia 1: Tách tập Huấn luyện (70%) khỏi phần còn lại (30% = Val + Test)
    temp_ratio = val_ratio + test_ratio
    train_df, temp_df = train_test_split(
        df,
        test_size=temp_ratio,
        stratify=df[target_col],
        random_state=random_state
    )

    # Lần chia 2: Chia đôi phần 30% còn lại thành Validation (15%) và Test (15%)
    relative_test_ratio = test_ratio / temp_ratio
    val_df, test_df = train_test_split(
        temp_df,
        test_size=relative_test_ratio,
        stratify=temp_df[target_col],
        random_state=random_state
    )

    return (
        train_df.reset_index(drop=True),
        val_df.reset_index(drop=True),
        test_df.reset_index(drop=True)
    )


# Hàm lưu 3 tập dữ liệu train.csv, val.csv và test.csv vào thư mục data/processed/
def save_processed_splits(
    train_df: pd.DataFrame,
    val_df: pd.DataFrame,
    test_df: pd.DataFrame,
    output_dir: str = 'data/processed'
) -> Dict[str, str]:
    os.makedirs(output_dir, exist_ok=True)

    paths = {
        'train': os.path.join(output_dir, 'train.csv'),
        'val': os.path.join(output_dir, 'val.csv'),
        'test': os.path.join(output_dir, 'test.csv'),
    }

    train_df.to_csv(paths['train'], index=False)
    val_df.to_csv(paths['val'], index=False)
    test_df.to_csv(paths['test'], index=False)

    return paths
