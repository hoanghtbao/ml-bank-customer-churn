export type FigureCategory =
  | "univariate"
  | "bivariate"
  | "multivariate"
  | "modeling"
  | "prescriptive";

export interface ChartFigureItem {
  id: string;
  code: string;
  src: string;
  title: string;
  category: FigureCategory;
  categoryLabel: string;
  keyStat: string;
  chartSummary: string;
  chartExplanation: string[];
  meaningAndStrategy: string;
}

export const EDA_FIGURES: ChartFigureItem[] = [
  {
    id: "fig_01",
    code: "FIG 01",
    src: "/figures/fig_01_target_distribution.png",
    title: "Mục tiêu kép: Tỷ lệ Khách rời bỏ vs Thất thoát Tiền gửi",
    category: "univariate",
    categoryLabel: "Đơn biến",
    keyStat: "20,38% KH | 24,28% Vốn",
    chartSummary:
      "Biểu đồ tròn kép đặt song song (2 biểu đồ) so sánh tỷ trọng biến mục tiêu Exited theo số lượng khách hàng và theo tổng quy mô tiền gửi EUR.",
    chartExplanation: [
      "Biểu đồ trái thể hiện tỷ lệ rời bỏ theo số lượng đầu người: 20,38% khách hàng đã rời bỏ (2.038 KH, màu đỏ) so với 79,62% ở lại (7.962 KH, màu xanh).",
      "Biểu đồ phải thể hiện tỷ trọng nguồn vốn tiền gửi bị rút đi: lên tới 24,28% tổng huy động (185,68 triệu EUR / 764,86 triệu EUR), trong khi 75,72% còn duy trì.",
      "Tổng thể cả 2 biểu đồ cho thấy BB Bank mất tiền gửi nhanh hơn mất số lượng người vì nhóm rời bỏ có số dư bình quân 91.109 EUR, cao hơn +25,2% so với nhóm ở lại (72.743 EUR).",
    ],
    meaningAndStrategy:
      "Khẳng định bài toán giữ chân tại BB Bank phải tối ưu theo giá trị tài sản (Value-Weighted) thay vì chỉ đếm đầu người. Chiến lược ngân hàng cần làm là ưu tiên phân bổ nguồn lực chăm sóc trực tiếp 1-1 cho nhóm khách hàng có số dư tiền gửi lớn thay vì chạy khuyến mãi dàn trải.",
  },
  {
    id: "fig_02",
    code: "FIG 02",
    src: "/figures/fig_02_balance_age_distribution.png",
    title: "Phân bố Hai đỉnh (Bimodal) ở Số dư & Đường cong Độ tuổi",
    category: "univariate",
    categoryLabel: "Đơn biến",
    keyStat: "36,17% Balance = 0 | +7,43 tuổi",
    chartSummary:
      "Cặp 2 biểu đồ Histogram kết hợp đường mật độ KDE mô tả hình dạng phân phối của hai biến định lượng quan trọng nhất là Độ tuổi (Age) và Số dư (Balance).",
    chartExplanation: [
      "Biểu đồ trái thể hiện phân phối Độ tuổi (18–92 tuổi) bị lệch phải với trung bình 38,92 tuổi (vạch đỏ) và trung vị 37,0 tuổi (vạch xanh); phần đuôi trung niên–cao tuổi kéo dài về bên phải.",
      "Biểu đồ phải thể hiện phân phối Số dư tiền gửi có cấu trúc hai đỉnh rõ rệt (Zero-Inflated): một cột lớn 3.617 tài khoản (36,17%) ở đúng mốc 0 EUR và cụm thứ hai phân phối chuẩn quanh 110.000–130.000 EUR (trung bình chung 76.486 EUR).",
      "Tổng thể cả 2 biểu đồ chỉ ra sự phân tách mạnh về mặt cấu trúc: nhóm rời bỏ có tuổi trung bình cao hơn +7,43 tuổi (44,84 vs 37,41) và nhóm số dư > 0 EUR rời bỏ gần gấp đôi nhóm 0 EUR (24,09% vs 13,82%).",
    ],
    meaningAndStrategy:
      "Giúp tránh sai lầm điền giá trị trung bình cho 3.617 tài khoản CASA số dư 0 EUR. Chiến lược xử lý dữ liệu và nghiệp vụ của BB Bank là tạo đặc trưng cờ IsZeroBalance và phân nhóm vòng đời Age_Lifecycle_Stage, đồng thời thiết kế chính sách giữ chân riêng cho tệp khách hàng trung niên có số dư tiền gửi cao.",
  },
  {
    id: "fig_03",
    code: "FIG 03",
    src: "/figures/fig_03_demographics_univariate.png",
    title: "Cơ cấu Nhân khẩu học & Hành vi Toàn danh mục",
    category: "univariate",
    categoryLabel: "Đơn biến",
    keyStat: "10.000 KH | 3 Quốc gia",
    chartSummary:
      "Lưới 7 biểu đồ cột đơn biến (2 hàng) thống kê tỷ lệ phần trăm cơ cấu khách hàng trên toàn bộ các thuộc tính phân loại và rời rạc của danh mục BB Bank.",
    chartExplanation: [
      "Hàng trên (4 biểu đồ từ trái sang phải) thể hiện tỷ trọng Quốc gia (Pháp 50,14%, Đức 25,09%, Tây Ban Nha 24,77%), Giới tính (Nam 54,57%, Nữ 45,43%), Số sản phẩm (96,74% dùng 1–2 SP; chỉ 3,26% dùng 3–4 SP) và Sở hữu thẻ tín dụng (70,55% có thẻ).",
      "Hàng dưới (3 biểu đồ) thể hiện Trạng thái hoạt động (51,51% Active / 48,49% Inactive), Hạng thẻ thành viên (4 hạng Diamond, Gold, Silver, Platinum đồng đều ~25% mỗi hạng) và Điểm hài lòng (1–5 sao đều ~20% mỗi mức).",
      "Tổng thể cả 7 biểu đồ xác nhận tập dữ liệu 10.000 hồ sơ BB Bank cân bằng, không bị méo mẫu thu thập và phản ánh chân thực danh mục ngân hàng bán lẻ đa quốc gia.",
    ],
    meaningAndStrategy:
      "Cung cấp bức tranh nền tảng đáng tin cậy trước khi đi sâu tìm nguyên nhân rời bỏ. Chiến lược của BB Bank cần chú trọng gần 48,49% khách hàng đang ở trạng thái bất hoạt (Inactive) và tệp 50,84% khách mới chỉ dùng 1 sản phẩm để chủ động kích hoạt tương tác sớm.",
  },
  {
    id: "fig_04",
    code: "FIG 04",
    src: "/figures/fig_04_bivariate_geography.png",
    title: "Nhị biến Quốc gia: Tỷ lệ Churn & Quy mô theo Địa bàn",
    category: "bivariate",
    categoryLabel: "Nhị biến & WOE/IV",
    keyStat: "Đức 32,44% | IV = 0,1679",
    chartSummary:
      "Cấu trúc 3 biểu đồ song song (Barplot số lượng – Barplot tỷ lệ Churn – Boxplot số dư) chẩn đoán toàn diện rủi ro rời bỏ tại 3 thị trường France, Germany và Spain.",
    chartExplanation: [
      "Biểu đồ trái thể hiện quy mô khách hàng theo địa bàn: Pháp lớn nhất với 5.014 KH (50,14%), trong khi Đức (2.509 KH) và Tây Ban Nha (2.477 KH) chỉ bằng một nửa.",
      "Biểu đồ giữa thể hiện tỷ lệ rời bỏ Churn Rate (%): Đức nổi bật màu đỏ ở mức 32,44% (814 KH) — cao gấp đôi Pháp (16,17%) và Tây Ban Nha (16,67%), có ý nghĩa thống kê rất cao (Chi-square = 305,5; p < 0,001).",
      "Biểu đồ phải thể hiện Boxplot Số dư theo Quốc gia × Churn: toàn bộ 100% khách hàng Đức có số dư dương rất cao (trung bình 119.730 EUR), trong khi Pháp và Tây Ban Nha có tới ~48% tài khoản số dư 0 EUR.",
      "Tổng thể cả 3 biểu đồ chứng minh Đức tuy chỉ chiếm 25% số người nhưng là tâm chấn rút vốn lớn nhất toàn ngân hàng (IV = 0,1679).",
    ],
    meaningAndStrategy:
      "Định vị chính xác thị trường Đức là ưu tiên cứu hộ số 1 của BB Bank (chiếm 52,76% tổng tiền gửi thất thoát). Công ty cần triển khai gói chiến lược riêng cho chi nhánh Đức gồm ưu đãi lãi suất tiền gửi +0,50%/năm, miễn phí quản lý tài khoản VIP và điều phối trực tiếp Private Banker chăm sóc.",
  },
  {
    id: "fig_05",
    code: "FIG 05",
    src: "/figures/fig_05_bivariate_gender.png",
    title: "Nhị biến Giới tính & Kiểm định Công bằng (AI Fairness)",
    category: "bivariate",
    categoryLabel: "Nhị biến & WOE/IV",
    keyStat: "Nữ 25,07% | Nam 16,47%",
    chartSummary:
      "Cấu trúc 3 biểu đồ song song đối chiếu giữa khách hàng Nữ (Female) và Nam (Male) về số lượng hồ sơ, tỷ lệ rời bỏ và phân phối điểm tín dụng.",
    chartExplanation: [
      "Biểu đồ trái thể hiện quy mô khách hàng tương đối cân bằng giữa Nam giới (5.457 KH) và Nữ giới (4.543 KH).",
      "Biểu đồ giữa thể hiện tỷ lệ rời bỏ Churn Rate (%): Nữ giới đạt 25,07% (1.139 KH, thất thoát 102,57 triệu EUR), cao gấp 1,52 lần so với Nam giới (16,47%; 899 KH; p < 0,001).",
      "Biểu đồ phải thể hiện Boxplot Điểm tín dụng (CreditScore) theo Giới tính × Churn: phân bố điểm tín dụng giữa nhóm ở lại và rời bỏ gần như trùng khít nhau ở cả hai giới (trung vị ~650 điểm).",
      "Tổng thể cả 3 biểu đồ cho thấy chênh lệch rời bỏ giữa hai giới không đến từ uy tín tín dụng và mức dự báo của Gender chỉ ở mức yếu–trung bình (IV = 0,0694).",
    ],
    meaningAndStrategy:
      "Đảm bảo tuân thủ đạo đức AI Châu Âu (GDPR Điều 22): BB Bank tuyệt đối không dùng Giới tính để phân biệt giá hay từ chối ưu đãi (đã kiểm chứng qua Ablation A2). Chiến lược công ty nên làm là khảo sát trải nghiệm dịch vụ của tệp khách hàng nữ và nâng chuẩn chất lượng tư vấn bình đẳng cho toàn danh mục.",
  },
  {
    id: "fig_06",
    code: "FIG 06",
    src: "/figures/fig_06_bivariate_products.png",
    title: "Bẫy Bán chéo: Đường cong Chữ U ngược theo Số Sản phẩm",
    category: "bivariate",
    categoryLabel: "Nhị biến & WOE/IV",
    keyStat: "2 SP: 7,60% | 4 SP: 100,0%",
    chartSummary:
      "Cấu trúc 3 biểu đồ song song phân tích số lượng khách hàng, tỷ lệ rời bỏ và phân bố số dư theo 4 mức sở hữu sản phẩm ngân hàng (1, 2, 3 và 4 sản phẩm).",
    chartExplanation: [
      "Biểu đồ trái thể hiện số lượng khách hàng tập trung chủ yếu ở 1 SP (5.084 KH) và 2 SP (4.590 KH); nhóm 3 SP (266 KH) và 4 SP (60 KH) chỉ chiếm 3,26%.",
      "Biểu đồ giữa thể hiện tỷ lệ rời bỏ tạo thành hình chữ U rất gắt: 1 SP (27,71% màu cam), rơi xuống đáy an toàn ở 2 SP (7,60% màu xanh lá), rồi tăng vọt lên 82,71% ở 3 SP và 100,0% ở 4 SP (màu đỏ).",
      "Biểu đồ phải thể hiện Boxplot Số dư theo Số sản phẩm × Churn: nhóm 2 SP có nhiều tài khoản thanh toán gắn kết, trong khi nhóm 3–4 SP rời bỏ sở hữu số dư đáng kể quanh 90.000–120.000 EUR.",
      "Tổng thể cả 3 biểu đồ khẳng định NumOfProducts là biến dự báo mạnh nhất trong các biến hợp lệ (IV = 0,9833) với quy luật phi tuyến rõ rệt.",
    ],
    meaningAndStrategy:
      "Phá bỏ lầm tưởng 'bán càng nhiều sản phẩm càng giữ được khách'. Chiến lược BB Bank cần triển khai ngay gồm hai mũi nhọn: (1) Chủ động nâng cấp nhóm 1 SP lên gói chuẩn 2 SP ('Điểm vàng giữ chân') kèm miễn phí thường niên; (2) Dừng bán chéo cưỡng ép lên 3–4 SP và chủ động gọi điện tinh gọn gói, hoàn phí ẩn cho khách đang giữ 3–4 SP.",
  },
  {
    id: "fig_07",
    code: "FIG 07",
    src: "/figures/fig_07_bivariate_age_active.png",
    title: "Vòng đời Độ tuổi × Trạng thái Hoạt động Kênh số",
    category: "bivariate",
    categoryLabel: "Nhị biến & WOE/IV",
    keyStat: "Active giảm ~50% Churn",
    chartSummary:
      "Cấu trúc 3 biểu đồ song song kết hợp phân tích tỷ lệ rời bỏ theo Trạng thái hoạt động (IsActiveMember) với Boxplot và đường mật độ KDE của Độ tuổi (Age).",
    chartExplanation: [
      "Biểu đồ trái thể hiện Churn Rate (%) theo trạng thái hoạt động: khách hàng Bất hoạt (Inactive = 0, màu đỏ) rời bỏ 26,87%, gần gấp đôi nhóm Hoạt động (Active = 1, màu xanh lá: 14,27%; Chi-square = 243,0; p < 0,001).",
      "Biểu đồ giữa thể hiện Boxplot so sánh phân phối Tuổi: nhóm rời bỏ có trung vị 45 tuổi (khoảng tứ phân vị 38–51 tuổi), dịch chuyển hẳn lên cao so với nhóm ở lại (trung vị 36 tuổi).",
      "Biểu đồ phải thể hiện đường mật độ KDE của Độ tuổi theo Churn: hai đường cong giao cắt rõ nét quanh mốc 42 tuổi — dưới 40 tuổi tỷ lệ ở lại áp đảo, còn giai đoạn 45–60 tuổi xác suất rời bỏ đạt đỉnh.",
      "Tổng thể cả 3 biểu đồ xác định Age (IV = 0,7430) và IsActiveMember (IV = 0,1535) là hai động lực hàng đầu sau Số sản phẩm.",
    ],
    meaningAndStrategy:
      "Chứng minh duy trì giao dịch chủ động là 'lá chắn số hóa' giúp cắt giảm gần 50% nguy cơ rời bỏ. Chiến lược BB Bank nên làm là chạy chiến dịch tái kích hoạt giao dịch số (hoàn tiền thanh toán hóa đơn, tích điểm tự động trên App Mobile) và ưu tiên chăm sóc định kỳ khách hàng bước sang ngưỡng 41–60 tuổi.",
  },
  {
    id: "fig_08",
    code: "FIG 08",
    src: "/figures/fig_08_woe_iv_ranking.png",
    title: "Xếp hạng Sức mạnh Dự báo Information Value (WOE / IV)",
    category: "bivariate",
    categoryLabel: "Nhị biến & WOE/IV",
    keyStat: "IV Complain = 12,70 (Leakage)",
    chartSummary:
      "Biểu đồ cột ngang xếp hạng sức mạnh dự báo của toàn bộ 14 thuộc tính đầu vào theo chỉ số Information Value (IV) chuẩn thẻ điểm rủi ro ngân hàng.",
    chartExplanation: [
      "Thanh dài nhất ở trên cùng là biến Complain với IV = 12,6989 — vượt xa đường ngưỡng cảnh báo rò rỉ (IV > 0,50) tới 25 lần.",
      "Nhóm giữa gồm 5 đặc trưng dự báo hợp lệ từ mạnh đến trung bình: NumOfProducts (0,9833), Age (0,7430), Geography (0,1679), IsActiveMember (0,1535) và Balance (0,0922), cùng Gender ở mức yếu–TB (0,0694).",
      "Nhóm dưới cùng gồm 7 thanh rất ngắn (IV < 0,02): Tenure, Card_Type, Satisfaction_Score, CreditScore, Point_Earned, HasCrCard và EstimatedSalary — gần như không có sức mạnh phân tách đơn lẻ (p > 0,05).",
      "Tổng thể biểu đồ vừa bắt tại trận biến rò rỉ dữ liệu vừa thanh lọc chính xác các biến nhiễu.",
    ],
    meaningAndStrategy:
      "Giúp đội ngũ phân tích của BB Bank không mất thời gian tối ưu theo mức lương hay điểm tín dụng, mà dồn toàn bộ kỹ thuật đặc trưng (Feature Engineering) vào 5 biến hành vi – nhân khẩu cốt lõi và loại bỏ triệt để Complain khỏi mô hình dự báo sớm ML.",
  },
  {
    id: "fig_09",
    code: "FIG 09",
    src: "/figures/fig_09_correlation_heatmap.png",
    title: "Ma trận Tương quan (Correlation Heatmap) Kiểm tra Đa cộng tuyến",
    category: "bivariate",
    categoryLabel: "Nhị biến & WOE/IV",
    keyStat: "Complain-Exited r = 0,9957",
    chartSummary:
      "Bản đồ nhiệt tam giác dưới (Correlation Heatmap) biểu diễn hệ số tương quan tuyến tính Pearson giữa toàn bộ các cặp biến số và nhị phân (màu đỏ = tương quan dương, màu xanh = tương quan âm).",
    chartExplanation: [
      "Ô đỏ đậm duy nhất nổi bật trên toàn ma trận là cặp Complain – Exited với hệ số r = 0,9957 (đồng nhất gần tuyệt đối với biến mục tiêu).",
      "Ô xanh nhạt nhất giữa các biến độc lập là cặp NumOfProducts – Balance (r = -0,30), các cặp còn lại đều quanh mức 0 (rất nhạt, gần như không tương quan tuyến tính).",
      "Kết hợp kiểm tra VIF trên 8 biến định lượng cho kết quả tất cả chỉ số đều nằm trong khoảng 1,00–1,10 (rất thấp so với ngưỡng cảnh báo đa cộng tuyến 5,0).",
    ],
    meaningAndStrategy:
      "Xác nhận bộ đặc trưng đầu vào của BB Bank sạch đa cộng tuyến, giúp các mô hình học máy ổn định trọng số và không bị méo khi giải thích. Chiến lược kỹ thuật là kiên quyết tách Complain ra khỏi ma trận huấn luyện để ngăn mô hình học vẹt ở mức ảo 99,86%.",
  },
  {
    id: "fig_10",
    code: "FIG 10",
    src: "/figures/fig_10_multivariate_germany_active.png",
    title: "Đa biến: Tâm chấn Đức × Trạng thái Tương tác Số",
    category: "multivariate",
    categoryLabel: "Đa biến & Rò rỉ",
    keyStat: "Đức Inactive: 41,1% Churn",
    chartSummary:
      "Biểu đồ cột nhóm 2 màu so sánh tỷ lệ rời bỏ (%) đồng thời theo 3 Quốc gia (trục hoành) và Trạng thái hoạt động (cột đỏ = Bất hoạt, cột xanh lá = Hoạt động).",
    chartExplanation: [
      "Ở cả 3 cụm quốc gia, cột đỏ (Inactive) luôn cao hơn rõ rệt so với cột xanh lá (Active), cho thấy trạng thái hoạt động giúp giảm 10–17 điểm phần trăm tỷ lệ rời bỏ trên mọi thị trường.",
      "Tại cụm giữa (Germany), cột đỏ Đức Bất hoạt vọt lên 41,1% (cao nhất toàn hệ thống) và ngay cả cột xanh Đức Hoạt động cũng đạt 23,7% — cao hơn cả cột đỏ Pháp Bất hoạt (21,1%).",
      "Tổng thể biểu đồ chứng minh sự cộng hưởng nguy hiểm giữa yếu tố địa lý Đức và trạng thái bất hoạt.",
    ],
    meaningAndStrategy:
      "Chứng minh khủng hoảng tại Đức mang tính cạnh tranh hệ thống về lãi suất và dịch vụ VIP chứ không chỉ do thiếu tương tác ứng dụng. Chiến lược BB Bank cần triển khai là kết hợp đồng thời chương trình kích hoạt App Mobile với chính sách lãi suất tiền gửi cạnh tranh và đội ngũ RM chuyên trách riêng cho thị trường Đức.",
  },
  {
    id: "fig_11",
    code: "FIG 11",
    src: "/figures/fig_11_multivariate_age_products.png",
    title: "Đa biến: Bản đồ nhiệt Độ tuổi × Số lượng Sản phẩm",
    category: "multivariate",
    categoryLabel: "Đa biến & Rò rỉ",
    keyStat: "Trung niên + 3–4 SP: 92–100%",
    chartSummary:
      "Ma trận nhiệt 2 chiều (Heatmap) thể hiện tỷ lệ rời bỏ (%) tại giao điểm của 5 nhóm độ tuổi vòng đời (trục tung) và 4 mức số lượng sản phẩm (trục hoành).",
    chartExplanation: [
      "Cột 2 sản phẩm giữ sắc vàng nhạt an toàn xuyên suốt từ nhóm <30 đến >60 tuổi (nhóm <40 tuổi chỉ 2–5%, kể cả 51–60 tuổi cũng là mức thấp nhất so với các cột còn lại).",
      "Hai cột bên phải (3 sản phẩm và 4 sản phẩm) chuyển sang đỏ đậm ở nhóm trung niên 41–50 và 51–60 tuổi với tỷ lệ rời bỏ từ 92,6% đến 100,0%.",
      "Cột bên trái (1 sản phẩm) cũng chuyển cam đậm ở nhóm 51–60 tuổi (~60%), cho thấy khách trung niên chỉ dùng 1 sản phẩm rất dễ chuyển sang ngân hàng đối thủ.",
      "Tổng thể bản đồ nhiệt khoanh vùng chính xác từng tổ hợp Tuổi × Sản phẩm an toàn và nguy kịch.",
    ],
    meaningAndStrategy:
      "Làm bản đồ hành động trực tiếp cho động cơ Next-Best-Action của BB Bank: tự động cảnh báo đỏ với mọi khách trung niên nắm 3–4 SP để RM liên hệ gỡ gói và hoàn phí, đồng thời đề xuất nâng cấp nhẹ nhàng lên gói 2 SP cho khách 41–60 tuổi đang dùng 1 SP.",
  },
  {
    id: "fig_12",
    code: "FIG 12",
    src: "/figures/fig_12_complain_satisfaction_paradox.png",
    title: "Nghịch lý Dịch vụ: Khiếu nại (Complain) × Điểm Hài lòng",
    category: "multivariate",
    categoryLabel: "Đa biến & Rò rỉ",
    keyStat: "99,51% Complain rời bỏ",
    chartSummary:
      "Biểu đồ cột nhóm đối chiếu tỷ lệ rời bỏ (%) theo 5 mức Điểm hài lòng (1–5 sao) tách riêng hai nhóm: Không khiếu nại (cột xanh lá, Complain = 0) và Đã khiếu nại (cột đỏ, Complain = 1).",
    chartExplanation: [
      "Toàn bộ 5 cột đỏ (Complain = 1) đều cao gần chạm trần 100% (99,2% đến 99,8%) bất kể khách hàng đánh giá hài lòng 1 sao hay 5 sao (tổng cộng 2.034/2.044 KH khiếu nại đã rời bỏ).",
      "Toàn bộ 5 cột xanh lá (Complain = 0) đều sát trục đáy 0% (chỉ 0,05%, tức 4/7.956 KH rời bỏ).",
      "Tổng thể biểu đồ bóc trần bản chất hậu kiểm của biến Complain: khiếu nại phát sinh ngay sát thời điểm đóng tài khoản (Target Leakage), còn điểm hài lòng sau xử lý không đủ để đảo ngược quyết định rời đi.",
    ],
    meaningAndStrategy:
      "Quyết định Kiến trúc Lai (Hybrid Architecture) của BB Bank: (1) Loại bỏ Complain khỏi mô hình học máy XGBoost để AI học dự báo SỚM trước khi khách bức xúc; (2) Khi hệ thống CRM ghi nhận Complain = 1, lập tức kích hoạt Quy tắc nghiệp vụ cứng báo động khẩn SLA 4 giờ để Giám đốc Chi nhánh xử lý trực tiếp.",
  },
  {
    id: "fig_13",
    code: "FIG 13",
    src: "/figures/fig_13_balance_at_risk_matrix.png",
    title: "Bản đồ Dòng tiền Thất thoát (Balance-at-Risk theo Quốc gia & Hạng thẻ)",
    category: "multivariate",
    categoryLabel: "Đa biến & Rò rỉ",
    keyStat: "Đức mất 97,97M EUR (52,76%)",
    chartSummary:
      "Ma trận nhiệt dòng tiền (Heatmap) phân rã tổng 185,68 triệu EUR tiền gửi bị rút khỏi BB Bank theo 3 Quốc gia (hàng) và 4 Hạng thẻ Diamond, Gold, Platinum, Silver (cột).",
    chartExplanation: [
      "Hàng giữa (Germany) đỏ đậm đồng đều trên cả 4 cột hạng thẻ — mỗi hạng thẻ tại Đức đều mất từ 22,81 triệu EUR đến 26,36 triệu EUR (tổng 97,97 triệu EUR, chiếm 52,76% toàn ngân hàng).",
      "Hàng trên (France) ở mức trung bình từ 12,85 đến 15,82 triệu EUR mỗi hạng thẻ (tổng 57,62 triệu EUR).",
      "Hàng dưới (Spain) nhạt nhất với 6,85 đến 8,30 triệu EUR mỗi hạng thẻ (tổng 30,09 triệu EUR).",
      "Tổng thể ma trận chứng minh dòng vốn chảy máu phân bố theo địa bàn và số dư thực tế chứ không tập trung ở riêng hạng thẻ Diamond hay Platinum.",
    ],
    meaningAndStrategy:
      "Thay đổi cách phân bổ ngân sách giữ chân của BB Bank: không chỉ chăm sóc riêng khách cầm thẻ cao cấp mà phải xét theo tổng số dư thực tế và ưu tiên hơn 50% ngân sách cứu vốn cho thị trường Đức.",
  },
];

export const MODELING_FIGURES: ChartFigureItem[] = [
  {
    id: "fig_14",
    code: "FIG 14",
    src: "/figures/fig_14_shap_summary.png",
    title: "SHAP Beeswarm Toàn cục: Động lực Chính Đẩy Rủi ro Churn",
    category: "modeling",
    categoryLabel: "Giải thích AI (SHAP)",
    keyStat: "Test ROC-AUC: 0,8669",
    chartSummary:
      "Biểu đồ SHAP Beeswarm toàn cục giải thích mức độ và chiều hướng tác động của 19 đặc trưng lên mô hình Quán quân XGBoost trên toàn bộ danh mục.",
    chartExplanation: [
      "Trục tung xếp hạng các đặc trưng từ quan trọng nhất (trên cùng: Age, NumOfProducts / Product_Holding_Risk_Tier, IsActiveMember, Geography_Germany, Balance) xuống thấp nhất ở dưới.",
      "Trục hoành thể hiện giá trị SHAP: các chấm nằm bên phải mốc 0 đẩy tăng xác suất rời bỏ, các chấm nằm bên trái mốc 0 kéo giảm rủi ro (giữ chân khách).",
      "Thang màu bên phải cho biết giá trị đặc trưng (đỏ = cao, xanh = thấp): chấm đỏ ở Tuổi cao, Đức và 3–4 SP tập trung hẳn về bên phải; ngược lại 2 SP và Active đẩy mạnh về vùng âm bên trái.",
      "Tổng thể biểu đồ chứng minh XGBoost đạt Test ROC-AUC = 0,8669 nhờ học đúng bản chất nghiệp vụ khớp 100% với phân tích EDA.",
    ],
    meaningAndStrategy:
      "Đáp ứng tiêu chuẩn minh bạch mô hình AI trong ngân hàng (Explainable AI / Basel III), loại bỏ lo ngại 'hộp đen'. Chiến lược BB Bank nên làm là nhúng trực tiếp các tín hiệu cảnh báo hàng đầu (Tuổi 41–60, bất hoạt, 3–4 SP, thị trường Đức) vào bảng giám sát rủi ro hàng tuần của khối Bán lẻ.",
  },
  {
    id: "fig_15",
    code: "FIG 15",
    src: "/figures/fig_15_shap_waterfall_sample.png",
    title: "SHAP Waterfall Cục bộ: Giải thích Lý do cho Từng Khách hàng",
    category: "modeling",
    categoryLabel: "Giải thích AI (SHAP)",
    keyStat: "Top Drivers / Hồ sơ KH",
    chartSummary:
      "Biểu đồ thác nước (SHAP Waterfall) phân rã chi tiết quá trình mô hình XGBoost cộng/trừ từng đặc trưng để ra xác suất rời bỏ cuối cùng cho một khách hàng cụ thể.",
    chartExplanation: [
      "Đáy biểu đồ bắt đầu từ giá trị nền E[f(x)] (mức rủi ro trung bình của toàn bộ danh mục khách hàng BB Bank).",
      "Các thanh màu đỏ hướng sang phải thể hiện những yếu tố đang cộng thêm rủi ro rời bỏ cho hồ sơ này (ví dụ: độ tuổi trung niên, trạng thái bất hoạt hoặc chi nhánh Đức).",
      "Các thanh màu xanh hướng sang trái thể hiện những yếu tố đang giúp bảo vệ khách hàng ở lại (ví dụ: đang dùng gói 2 sản phẩm tối ưu).",
      "Đỉnh biểu đồ cho ra điểm dự báo cuối cùng f(x), giúp giải thích trọn vẹn 100% vì sao khách hàng này bị xếp vào nhóm rủi ro.",
    ],
    meaningAndStrategy:
      "Đáp ứng trực tiếp Quyền được giải thích quyết định tự động theo GDPR Điều 22. Chiến lược vận hành của BB Bank là hiển thị top nguyên nhân đẩy rủi ro ngay trên màn hình Tư vấn 1-1 để chuyên viên RM chọn đúng đòn bẩy thuyết phục thay vì đọc kịch bản rập khuôn.",
  },
  {
    id: "fig_16",
    code: "FIG 16",
    src: "/figures/fig_16_threshold_tuning_curves.png",
    title: "Đường cong Tối ưu Ngưỡng Quyết định Kinh tế (T* = 0,45)",
    category: "modeling",
    categoryLabel: "Tối ưu Ngưỡng",
    keyStat: "T* = 0,45 | F1 tối ưu",
    chartSummary:
      "Biểu đồ đường hai trục tung (Dual-Axis Line Chart) đối chiếu đồng thời các chỉ số thống kê và lợi nhuận ròng khi trượt ngưỡng phân loại xác suất trên tập Validation.",
    chartExplanation: [
      "Trục hoành là ngưỡng quyết định Threshold (T) chạy từ 0,10 đến 0,90 trên 1.500 hồ sơ tập Validation.",
      "Trục tung bên trái thể hiện 3 đường thống kê Precision (tăng dần khi T tăng), Recall (giảm dần khi T tăng) và F1-Score (đạt đỉnh cân bằng quanh T = 0,45).",
      "Trục tung bên phải thể hiện đường Lợi nhuận kinh tế ròng Net ROI (EUR), làm rõ vùng ngưỡng mang lại hiệu quả tài chính cao nhất cho chiến dịch.",
      "Tổng thể biểu đồ chứng minh dịch ngưỡng từ mặc định 0,50 xuống T* = 0,45 vừa nâng F1 vừa tránh bỏ sót khách VIP rút vốn, đạt Top Decile Lift 4,29 lần.",
    ],
    meaningAndStrategy:
      "Khẳng định ngưỡng ra quyết định trong ngân hàng phải gắn với bài toán kinh tế (tổn thất mất khách VIP lớn hơn nhiều lần chi phí một cuộc gọi giữ chân). Chiến lược BB Bank là khóa cứng T* = 0,45 làm ngưỡng cảnh báo chuẩn cho toàn hệ thống Web DSS và rà soát định kỳ mỗi quý khi lãi suất thị trường thay đổi.",
  },
];

export const PRESCRIPTIVE_FIGURES: ChartFigureItem[] = [
  {
    id: "fig_17",
    code: "FIG 17",
    src: "/figures/fig_17_four_quadrants_matrix.png",
    title: "Ma trận Phân khúc 4 Góc Phần tư (Value × Risk trên 10.000 KH)",
    category: "prescriptive",
    categoryLabel: "Phân khúc 4 Quadrants",
    keyStat: "Q1: 1.899 KH | 242,81M €",
    chartSummary:
      "Biểu đồ phân tán 4 góc phần tư (Scatter Matrix) ánh xạ toàn bộ 10.000 khách hàng BB Bank theo Giá trị tiền gửi và Xác suất rời bỏ AI.",
    chartExplanation: [
      "Trục hoành là Số dư tiền gửi (cắt dọc tại ngưỡng VIP 80.000 EUR); trục tung là Xác suất rời bỏ từ mô hình XGBoost (cắt ngang tại ngưỡng tối ưu T* = 0,45).",
      "Góc trên bên phải (Q1 – VIP At-Risk, màu đỏ) gồm 1.899 KH (18,99%) nhưng nắm giữ tới 242,81 triệu EUR (31,75% tổng nguồn vốn ngân hàng); góc trên bên trái (Q2 – Standard At-Risk, màu cam) gồm 754 KH số dư thấp nhưng rủi ro cao.",
      "Hai góc phía dưới là vùng an toàn gồm Q3 – VIP Safe (3.920 KH, màu xanh dương) và Q4 – Standard Safe (3.427 KH, màu xám), chiếm 73,47% toàn danh mục.",
      "Tổng thể biểu đồ biến điểm số AI thành sơ đồ phân tầng khách hàng trực quan để phân bổ chính xác nhân sự và ngân sách.",
    ],
    meaningAndStrategy:
      "Định hình chiến lược phân tầng hành động 4 góc phần tư của BB Bank: tập trung 90% nhân lực Private Banker gọi điện 1-1 và ưu đãi cá nhân hóa cho Q1 (150 EUR/KH); tự động hóa chăm sóc Q2 qua Email/SMS chi phí thấp (25 EUR/KH); chỉ duy trì chăm sóc chuẩn cho Q3–Q4 nhằm tránh lãng phí ngân sách.",
  },
  {
    id: "fig_18",
    code: "FIG 18",
    src: "/figures/fig_18_tiered_roi_breakdown.png",
    title: "Phân rã Hiệu quả Kinh tế Chiến dịch Tiered ROI",
    category: "prescriptive",
    categoryLabel: "Hiệu quả ROI",
    keyStat: "Lãi ròng 3,54M € | ROI 1.164,96%",
    chartSummary:
      "Biểu đồ cột phân rã hiệu quả tài chính (đơn vị Nghìn EUR) đối chiếu trực tiếp Chi phí can thiệp và Lợi nhuận ròng kỳ vọng theo từng phân tầng Q1, Q2 và Tổng chiến dịch.",
    chartExplanation: [
      "Cột chi phí đầu tư ở mức rất gọn: chỉ cần tổng cộng 303.700 EUR (284.850 EUR cho 1.899 KH nhóm Q1 VIP và 18.850 EUR cho 754 KH nhóm Q2 Phổ thông).",
      "Cột giá trị mang lại vượt trội hoàn toàn: bảo toàn thành công 73,95 triệu EUR tiền gửi có nguy cơ rút đi và tạo ra 3,54 triệu EUR lợi nhuận ròng kỳ vọng sau khi trừ mọi chi phí.",
      "So sánh giữa hai phân tầng cho thấy riêng nhóm Q1 VIP đóng góp trên 98% tổng lợi nhuận ròng, đưa tỷ suất sinh lời toàn chiến dịch đạt ROI = 1.164,96% (bỏ 1 EUR thu về hơn 11,65 EUR lãi ròng).",
    ],
    meaningAndStrategy:
      "Chứng minh tính khả thi tài chính vững chắc để Ban Giám đốc BB Bank phê duyệt triển khai thực tế. Chiến lược triển khai đề xuất là thí điểm Tháng 1 với 200 khách hàng Q1 tại chi nhánh Frankfurt (Đức), đo lường tỷ lệ cứu giữ thực tế rồi mở rộng toàn hệ thống sang Pháp và Tây Ban Nha trong Tháng 2–3.",
  },
];
