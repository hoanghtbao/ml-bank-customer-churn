# BÁO CÁO TIẾN ĐỘ TỔNG THỂ & NHẬT KÝ CÁC THAY ĐỔI SO VỚI KẾ HOẠCH DỰ ÁN (PROGRESS & CHANGELOG REPORT)

* **Dự án:** Hệ thống Cảnh báo Sớm Rời bỏ & Tư vấn Giữ chân Khách hàng Ngân hàng Bán lẻ (*BB Bank Customer Churn Early-Warning & Retention DSS*)
* **Ngày cập nhật:** 03/12/2026
* **Trạng thái tổng thể:** **Hoàn thành 100% (8/8 Giai đoạn + 24 hạng mục nâng cấp mở rộng)**
* **Quy tắc quản trị:** Mọi chỉnh sửa, nâng cấp hoặc điều chỉnh kiến trúc so với bản Kế hoạch gốc (`PROJECT_PLAN_BANK_CUSTOMER_CHURN.md`) đều được ghi nhận minh bạch tại báo cáo này để phục vụ tra cứu, bảo trì và bảo vệ đồ án.

---

## 1. BẢNG TỔNG HỢP TIẾN ĐỘ THỰC HIỆN THEO KẾ HOẠCH (STAGES 0 $\rightarrow$ 7)

| Giai đoạn | Hạng mục Công việc Cốt lõi | Trạng thái | Tệp Đầu ra / Minh chứng |
| :--- | :--- | :---: | :--- |
| **Giai đoạn 0** | Khởi tạo cấu trúc dự án Enterprise, kiểm tra môi trường & bảo toàn dữ liệu gốc | ✅ **100%** | `data/raw/Customer-Churn-Records.csv`, `tests/test_environment.py` |
| **Giai đoạn 1** | Business Understanding (Hồ sơ BB Bank) & Kiểm toán Chất lượng Dữ liệu (18 cột) | ✅ **100%** | `src/data/load_data.py`, `reports/01_data_quality_audit_report.md` |
| **Giai đoạn 2** | Làm sạch Kỹ thuật (Chuẩn hóa tên cột, xử lý 92 lỗi font `?` ở `Surname` kèm cờ `Surname_Encoding_Issue`) | ✅ **100%** | `src/data/clean_data.py`, `data/interim/churn_technical_cleaned.csv` (19 cột) |
| **Giai đoạn 3** | EDA Chuẩn Ngân hàng (Đơn biến, Nhị biến, Đa biến, Kiểm định giả thuyết, Holm-Bonferroni, WoE/IV, VIF) | ✅ **100%** | `src/eda/statistical_tests.py`, `reports/02_eda_diagnostic_report.md`, `fig_01` $\rightarrow$ `fig_13` |
| **Giai đoạn 4** | Kỹ thuật Đặc trưng Nghiệp vụ (Feature Engineering) & Chia 3 tập Phân tầng (`70% Train / 15% Val / 15% Test`) | ✅ **100%** | `src/preprocessing/feature_engineering.py`, `data/processed/{train,val,test,full_engineered}.csv` |
| **Giai đoạn 5** | Huấn luyện 12 Tổ hợp (`4 Models × 3 Scalers`), 4 Kịch bản Ablation, Tối ưu Ngưỡng $T^*$, Bootstrap CI, Decile Lift & Giải thích SHAP | ✅ **100%** | `src/modeling/{train,evaluate,shap_explain}.py`, `models/churn_early_warning_pipeline.joblib`, `reports/03_model_evaluation_report.md`, `fig_14` $\rightarrow$ `fig_16` |
| **Giai đoạn 6** | Phân tích Đề xuất (Prescriptive Analytics): Ma trận 4 Quadrants, Động cơ Next-Best-Action, Kịch bản RM & Mô hình Tiered ROI | ✅ **100%** | `src/business/{segmentation,retention_advisor}.py`, `reports/04_business_strategy_playbook.md`, `fig_17` $\rightarrow$ `fig_18` |
| **Giai đoạn 7** | Triển khai Phần mềm Web Hỗ trợ Ra Quyết định (DSS GUI), Tích hợp Cổng Đăng nhập Nội bộ, Bản đồ GIS, Lưới Excel, Đối chuẩn 12 Mô hình & Kiểm thử Tự động Toàn diện | ✅ **100%** | `api/`, `frontend/`, `Project_Source_Code.ipynb`, `tests/` (51/51 tests PASS) |

---

## 2. CHI TIẾT CÁC THAY ĐỔI & NÂNG CẤP KHÁC VỚI KẾ HOẠCH DỰ ÁN BAN ĐẦU (PLAN DEVIATIONS & UPGRADES)

Trong quá trình triển khai thực tế và tối ưu hóa hệ thống theo chuẩn kỹ thuật doanh nghiệp, dự án đã thực hiện các thay đổi và nâng cấp quan trọng sau so với bản kế hoạch ban đầu:

---

### Thay đổi 1: Chuyển đổi Kiến trúc Giao diện từ Streamlit GUI sang Full-Stack Next.js 16 + FastAPI (Xóa bỏ hoàn toàn Streamlit)

* **Trong Kế hoạch gốc (Giai đoạn 7):**
  * Dự kiến xây dựng giao diện bằng **Streamlit** (`app/Home.py` và `app/pages/1..5`).
* **Thực tế triển khai & Lý do thay đổi:**
  * Giao diện Streamlit gặp hạn chế về tốc độ phản hồi (mỗi lần kéo thanh trượt phải chạy lại toàn bộ script gây giật/lag ~1 giây) và khả năng tùy biến giao diện hạn chế.
  * **Nâng cấp:** Chuyển sang kiến trúc Web Doanh nghiệp hiện đại gồm:
    1. **Backend REST API (`api/`):** Xây dựng bằng **FastAPI + Uvicorn** (chạy tại cổng `8000`), tách biệt hoàn toàn tầng tính toán ML với tầng hiển thị, thời gian phản hồi `< 15ms`.
    2. **Frontend Web App (`frontend/`):** Xây dựng bằng **Next.js 16 (App Router) + TypeScript + Tailwind CSS + Recharts + Lucide Icons** (chạy tại cổng `3000`).
    3. **Loại bỏ thư mục `app/` (Streamlit):** Đã xóa hoàn toàn thư mục `app/` (2.176 dòng code Streamlit cũ) để dự án gọn gàng, không bị trùng lặp 2 giao diện.
    4. **Tích hợp thanh điều hướng thu gọn (Collapsible Sidebar) & TopNavbar:** Cho phép đóng/mở thanh công cụ mượt mà 60fps, tự động lưu trạng thái vào `localStorage`, kèm đồng hồ giờ chuẩn thị trường Châu Âu (Frankfurt CET) và đèn báo kết nối FastAPI trực tiếp.

---

### Thay đổi 2: Bổ sung Bản đồ Địa lý Thực tế 3 Quốc gia (`React-Leaflet` + `OpenStreetMap` + `GeoJSON`) trên Trang chủ

* **Trong Kế hoạch gốc:**
  * Không có bản đồ địa lý tương tác trên trang chủ (chỉ có thẻ KPI và biểu đồ cột).
* **Nâng cấp đã thực hiện:**
  * Nhúng trực tiếp **Bản đồ Địa lý Thực tế (`React-Leaflet` + `OpenStreetMap`)** làm tâm điểm đầu tiên khi mở giao diện Web (`http://localhost:3000`).
  * Hỗ trợ 4 lớp bản đồ nền: **🌍 OpenStreetMap Chuẩn**, **🗺️ Google Voyager Style**, **🛰️ Vệ tinh thực tế (Esri World Imagery)** và **🌙 FinTech Dark**.
  * Sử dụng dữ liệu biên giới thật **GeoJSON (`frontend/public/geo/tri_market_countries.json`)** để tô màu chính xác lãnh thổ đất liền của 3 nước.
  * **Đồng nhất 100% với Database gốc (`Customer-Churn-Records.csv`):** Chỉ đặt **đúng 3 Trạm phát sáng Quốc gia duy nhất** đại diện cho 3 giá trị của cột `Geography` (`Germany: 2.509 KH - Churn 32,44%`, `France: 5.014 KH - Churn 16,17%`, `Spain: 2.477 KH - Churn 16,67%`), không tạo các chấm chi nhánh giả định gây hiểu nhầm. Khi click vào từng nước, bảng bên phải hiển thị đầy đủ thống kê từ CSV và cơ cấu 4 nhóm `Q1, Q2, Q3, Q4` của nước đó.

---

### Thay đổi 3: Nâng cấp Bảng Chấm điểm Hàng loạt (Top 150 Khách hàng) thành Bảng tính Lưới Mô phỏng Microsoft Excel

* **Trong Kế hoạch gốc (Trang 3 - Batch Campaign Scoring):**
  * Chỉ hiển thị bảng HTML cơ bản và nút tải CSV.
* **Nâng cấp đã thực hiện (`frontend/src/app/batch/page.tsx`):**
  * Thiết kế lại thành **Bảng tính Lưới Excel Tương tác (Interactive Excel Grid Simulator)**:
    * Có khung tiêu đề màu xanh chuẩn Excel (`#107c41`), thanh công thức **$f_x$ (Formula Bar)** và **Ô tọa độ (Name Box)** cập nhật theo từng ô người dùng nhấp chọn (`A1`, `F12`, `J4`...).
    * Có hàng chữ cái định danh cột **`A` $\rightarrow$ `N`**, cột số thứ tự dòng **`1` $\rightarrow$ `150`**, đóng băng tiêu đề (**Freeze Panes**) khi cuộn dọc, và sắp xếp tăng/giảm dần khi click vào tiêu đề cột.
    * Tích hợp **Tô màu có điều kiện (Excel Data Bars)** ngay trên cột Xác suất Churn (%) và **3 Sheet Tabs** ở chân bảng (`Sheet1: Top 150 Khách Hàng`, `Sheet2: Q1 VIP At-Risk`, `Sheet3: Tâm Chấn Đức`) cùng thanh trạng thái tự động tính `COUNT`, `SUM (€)` và `AVG CHURN`.

---

### Thay đổi 4: Hợp Nhất 8 File Notebook Thành Phần vào 1 File Tổng Hợp Duy Nhất (`Project_Source_Code.ipynb`)

* **Trong Kế hoạch gốc:**
  * Dự kiến tách rời thành các file notebook riêng biệt theo từng giai đoạn trong thư mục `notebooks/` (`01` $\rightarrow$ `08`).
* **Thực tế triển khai & Chuẩn hóa:**
  * Để quy chuẩn hóa toàn bộ quy trình phân tích trên một tệp mã nguồn thống nhất, liền mạch mà **tuyệt đối không bỏ sót bất kỳ nội dung nào của 8 file thành phần**:
    1. **Bảo toàn 100% nội dung của 8 file Notebook (`156/156 cells`)** và bổ sung thêm **5 cells trực quan hóa mở rộng** (`categorize_age`, `plot_categorical_analysis_3subfigs`, `kdeplot` theo `age_groups`) $\rightarrow$ tạo thành tệp tổng hợp **[Project_Source_Code.ipynb](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/Project_Source_Code.ipynb)** gồm **161 cells** (*98 Markdown cells + 63 Code cells*).
    2. **Đầy đủ 18/18 biểu đồ trong báo cáo (`fig_01` $\rightarrow$ `fig_18`)** cộng với các biểu đồ 3-subfigs phân tích nhị biến (tổng cộng **24 biểu đồ PNG**) đều có đầy đủ code vẽ và hiển thị trực tiếp ngay bên trong `Project_Source_Code.ipynb`.
    3. **Gom toàn bộ lệnh `import` về duy nhất Ô Code Đầu Tiên (`Cell #4` — `In [1]`):** Xóa bỏ toàn bộ các khối `import` lặp lại ở đầu các giai đoạn 2 $\rightarrow$ 6, giúp mạch code chạy xuyên suốt như một bài viết liền mạch.
    4. **Khử triệt để 100% cảnh báo thư viện (`FutureWarning` / `UserWarning`):** Cập nhật cú pháp Seaborn v0.13+ (`shade=True` $\rightarrow$ `fill=True`, bổ sung `hue=...` và `legend=False` khi dùng `palette`, thêm `set_xticks` trước `set_xticklabels`) và xóa sạch các hộp cảnh báo màu hồng trong Output.

---

### Thay đổi 5: Bổ sung Đặc trưng Nhóm tuổi `age_groups` (`categorize_age`) & Làm rõ Quy tắc Số lượng Cột (18 $\rightarrow$ 19 $\rightarrow$ 26 $\rightarrow$ 19)

* **Trong Kế hoạch gốc (Giai đoạn 4):**
  * Dự kiến tạo 6 đặc trưng nghiệp vụ mới.
* **Thực tế triển khai:**
  * Bổ sung thêm đặc trưng thứ 7 là **`age_groups`** (`youth`, `adult_prime`, `adult_mature`, `senior`) từ hàm `categorize_age(row)` nhằm hỗ trợ phân tích phân phối theo nhóm tuổi.
  * **Làm rõ lộ trình biến đổi số lượng cột qua từng giai đoạn (để giải trình rõ ràng khi bảo vệ):**
    * **Dữ liệu thô (`Customer-Churn-Records.csv`):** **18 cột gốc**.
    * **Sau Giai đoạn 2 (Làm sạch kỹ thuật - `churn_technical_cleaned.csv`):** Thêm 1 cột cờ kỹ thuật `Surname_Encoding_Issue` đánh dấu 92 dòng lỗi font họ tên $\rightarrow$ **19 cột**.
    * **Sau Giai đoạn 4 (Feature Engineering - `full_engineered.csv`):** Thêm 7 cột đặc trưng mới (`IsZeroBalance`, `Balance_To_Salary_Ratio`, `Products_Per_Tenure`, `Product_Holding_Risk_Tier`, `Age_Lifecycle_Stage`, `Engagement_Score`, `age_groups`) $\rightarrow$ **26 cột**.
    * **Khi đưa vào Huấn luyện Mô hình ML (Giai đoạn 5 - `feature_columns`):** Từ 26 cột loại bỏ 7 cột không đưa vào học máy (`Exited` là biến mục tiêu $y$, `RowNumber`, `CustomerId`, `Surname`, `Surname_Encoding_Issue`, biến rò rỉ `Complain`, và `Age_Lifecycle_Stage` do đã dùng `age_groups`) $\rightarrow$ còn lại đúng **19 đặc trưng đầu vào sạch** (*13 cột gốc hợp lệ + 6 cột đặc trưng mới trong đó có cờ `IsZeroBalance`*).

---

### Thay đổi 6: Tách Rời Bộ Nạp Mô Hình (Decoupled Loaders) & Mở Rộng Kiểm Thử Tự Động Lên 47 Tests

* **Trong Kế hoạch gốc:**
  * Các hàm nạp mô hình nằm trong `app/utils.py` (phụ thuộc vào `@st.cache_resource` của Streamlit) và bộ test có 39 unit tests.
* **Nâng cấp đã thực hiện:**
  * Chuyển các hàm nạp dữ liệu và mô hình (`load_champion_pipeline`, `load_metadata`, `load_full_dataset`, `get_pre_scored_data`) về module lõi [src/modeling/predict.py](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/src/modeling/predict.py) thuần Python, không phụ thuộc vào bất kỳ framework giao diện nào.
  * Bổ sung thêm tệp kiểm thử [tests/test_api_endpoints.py](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/tests/test_api_endpoints.py) gồm 8 bài kiểm thử tích hợp cho toàn bộ hệ thống FastAPI REST Endpoints $\rightarrow$ Nâng tổng số bài kiểm thử tự động lên **47/47 tests đạt 100% (`PASSED`)**.

---

### Thay đổi 7: Chuẩn hóa Tên Thương Hiệu Ngân Hàng Thành `BB Bank` Xuyên Suốt Toàn Dự Án (23/11/2026)

* **Trong Kế hoạch gốc:**
  * Đặt tên ngân hàng nhập vai ban đầu là `EuroVanguard Bank`.
* **Thay đổi đã thực hiện:**
  * Đổi đồng bộ tên ngân hàng thành **`BB Bank`** (`BB Bank AG` ở chân trang Web, `BB BANK` trên banner/Sidebar, `BB_Bank_Scored_Portfolio_2026.xlsx` trên lưới Excel và `bb_bank_retention_call_list.csv` khi xuất file) trên toàn bộ **37 tệp** gồm: Giao diện Web Next.js (`frontend/`), Backend FastAPI (`api/`), mã nguồn Python (`src/`), kiểm thử (`tests/test_business_strategy.py`), Notebook tổng hợp (`Project_Source_Code.ipynb`), các notebook thành phần (`notebooks/`), kế hoạch và toàn bộ báo cáo (`reports/`).

### Thay đổi 8: Áp Dụng Skill `ui-ux-pro-max` & Đồng Bộ Hệ Thống Sáng/Tối (Light/Dark Mode) Toàn Trang (23/11/2026)

* **Trong Kế hoạch / Giao diện trước đó:**
  * Sidebar và khung Bản đồ Địa lý GIS (`InteractiveRegionMap.tsx`) bị khóa cứng nền tối `#091426` trong khi thanh điều hướng trên và nền trang là giao diện sáng, gây lệch tông thị giác; chưa có nút chuyển đổi Sáng/Tối (`Light / Dark Mode`), thanh TopNavbar bị tràn mép phải ở màn hình laptop, emoji cờ bị hiển thị thành ký tự chữ trên Windows, bản đồ Leaflet có thể trôi sang vùng Caribe, xuất hiện 2 nút thu gọn Sidebar trùng nhau (`Sidebar.tsx` + `TopNavbar.tsx`) và thanh nút chọn lớp bản đồ/quốc gia trên `InteractiveRegionMap.tsx` bị rớt dòng lẻ loi.
* **Thay đổi đã thực hiện:**
  * Cài đặt bộ skill **`ui-ux-pro-max`** (clone từ `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill`) vào `.agents/skills/ui-ux-pro-max/` và sinh chuẩn thiết kế tại `design-system/bb-bank-churn-dss/MASTER.md` (`IBM Plex Sans`, `JetBrains Mono`, tỷ lệ tương phản $\ge 4,5:1$, `tabular-nums`).
  * Kích hoạt biến thể `@custom-variant dark (&:where(.dark, .dark *));` cho Tailwind CSS v4 (`frontend/src/app/globals.css`), xây dựng `ThemeContext` / `useTheme()` trong `AppShell.tsx` (lưu `bb_bank_theme` trong `localStorage`) cùng nút chuyển **Sáng / Tối** ngay trên `TopNavbar.tsx`.
  * Đồng bộ toàn diện giao diện **Sáng** (nền trắng/xám tinh gọn cho Sidebar, TopNavbar, khung Bản đồ GIS dùng lớp nền CartoDB Voyager, toàn bộ 6 trang và biểu đồ Recharts) và **Tối** (tông Navy `#091426` / `#020617` và bản đồ CartoDB Dark Matter tự đồng bộ theo chế độ chủ đề).
  * Khắc phục tràn lề phải `TopNavbar` (`min-w-0` trên flex container), gỡ nút thu gọn Sidebar thừa trong `Sidebar.tsx` để giữ duy nhất 1 nút chuẩn trên `TopNavbar.tsx`, gom thanh chọn nền bản đồ (`Sáng`, `OSM`, `Vệ tinh`, `Tối`) và thanh công cụ khu vực (`Toàn cảnh`, `Germany`, `France`, `Spain` | `Về Châu Âu`, `GeoJSON`) trên `InteractiveRegionMap.tsx` thành 1 hàng ngang gọn gàng không rớt dòng lẻ, thay emoji cờ bằng huy hiệu ISO (`FR`, `DE`, `ES`) và khóa `maxBounds` vùng Tây Âu (`[[30, -16], [60, 24]]`).

### Thay đổi 9: Bật Chế Độ Tự Động Cập Nhật (Hot-Reload) Mặc Định Trong `run_fullstack.py` (23/11/2026)

* **Trong Script khởi chạy trước đó:**
  * Khi tồn tại thư mục `.next`, `run_fullstack.py` tự động chọn `npm run start` (Production) và chạy `uvicorn` không có `--reload`, buộc phải tắt và chạy lại `python run_fullstack.py` mỗi lần sửa code.
* **Thay đổi đã thực hiện:**
  * Chuyển mặc định `python run_fullstack.py` sang chế độ **Auto-Reload Dev Mode** (`npm run dev -- -p 3000` với Turbopack Fast Refresh + `uvicorn --reload --reload-dir api --reload-dir src`), bổ sung tùy chọn `--prod` để chạy bản Production khi cần và thêm `stop_process_tree` (`taskkill /F /T /PID`) để dọn sạch tiến trình con trên Windows khi nhấn `Ctrl + C`.

### Thay đổi 10: Chuẩn Hóa Định Dạng Số Tiếng Việt (`vi-VN`: `.` Hàng Nghìn, `,` Thập Phân) Toàn Dự Án (23/11/2026)

* **Trong Báo cáo & Giao diện trước đó:**
  * Bị pha trộn giữa 2 quy ước số: `reports/01` và `PROJECT_PLAN_BANK_CUSTOMER_CHURN.md` dùng chuẩn Việt Nam (`10.000`, `20,38%`), trong khi `reports/02`–`04`, `reports/05` và giao diện Web Next.js dùng chuẩn Quốc tế (`10,000`, `32.44%`, `300.40M €`) và gọi `.toLocaleString()` không truyền locale cố định.
* **Thay đổi đã thực hiện:**
  * Tạo module định dạng dùng chung [formatters.ts](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/lib/formatters.ts) (`formatInt`, `formatDecimal`, `formatAuto`, `formatPercent`, `formatViDisplay` dùng `Intl.NumberFormat("vi-VN")`) và áp dụng đồng bộ lên toàn bộ 6 trang Web (`page.tsx`, `dashboard`, `advisor`, `batch`, `strategy`, `governance`), dữ liệu bản đồ (`mapBranchesData.ts`, `InteractiveRegionMap.tsx`, `LeafletMapInner.tsx`), `TopNavbar.tsx`, cũng như tooltip/trục biểu đồ Recharts.
  * Chuẩn hóa đồng nhất toàn bộ 5 báo cáo (`reports/01`–`05`) sang quy ước tiếng Việt (`.` phân cách hàng nghìn, `,` dấu thập phân, `;` ngăn cách khoảng tin cậy `[0,8179; 0,8693]`), giữ nguyên mã nguồn Python/JSON, tệp CSV xuất thô, URL và số hiệu phiên bản phần mềm.

### Thay đổi 11: Hoàn Thiện Thanh `TopNavbar`: Căn Thẳng `h-16`, Kiểm Tra `/api/health` Thực & Tìm Kiếm Nhanh 10.000 KH (`Ctrl+K`) (23/11/2026)

* **Trong Thanh điều hướng trên trước đó:**
  * Chiều cao `TopNavbar` (`py-3`) lệch ~6px so với `Sidebar` (`h-16`), badge `FastAPI Live` gắn tĩnh không phản ánh trạng thái backend thực, và ô tìm kiếm `Tìm khách hàng theo ID, Họ... (Ctrl+K)` mới chỉ là vỏ UI tĩnh (lại ẩn ở màn hình `< 2xl`).
* **Thay đổi đã thực hiện:**
  * Cố định chiều cao `h-16` trên `TopNavbar.tsx` để đường viền đáy khớp thẳng tắp với `Sidebar.tsx`; mở hiển thị thanh tìm kiếm từ breakpoint `lg` (`1024px+`) mà không làm tràn hay cắt chữ ở mép phải.
  * Bổ sung 2 endpoint `GET /api/batch/search` và `GET /api/batch/customer/{customer_id}` trong `api/routes/batch.py`; kết nối phím tắt `Ctrl+K` + dropdown gợi ý thời gian thực để bấm chọn mở thẳng hồ sơ khách hàng trong `advisor/page.tsx` hoặc nhấn `Enter` sang lưới `batch/page.tsx`.
  * Nối badge `FastAPI Live` với endpoint `/api/health` kiểm tra định kỳ mỗi 30 giây (`online` / `offline`).

### Thay đổi 12: Xử Lý Mượt Lỗi Kết Nối Backend (`Failed to fetch`) & Chờ Sẵn Sàng `/api/health` Khi Khởi Động (24/11/2026)

* **Trong Trình khởi chạy & Frontend trước đó:**
  * `run_fullstack.py` chỉ đợi cố định `1,5s` sau khi bật Uvicorn trước khi khởi chạy Next.js; khi Backend đang nạp chậm hoặc gặp sự cố kẹt cổng `8000` (`State: Bound`), các trang `dashboard`, `strategy`, `governance`, `batch` gọi `console.error(err)` gây bật khung lỗi đỏ `Failed to fetch` và treo biểu tượng tải vô hạn.
* **Thay đổi đã thực hiện:**
  * Bổ sung thành phần dùng chung [ApiStatusState.tsx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/components/ApiStatusState.tsx) hiển thị thông báo thân thiện kèm nút **Thử kết nối lại** trên `dashboard/page.tsx`, `strategy/page.tsx`, `governance/page.tsx`, thay `console.error` bằng `console.warn` để không làm sập trải nghiệm trình duyệt.
  * Nâng cấp [run_fullstack.py](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/run_fullstack.py) kiểm tra thực tế `http://127.0.0.1:8000/api/health` trả về `200 OK` (tối đa 30s) rồi mới mở cổng Frontend `3000`.

### Thay đổi 13: Tổng Kiểm Toán & Dọn Sạch Tên Thương Hiệu Cũ, Tham Chiếu Streamlit Cũ và Tài Liệu Dự Án (24/11/2026)

* **Kết quả tổng rà soát toàn bộ kho mã nguồn:**
  * Phát hiện `requirements.txt` dòng 1 vẫn còn tên cũ `# EuroVanguard Bank` và liệt kê `streamlit>=1.35.0` (thiếu `fastapi`, `uvicorn`, `pydantic`, `python-multipart`, `httpx`).
  * Phát hiện `README.md` vẫn mô tả thư mục `app/` (`Streamlit`) đã xóa, lệnh `streamlit run app/Home.py`, số lượng `4` báo cáo cũ và định dạng số chuẩn Anh-Mỹ.
  * Phát hiện một số tham chiếu chữ `"Streamlit"` sót lại trong `tests/test_environment.py`, `tests/test_prediction.py`, `src/modeling/shap_explain.py`, `reports/01_data_quality_audit_report.md` và ghi chú markdown ở 4 tệp `.ipynb`.
* **Thay đổi đã thực hiện:**
  * Đổi tên `requirements.txt` sang **`BB Bank`** và cập nhật danh sách thư viện chuẩn FastAPI/Uvicorn; viết lại hoàn chỉnh `README.md` khớp 100% kiến trúc Full-Stack **Next.js 16 + FastAPI**, chuẩn số `vi-VN` và hướng dẫn `python run_fullstack.py`.
  * Cập nhật `tests/test_environment.py` (kiểm tra `fastapi`, `uvicorn`, `pydantic` thay cho `streamlit`), docstring của `tests/test_prediction.py` & `src/modeling/shap_explain.py`, câu mô tả trong `reports/01_data_quality_audit_report.md` và các ô markdown trong 4 notebook (`Project_Source_Code.ipynb`, `notebooks/Bank_Customer_Churn_Full_Pipeline.ipynb`, `02`, `08`).

### Thay đổi 14: Tích Hợp Trình Xem & Giải Thích 18 Biểu Đồ Nghiên Cứu (`fig_01`–`fig_18`) Lên Giao Diện Web (24/11/2026)

* **Nhu cầu trực quan hóa & thuyết trình dự án:**
  * Trong quá trình trình bày hệ thống **BB Bank**, người xem thường cần mở trực tiếp các biểu đồ phân tích gốc (`fig_01`–`fig_18`) kèm diễn giải *biểu đồ thể hiện điều gì* và *ý nghĩa nghiệp vụ mang lại là gì*.
* **Thay đổi đã thực hiện:**
  * Đưa toàn bộ 18 ảnh `fig_01`–`fig_18` vào `frontend/public/figures/` (đồng thời xóa 2 ảnh logo cũ còn sót `eurovanguard_icon.png`, `eurovanguard_logo.png`).
  * Xây dựng danh mục diễn giải chuẩn `vi-VN` [chartCatalog.ts](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/lib/chartCatalog.ts) và component [FigureGallery.tsx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/components/FigureGallery.tsx) hỗ trợ lọc nhóm, thẻ gợi ý *"Vẽ gì / Ý nghĩa BB Bank"* và Lightbox phóng to (phím tắt `Esc`, mũi tên trái/phải).
  * Tích hợp **Tab `Kho Biểu Đồ Phân Tích EDA (13 Hình)`** (`fig_01`–`fig_13`) vào `dashboard/page.tsx` (giữ Tab 1 `Bảng Điều Hành (Executive)` gọn nhẹ), nhúng `fig_14`–`fig_16` (SHAP & Threshold `T* = 0,45`) vào `governance/page.tsx`, và nhúng `fig_17`–`fig_18` (4 Quadrants & Tiered ROI) vào `strategy/page.tsx`.

### Thay đổi 15: Nâng Cấp Xuất File Excel `.XLSX` Chuẩn Văn Phòng Tại Phân Hệ Chấm Điểm Danh Mục (24/11/2026)

* **Trong Phân hệ Chấm điểm Danh mục trước đó:**
  * Nút `Xuất Excel (.CSV)` trước đây chỉ tải về tệp `.csv` văn bản thuần không có độ rộng cột, màu nền, viền bảng, căn lề hay định dạng tiền tệ/phần trăm khi mở bằng Microsoft Excel.
* **Thay đổi đã thực hiện:**
  * Xây dựng bộ tạo tệp OOXML `.xlsx` chuẩn ECMA-376 trong [excel_exporter.py](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/src/business/excel_exporter.py) với: tiêu đề hợp nhất (banner `BB BANK AG`), thanh thông tin bộ lọc, dòng tổng hợp công thức Excel sống (`COUNTA`, `SUM`, `AVERAGE`), tiêu đề cột Navy đóng băng (`freezePane` dòng 4) kèm `AutoFilter`, tự động giãn độ rộng & chiều cao dòng cho nội dung dài, căn lề chuẩn văn phòng (trái/giữa/phải theo loại dữ liệu), định dạng số (`#,##0.00 €`, `0.0%`), tô màu phân tầng rủi ro/khiếu nại và khổ in ngang (`Landscape`).
  * Bổ sung `POST /api/batch/export-excel` (`BatchExportExcelRequest`) tại `api/routes/batch.py` và nâng cấp nút **`Xuất Excel (.XLSX)`** (giữ kèm nút `CSV` phụ) tại `frontend/src/app/batch/page.tsx`.

### Thay đổi 16: Code Review Toàn Diện — Chuẩn Hóa Tham Số Mặc Định, Cache Pipeline & Sạch Lỗi ESLint/TypeScript (24/11/2026)

* **Các điểm lệch nhỏ phát hiện khi Code Review:**
  * Tham số mặc định `threshold` trong `predict_customer` và `predict_batch` (`src/modeling/predict.py`) còn để `0.27` thay vì `0.45`; hàm `generate_call_script` (`src/business/retention_advisor.py`) còn mặc định `rm_name = "Nguyễn Văn A"` và chuỗi chiến lược Đức định dạng số kiểu Mỹ; `get_portfolio_scored` (`api/routes/batch.py`) nạp lại `joblib.load` mỗi lần gọi; và `npm run lint` trong `frontend/` có 25 lỗi ESLint (`@typescript-eslint/no-explicit-any`, `react-hooks/set-state-in-effect`, `react-hooks/purity`).
* **Thay đổi đã thực hiện:**
  * Đồng bộ `threshold: float = 0.45` trong `src/modeling/predict.py`; đổi mặc định `rm_name = "Chuyên viên RM BB Bank"` và định dạng số `vi-VN` (`+0,50%/năm`) trong `src/business/retention_advisor.py`; bổ sung `_get_pipeline()` cache bộ nhớ trong `api/routes/batch.py`.
  * Định nghĩa đầy đủ kiểu dữ liệu TypeScript và tối ưu luồng React Hooks trong `AppShell.tsx`, `TopNavbar.tsx`, `InteractiveRegionMap.tsx`, `LeafletMapInner.tsx`, `dashboard`, `governance`, `strategy`, `advisor`, `batch` để sạch 0 lỗi ESLint.

### Thay đổi 17: Cấu Trúc Lại Phần Import Của `Project_Source_Code.ipynb` Theo Từng Giai Đoạn Thực Thi (24/11/2026)

* **Trong `Project_Source_Code.ipynb` trước đó:**
  * Ô code đầu tiên gom chung cả thư viện nền tảng, 35 dòng `from src... import ...` của toàn bộ 6 giai đoạn và cả lệnh đọc bảng `Customer-Churn-Records.csv`, khiến phần mở đầu Notebook cồng kềnh và khó theo dõi phạm vi phụ thuộc của từng bước.
* **Thay đổi đã thực hiện:**
  * Tách riêng mục `## Packages Import` ở ngay đầu [Project_Source_Code.ipynb](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/Project_Source_Code.ipynb) (`163 cells`) chỉ giữ gọn các thư viện nền tảng (`os`, `sys`, `json`, `warnings`, `joblib`, `pandas`, `numpy`, `matplotlib.pyplot`, `seaborn`, `sklearn`, `xgboost`, `IPython.display`) và cấu hình đồ thị `ggplot` thống nhất.
  * Phân bổ các lệnh `from src... import ...` về đúng ô `Thiết lập Môi trường & Nạp Module` ở đầu từng giai đoạn sử dụng thực tế (Giai đoạn `1`, `2`, `3B`, `3C`, `4`, `5`, `6`) và chạy kiểm chứng lại toàn bộ 163 cells từ đầu đến cuối (`Restart & Run All` sạch lỗi 100%).

### Thay đổi 18: Xuất Báo Cáo Word Dự Án Định Dạng Kỹ Thuật Kèm Mã Nguồn (`Project_Report_BB_Bank_Coding_Final.docx`) (24/11/2026)

* **Yêu cầu bàn giao báo cáo:**
  * Xây dựng báo cáo Word (`.docx`) đầy đủ trang bìa, mục lục tự động, header/footer, ô code Python tô màu cú pháp (`[1]:`–`[45]:`), bảng kết quả và biểu đồ minh họa độ phân giải cao.
* **Thay đổi đã thực hiện:**
  * Khởi tạo tệp [Project_Report_BB_Bank_Coding_Final.docx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/Project_Report_BB_Bank_Coding_Final.docx) (tự động cập nhật số trang Mục lục bằng Microsoft Word), tích hợp trực tiếp **Trang bìa chính thức Trường Đại học Đông Á** (khung viền hoa văn, logo UDA, thông tin Nhóm 3 lớp `IT24A`, GVHD `TS. Nguyễn Sĩ Thìn`) ở Trang 1 và **Lời cảm ơn** ở Trang 2, nối tiếp bởi Mục lục cùng toàn bộ nội dung phân tích (45 ô code Python tô màu cú pháp, 15 bảng kết quả và **19 biểu đồ độ phân giải cao** `fig_01`–`fig_18` + `age_groups` KDE).

### Thay đổi 19: Chuẩn Hóa Toàn Diện Báo Cáo Word Theo Quyết Định 149/QĐ-ĐHĐA (25/11/2026)

* **Yêu cầu chuẩn học thuật Trường Đại học Đông Á:**
  * Áp dụng trọn vẹn các quy định hình thức trình bày theo Quyết định số 149/QĐ-ĐHĐA phù hợp với nội dung báo cáo học phần Machine Learning của Nhóm 3.
* **Thay đổi đã thực hiện:**
  * Chuẩn hóa khổ A4 (`21 × 29,7 cm`), lề trái `3,5 cm`, các lề còn lại `2,5 cm`, Header/Footer `1,0 cm`; nội dung **`Times New Roman 13 pt`** giãn dòng `1,2`, `Before 6 pt / After 0 pt`, thụt lề đầu dòng `1,0 cm`, căn đều hai bên.
  * Tổ chức 4 Chương chuẩn ĐH Đông Á (`CHƯƠNG 1`–`CHƯƠNG 4`, mỗi chương sang trang mới, đề mục `14 pt` phân cấp 4 tầng không dấu chấm/hai chấm cuối), bổ sung **Danh mục từ viết tắt (23 thuật ngữ)**, **Danh sách bảng tự động (15 bảng)**, **Danh sách hình tự động (19 hình)** và **Tài liệu tham khảo chuẩn IEEE (`[1]`–`[7]`)**.
  * Áp dụng quy tắc đánh số trang chuẩn QĐ 149 (**không đánh số trang** ở Bìa, Lời cảm ơn, Mục lục, Danh mục viết tắt, Danh sách bảng/hình và Tài liệu tham khảo; **đánh số Á-rập căn giữa cuối trang cỡ `13 pt` bắt đầu từ `CHƯƠNG 1`**), định dạng toàn bộ 15 bảng theo chuẩn **`3-lines table format`** (tiêu đề `Bảng X.Y` phía trên, số liệu `vi-VN` dấu phẩy thập phân/dấu chấm hàng ngàn), tiêu đề `Hình X.Y` phía dưới và công thức toán học căn giữa đánh số `(2.1)`–`(4.1)`.

### Thay đổi 20: Bổ Sung Cổng Đăng Nhập Nội Bộ Độc Quyền (`bbbank@gmail.com`) & Mở Rộng Kiểm Thử Lên 51 Tests (26/11/2026)

* **Yêu cầu bảo mật hệ thống DSS ngân hàng:**
  * Bảo vệ toàn bộ các trang nghiệp vụ (`/`, `/dashboard`, `/advisor`, `/batch`, `/strategy`, `/governance`) bằng cơ chế xác thực độc quyền cho tài khoản nội bộ `bbbank@gmail.com`.
* **Thay đổi đã thực hiện:**
  * Xây dựng router xác thực ký số HMAC-SHA256 tại [api/routes/auth.py](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/api/routes/auth.py) (`/api/auth/login`, `/api/auth/me`, `/api/auth/logout`), lớp chặn truy cập biên mạng Next.js 16 [frontend/src/proxy.ts](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/proxy.ts), bộ xác thực [frontend/src/lib/auth.ts](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/lib/auth.ts), 3 Route Handlers `frontend/src/app/api/auth/{login,session,logout}/route.ts` dùng `HttpOnly` cookie, giao diện đăng nhập [frontend/src/app/login/page.tsx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/app/login/page.tsx) và nút đăng xuất trên `Sidebar` & `TopNavbar`.
  * Chuẩn hóa tên tài khoản hiển thị trên Web thành **`Ngân hàng BBBank`** và bổ sung kiểm thử xác thực vào `tests/test_api_endpoints.py` (nâng tổng số bài kiểm thử toàn dự án lên **51/51 tests**).

### Thay đổi 21: Khắc Phục Lỗi Tái Sử Dụng Bản Đồ Leaflet Trên React 19 & Nâng Cấp Thẻ Biểu Đồ 3 Mục Đóng/Mở (27/11/2026)

* **Vấn đề phát hiện khi chuyển trang trong Next.js 16 / React 19 StrictMode:**
  * `<MapContainer>` của `react-leaflet` có thể gây lỗi `Map container is being reused` khi người dùng chuyển qua lại giữa `/` và các trang khác; đồng thời các thẻ giải thích biểu đồ hiển thị cố định chiếm nhiều chiều cao.
* **Thay đổi đã thực hiện:**
  * Viết lại [LeafletMapInner.tsx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/components/LeafletMapInner.tsx) bằng vòng đời `L.map()` chủ động kèm dọn dẹp `_leaflet_id` sạch sẽ khi unmount.
  * Nâng cấp [chartCatalog.ts](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/lib/chartCatalog.ts) và [FigureGallery.tsx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/components/FigureGallery.tsx) cho toàn bộ 18 biểu đồ thành bố cục 3 mục đóng/mở linh hoạt (**Biểu đồ** $\rightarrow$ **Giải thích biểu đồ** $\rightarrow$ **Ý nghĩa và chiến lược BB Bank**) mô tả chính xác từng biểu đồ con (`Trái / Giữa / Phải`).

### Thay đổi 22: Bổ Sung Biểu Đồ & Bảng Tương Tác So Sánh 12 Tổ Hợp Mô Hình × Bộ Chuẩn Hóa Tại `/governance` (28/11/2026)

* **Nhu cầu trực quan hóa phần chọn mô hình Quán quân:**
  * Giúp người xem đối chiếu trực tiếp lý do chọn `XGBoost + StandardScaler` trên 12 tổ hợp (`4 thuật toán × 3 bộ chuẩn hóa`) ngay trên Web mà không cần mở Notebook.
* **Thay đổi đã thực hiện:**
  * Bổ sung mảng `model_comparison` (12 dòng `df_result` đầy đủ chỉ số Train/Val) trong [api/routes/governance.py](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/api/routes/governance.py) và xây dựng biểu đồ cột nhóm Recharts (chuyển đổi trực tiếp `ROC-AUC`, `F1-Score`, `Accuracy`) kèm bảng chi tiết 12 tổ hợp đóng/mở tại [frontend/src/app/governance/page.tsx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/app/governance/page.tsx).

### Thay đổi 23: Chuyển Đổi 100% Chú Thích Mã Nguồn Sang Tiếng Việt Chuẩn Kỹ Thuật (29/11/2026)

* **Thay đổi đã thực hiện:**
  * Chuyển đổi toàn bộ chú thích tiếng Anh sang tiếng Việt rõ ràng trên **33 tệp Python** (`src/`, `api/`, `tests/`, `run_fullstack.py` — dùng thống nhất chú thích `# ...` màu xanh lá, `0` docstring `"""..."""`), **26 tệp Frontend** (`frontend/src/**/*.{ts,tsx,css}`) và toàn bộ [Project_Source_Code.ipynb](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/Project_Source_Code.ipynb), đạt **0 chú thích tiếng Anh** trên toàn kho mã nguồn.

### Thay đổi 24: Dọn Sạch Kho GitHub Đóng Gói ZIP Nộp Bài & Tổng Đồng Bộ Số Liệu Báo Cáo (03/12/2026)

* **Thay đổi đã thực hiện:**
  * Gỡ khỏi Git và chặn vĩnh viễn trong [.gitignore](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/.gitignore) các tệp/thư mục công cụ hỗ trợ AI (`.agents/`, `design-system/`, `frontend/AGENTS.md`, `~$*`, `.streamlit/`), giữ lại đúng **124 tệp dự án sạch** trên GitHub.
  * Bổ sung 5 tệp CSV đã xử lý (`data/interim/`, `data/processed/`) lên GitHub để bản ZIP tải về có thể chạy ngay Web App và kiểm thử mà không gặp lỗi thiếu tệp.
  * Tổng kiểm toán và đồng bộ tuyệt đối các con số trên toàn bộ báo cáo & giao diện: cập nhật `ROC-AUC Test = 0,8437` (`Val = 0,8702`) trên `login/page.tsx`, cập nhật bảng `df_result` & `df_if_values` trong `reports/03_model_evaluation_report.md` khớp 100% với Notebook và Word, đồng bộ `51/51 tests` trong `Project_Report_BB_Bank_Coding_Final.docx`, `PROJECT_PLAN_BANK_CUSTOMER_CHURN.md` và `reports/05_progress_and_changelog_report.md`.

### Thay đổi 25: Vá 3 Lỗi UI Frontend, Chốt Báo Cáo Word Final & Hoàn Thiện Slide Thuyết Trình 27 Trang (09/12/2026)

* **Thay đổi đã thực hiện:**
  * Vá 3 lỗi hiển thị thực tế trên giao diện Web: tính tỷ lệ rủi ro động **`26,53%`** tại [batch/page.tsx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/app/batch/page.tsx), điền đủ cột **`PHÂN KHÚC`** & màu huy hiệu Q1–Q4 tại [strategy/page.tsx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/app/strategy/page.tsx), và chuyển bản đồ sáng mặc định sang nền **OpenStreetMap (`osm`)** sạch watermark tại [InteractiveRegionMap.tsx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/frontend/src/components/InteractiveRegionMap.tsx).
  * Chụp mới 6 ảnh màn hình Web Retina 2x nhúng trực tiếp vào [Project_Report_BB_Bank_Coding_Final.docx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/Project_Report_BB_Bank_Coding_Final.docx) và gỡ bỏ tệp báo cáo nháp cũ.
  * Kiểm toán và hoàn thiện 100% bộ slide thuyết trình [Bao_cao_ket_thuc_hoc_phan_MachineLearning.pptx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/Bao_cao_ket_thuc_hoc_phan_MachineLearning.pptx) (**27 slides** gồm bảng đầy đủ 12 tổ hợp mô hình khớp `/governance`, Slide 15 Ma trận tương quan Pearson & giải thích phi tuyến `NumOfProducts`, biểu đồ SHAP Beeswarm thật, giải thích ngưỡng `T* = 0,45` và Slide 25 minh họa 4 màn hình Web DSS thực tế).

---

## 3. DANH MỤC TỆP BÁO CÁO & TÀI LIỆU HIỆN CÓ TRONG DỰ ÁN

Để thuận tiện tra cứu khi viết báo cáo Word hoặc làm Slide thuyết trình, toàn bộ hệ thống báo cáo được lưu tại:
1. [PROJECT_PLAN_BANK_CUSTOMER_CHURN.md](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/PROJECT_PLAN_BANK_CUSTOMER_CHURN.md): Kế hoạch tổng thể & Kiến trúc hệ thống.
2. [Project_Source_Code.ipynb](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/Project_Source_Code.ipynb): Tệp Jupyter Notebook tổng hợp duy nhất (163 cells, 24 biểu đồ, chạy xuyên suốt từ đầu đến cuối).
3. [reports/01_data_quality_audit_report.md](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/reports/01_data_quality_audit_report.md): Báo cáo Kiểm toán Chất lượng Dữ liệu & Làm sạch Kỹ thuật.
4. [reports/02_eda_diagnostic_report.md](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/reports/02_eda_diagnostic_report.md): Báo cáo Phân tích Khám phá (EDA), Kiểm định Thống kê & Chẩn đoán Đa biến.
5. [reports/03_model_evaluation_report.md](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/reports/03_model_evaluation_report.md): Báo cáo Đánh giá Mô hình Học máy, Ablation Study, Tối ưu Ngưỡng $T^*$ & Giải thích SHAP.
6. [reports/04_business_strategy_playbook.md](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/reports/04_business_strategy_playbook.md): Cẩm nang Chiến lược Giữ chân 4 Quadrants, Next-Best-Action & Mô hình Kinh tế Tiered ROI.
7. [reports/05_progress_and_changelog_report.md](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/reports/05_progress_and_changelog_report.md): Báo cáo Tiến độ & Nhật ký Thay đổi so với Kế hoạch Dự án (tệp này).
8. [Project_Report_BB_Bank_Coding_Final.docx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/Project_Report_BB_Bank_Coding_Final.docx): Báo cáo kết thúc học phần bản chính thức chuẩn QĐ 149/QĐ-ĐHĐA (51 trang A4).
9. [Bao_cao_ket_thuc_hoc_phan_MachineLearning.pptx](file:///D:/Machine_Learning_UDA/Bank_Customer_Churn/Bao_cao_ket_thuc_hoc_phan_MachineLearning.pptx): Bộ Slide thuyết trình bảo vệ kết thúc học phần (27 slides, 16:9).
