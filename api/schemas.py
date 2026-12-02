# ==============================================================================
# KHAI BÁO CẤU TRÚC DỮ LIỆU PYDANTIC (SCHEMAS) CHO BACKEND FASTAPI
# Miền nghiệp vụ: Ngân hàng Bán lẻ BB Bank (Pháp, Đức, Tây Ban Nha).
# ==============================================================================

from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# Dữ liệu đầu vào để chấm điểm rủi ro rời bỏ cho một khách hàng đơn lẻ
class CustomerProfileInput(BaseModel):
    CustomerId: Optional[int] = Field(default=15700001, description="Mã định danh khách hàng")
    Surname: str = Field(default="Müller", description="Họ khách hàng")
    CreditScore: int = Field(default=680, ge=350, le=850, description="Điểm tín dụng (350-850)")
    Geography: str = Field(default="Germany", description="Quốc gia: France, Germany hoặc Spain")
    Gender: str = Field(default="Male", description="Giới tính: Male hoặc Female")
    Age: int = Field(default=45, ge=18, le=100, description="Độ tuổi khách hàng")
    Tenure: int = Field(default=5, ge=0, le=10, description="Số năm gắn bó với ngân hàng")
    Balance: float = Field(default=120000.0, ge=0.0, description="Số dư tài khoản (EUR)")
    NumOfProducts: int = Field(default=2, ge=1, le=4, description="Số lượng sản phẩm đang sử dụng")
    HasCrCard: int = Field(default=1, ge=0, le=1, description="Sở hữu thẻ tín dụng (0 hoặc 1)")
    IsActiveMember: int = Field(default=1, ge=0, le=1, description="Trạng thái hoạt động tích cực (0 hoặc 1)")
    EstimatedSalary: float = Field(default=90000.0, ge=0.0, description="Thu nhập ước tính hàng năm (EUR)")
    Satisfaction_Score: Optional[int] = Field(default=3, ge=1, le=5, description="Điểm khảo sát mức độ hài lòng")
    Card_Type: Optional[str] = Field(default="DIAMOND", description="Hạng thẻ: SILVER, GOLD, PLATINUM, DIAMOND")
    Point_Earned: Optional[int] = Field(default=600, ge=0, description="Điểm thưởng tích lũy")
    Complain: Optional[int] = Field(default=0, ge=0, le=1, description="Cờ khiếu nại chưa xử lý (0 hoặc 1)")
    rm_name: Optional[str] = Field(default="Chuyên viên RM BB Bank", description="Tên chuyên viên quan hệ khách hàng (RM)")


# Dữ liệu trả về cho yêu cầu chấm điểm đơn lẻ và tư vấn giữ chân khách hàng
class SinglePredictionResponse(BaseModel):
    CustomerId: int
    Surname: str
    churn_probability: float
    churn_prediction: int
    threshold_used: float
    risk_tier: str
    rule_override_applied: bool
    override_message: str
    annual_customer_value_eur: float
    action_cost_eur: float
    break_even_threshold: float
    expected_net_gain_eur: float
    next_best_action: Dict[str, Any]
    call_script: str
    engineered_features: Dict[str, Any]


# Dữ liệu đầu vào cho bài toán mô phỏng độ nhạy giả định (What-If)
class WhatIfRequest(BaseModel):
    customer: CustomerProfileInput
    sim_is_active: int = Field(ge=0, le=1)
    sim_num_products: int = Field(ge=1, le=4)
    sim_balance: float = Field(ge=0.0)


# Dữ liệu trả về cho bài toán mô phỏng giả định (What-If)
class WhatIfResponse(BaseModel):
    original_probability: float
    simulated_probability: float
    delta_probability: float
    is_risk_reduced: bool
    recommendation_note: str


# Dữ liệu đầu vào cho mô phỏng hiệu quả tài chính ROI phân tầng theo thời gian thực
class RoiSimulateRequest(BaseModel):
    vip_cost: float = Field(default=150.0, ge=10.0, le=1000.0)
    std_cost: float = Field(default=25.0, ge=5.0, le=500.0)
    vip_save_rate: float = Field(default=0.40, ge=0.05, le=0.95)
    std_save_rate: float = Field(default=0.25, ge=0.05, le=0.95)
    margin_rate: float = Field(default=0.05, ge=0.005, le=0.20)
    base_service_fee: float = Field(default=200.0, ge=0.0, le=2000.0)


# Dữ liệu đầu vào để xuất danh sách khách hàng đã chấm điểm ra tệp Excel (.xlsx)
class BatchExportExcelRequest(BaseModel):
    sheet_name: str = Field(default="Sheet1_Top_150")
    filter_summary: str = Field(default="Tất cả thị trường")
    records: List[Dict[str, Any]] = Field(default_factory=list)


# Thông tin đăng nhập cho tài khoản nội bộ được cấp phép trên BB Bank DSS
class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=120, description="Email tài khoản nội bộ được cấp phép")
    password: str = Field(..., min_length=1, max_length=128, description="Mật khẩu tài khoản")
    remember_me: bool = Field(default=False, description="Duy trì phiên đăng nhập trong 7 ngày")


# Hồ sơ tài khoản vận hành trả về sau khi xác thực thành công
class AuthUserProfile(BaseModel):
    email: str
    full_name: str
    initials: str
    role: str
    department: str
    clearance: str
    permissions: List[str]


# Phản hồi đăng nhập kèm mã phiên đã ký số và thông tin người dùng
class LoginResponse(BaseModel):
    authenticated: bool
    access_token: str
    token_type: str = "Bearer"
    expires_in: int
    user: AuthUserProfile


# Phản hồi xác nhận đăng xuất phiên làm việc
class LogoutResponse(BaseModel):
    authenticated: bool = False
    message: str
