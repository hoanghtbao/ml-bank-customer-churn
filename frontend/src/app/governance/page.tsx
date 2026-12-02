"use client";

import { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/PageHeader";
import ApiStatusState from "@/components/ApiStatusState";
import FigureGallery from "@/components/FigureGallery";
import { useTheme } from "@/components/AppShell";
import { MODELING_FIGURES } from "@/lib/chartCatalog";
import { fetchApi } from "@/lib/api";
import { formatDecimal, formatViDisplay } from "@/lib/formatters";
import {
  ShieldCheck,
  CheckCircle2,
  Cpu,
  FileText,
  BarChart3,
  BookOpen,
  Target,
  ChevronDown,
  ChevronUp,
  Trophy,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";

interface ModelComparisonRow {
  label: string;
  model: string;
  scaler: string;
  train_accuracy: number;
  val_accuracy: number;
  train_f1: number;
  val_f1: number;
  train_roc_auc: number;
  val_roc_auc: number;
  is_champion: boolean;
  diagnosis: string;
}

interface DecileRow {
  Decile: number;
  "Khách hàng": string | number;
  "Số Churn": string | number;
  "Tỷ lệ Churn Decile (%)": string | number;
  "Tích lũy Churn Bắt được (%)": string | number;
  "Hệ số Nâng (Lift)": string | number;
}

interface AblationRow {
  scenario: string;
  description: string;
  val_accuracy: string | number;
  val_f1: string | number;
  val_roc_auc: string | number;
  status: string;
}

interface GovernanceResponse {
  metadata?: {
    model_name?: string;
    champion_model_type?: string;
    scaler?: string;
    optimal_decision_threshold?: string | number;
    feature_columns?: string[];
    test_holdout_metrics?: {
      accuracy?: number;
      precision?: number;
      recall?: number;
      f1_score?: number;
      roc_auc?: number;
    };
    runtime_environment?: {
      python_version?: string;
      scikit_learn_version?: string;
      xgboost_version?: string;
      joblib_version?: string;
    };
  };
  model_comparison?: ModelComparisonRow[];
  decile_lift_table?: DecileRow[];
  ablation_studies?: AblationRow[];
}

type ComparisonMetric = "roc_auc" | "f1" | "accuracy";

const METRIC_OPTIONS: {
  id: ComparisonMetric;
  label: string;
  trainKey: keyof ModelComparisonRow;
  valKey: keyof ModelComparisonRow;
  domain: [number, number];
  championRef: number;
  isPct: boolean;
}[] = [
  {
    id: "roc_auc",
    label: "ROC-AUC (Chỉ số chọn Quán quân)",
    trainKey: "train_roc_auc",
    valKey: "val_roc_auc",
    domain: [0.75, 1.0],
    championRef: 0.8702,
    isPct: false,
  },
  {
    id: "f1",
    label: "F1-Score",
    trainKey: "train_f1",
    valKey: "val_f1",
    domain: [0.45, 0.75],
    championRef: 0.5968,
    isPct: false,
  },
  {
    id: "accuracy",
    label: "Accuracy (%)",
    trainKey: "train_accuracy",
    valKey: "val_accuracy",
    domain: [0.8, 0.94],
    championRef: 0.864,
    isPct: true,
  },
];

export default function GovernancePage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [data, setData] = useState<GovernanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [selectedMetric, setSelectedMetric] = useState<ComparisonMetric>("roc_auc");
  const [showFullTable, setShowFullTable] = useState<boolean>(true);
  const [openNotes, setOpenNotes] = useState({
    chart: true,
    explanation: true,
    strategy: true,
  });

  const fetchGovernance = useCallback(() => {
    fetchApi("/api/governance/metadata")
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.warn("Governance API temporarily unavailable:", err?.message || err);
        setApiError("Không thể tải siêu dữ liệu quản trị mô hình từ FastAPI (:8000).");
        setLoading(false);
      });
  }, []);

  const handleRetry = () => {
    setLoading(true);
    setApiError(null);
    fetchGovernance();
  };

  useEffect(() => {
    fetchGovernance();
  }, [fetchGovernance]);

  if (loading || !data) {
    return (
      <ApiStatusState
        loading={loading}
        error={apiError}
        loadingText="Đang tải Dữ liệu Quản trị & Siêu dữ liệu từ FastAPI..."
        onRetry={handleRetry}
      />
    );
  }

  const meta = data.metadata || {};
  const testMetrics = meta.test_holdout_metrics || {};
  const runtime = meta.runtime_environment || {};
  const modelComparison = data.model_comparison || [];
  const decileTable = data.decile_lift_table || [];
  const ablationTable = data.ablation_studies || [];

  const activeMetricCfg =
    METRIC_OPTIONS.find((m) => m.id === selectedMetric) || METRIC_OPTIONS[0];

  const chartData = modelComparison.map((row) => ({
    label: row.label,
    model: row.model,
    scaler: row.scaler,
    trainVal: Number(row[activeMetricCfg.trainKey]),
    valVal: Number(row[activeMetricCfg.valKey]),
    isChampion: row.is_champion,
  }));

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisTickColor = isDark ? "#94a3b8" : "#475569";

  return (
    <div>
      <PageHeader
        category="AI Governance & Explainability"
        title="Quản Trị Mô Hình & Minh Bạch SHAP (Model Governance)"
        subtitle="So sánh 12 tổ hợp mô hình × bộ chuẩn hóa, khoảng tin cậy 95% Bootstrap CI, phân vị Decile Lift và kiểm soát đạo đức AI"
      />

      {/* 1. Thẻ kiểm toán siêu dữ liệu mô hình quán quân */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors">
          <div className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Mô Hình Quán Quân (Champion Model)</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Mã định danh:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{meta.model_name || "XGBoost_StandardScaler_Proactive"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Thuật toán:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{meta.champion_model_type || "XGBClassifier"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Bộ chuẩn hóa:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{meta.scaler || "StandardScaler"} + OHE</span>
            </div>
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Ngưỡng quyết định T*:</span>
              <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{formatViDisplay(meta.optimal_decision_threshold || "0,45")}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500 dark:text-slate-400">Chiến lược:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Proactive Early-Warning</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors">
          <div className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Môi Trường Thực Thi (Certified Runtime)</span>
          </div>
          <div className="space-y-2 text-xs tabular-nums">
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Python:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{runtime.python_version || "3.13.2"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Scikit-Learn:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{runtime.scikit_learn_version || "1.9.1"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">XGBoost:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{runtime.xgboost_version || "3.4.1"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Joblib:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">v{runtime.joblib_version || "1.6.0"}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500 dark:text-slate-400">Khóa tái lập:</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">random_state = 42</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors">
          <div className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Kiểm Soát Rò Rỉ &amp; Đạo Đức AI</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Khử rò rỉ (Leakage):</span>
              <span className="font-bold text-rose-600 dark:text-rose-400">Complain (Loại bỏ 100%)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Định danh cấm:</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">RowNumber, ID, Surname</span>
            </div>
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Đặc trưng đầu vào:</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{meta.feature_columns?.length || 19} đặc trưng</span>
            </div>
            <div className="flex justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Quy tắc khiếu nại:</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">SLA 4-Hour Escalation</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500 dark:text-slate-400">Tuân thủ quy định:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">EU GDPR Art. 22 &amp; Basel III</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Các chỉ số đánh giá trên tập Test kiểm thử độc lập */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 mb-8 shadow-xs transition-colors">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide mb-1">
          2. Hiệu Năng Kiểm Thử Độc Lập 1 Lần (1-Time Untouched Test Holdout - 1.500 Khách Hàng)
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Tập kiểm thử được niêm phong hoàn toàn và chỉ mở duy nhất 1 lần để thẩm định khách quan năng lực thực chiến ngoài môi trường sản xuất.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 tabular-nums">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Accuracy</div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {formatDecimal(testMetrics.accuracy ? testMetrics.accuracy * 100 : 84.67, 2)}%
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Độ chính xác tổng thể</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Precision</div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {formatDecimal(testMetrics.precision ? testMetrics.precision * 100 : 64.48, 2)}%
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Độ chuẩn xác cảnh báo</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Recall</div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {formatDecimal(testMetrics.recall ? testMetrics.recall * 100 : 54.75, 2)}%
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Tỷ lệ bắt trúng Churn</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">F1-Score</div>
            <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
              {formatDecimal(testMetrics.f1_score || 0.5922, 4)}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">95% CI: [0,54; 0,63]</div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-center col-span-2 md:col-span-1">
            <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase">ROC-AUC</div>
            <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
              {formatDecimal(testMetrics.roc_auc || 0.8437, 4)}
            </div>
            <div className="text-[10px] text-emerald-800 dark:text-emerald-300 font-mono mt-0.5">95% CI: [0,82; 0,87]</div>
          </div>
        </div>
      </div>

      {/* 3. Biểu đồ và bảng đối chuẩn tương tác 12 tổ hợp Mô hình × Bộ chuẩn hóa */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 mb-8 shadow-xs transition-colors">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
              <span>3. So Sánh Trực Quan 12 Tổ Hợp Mô Hình &times; Bộ Chuẩn Hóa (df_result)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Đối chiếu đồng thời 4 thuật toán (XGBoost, RandomForest, LogisticRegression, DecisionTree) &times; 3 bộ chuẩn hóa (Standard, MinMax, Robust) trên Train (7.000 KH) và Validation (1.500 KH).
            </p>
          </div>

          {/* Bộ chọn chỉ số đánh giá (ROC-AUC, F1, Accuracy) */}
          <div
            role="group"
            aria-label="Chọn chỉ số so sánh 12 mô hình"
            className="inline-flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-start"
          >
            {METRIC_OPTIONS.map((opt) => {
              const active = selectedMetric === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedMetric(opt.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Biểu đồ cột nhóm đối chiếu Train và Validation trên cả 12 tổ hợp */}
        <div className="w-full h-[340px] bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 sm:p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 14, right: 16, left: 0, bottom: 38 }}
              barGap={3}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="label"
                angle={-25}
                textAnchor="end"
                interval={0}
                height={56}
                tick={{ fill: axisTickColor, fontSize: 10.5, fontWeight: 600 }}
              />
              <YAxis
                domain={activeMetricCfg.domain}
                tick={{ fill: axisTickColor, fontSize: 11 }}
                tickFormatter={(v: number) =>
                  activeMetricCfg.isPct
                    ? `${formatDecimal(v * 100, 0)}%`
                    : formatDecimal(v, 2)
                }
              />
              <Tooltip
                cursor={{ fill: isDark ? "rgba(51, 65, 85, 0.35)" : "rgba(226, 232, 240, 0.55)" }}
                contentStyle={{
                  backgroundColor: isDark ? "#0f172a" : "#ffffff",
                  borderColor: isDark ? "#334155" : "#cbd5e1",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: isDark ? "#f8fafc" : "#0f172a",
                }}
                formatter={(value, name) => {
                  const num = Number(value ?? 0);
                  const formatted = activeMetricCfg.isPct
                    ? `${formatDecimal(num * 100, 2)}%`
                    : formatDecimal(num, 4);
                  return [formatted, String(name)];
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }} />
              <ReferenceLine
                y={activeMetricCfg.championRef}
                stroke="#10b981"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
              <Bar
                dataKey="trainVal"
                name="Tập Huấn luyện (Train)"
                fill="#94a3b8"
                radius={[5, 5, 0, 0]}
                maxBarSize={22}
              />
              <Bar
                dataKey="valVal"
                name="Tập Thẩm định (Validation)"
                fill="#2563eb"
                radius={[5, 5, 0, 0]}
                maxBarSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 3 khối ghi chú có thể thu gọn (Biểu đồ -> Giải thích biểu đồ -> Ý nghĩa và chiến lược BB Bank) */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs leading-relaxed items-start">
          <div className="lg:col-span-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenNotes((p) => ({ ...p, chart: !p.chart }))}
              aria-expanded={openNotes.chart}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer"
            >
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>Biểu đồ</span>
              </span>
              {openNotes.chart ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              )}
            </button>
            {openNotes.chart && (
              <p className="px-3.5 pb-3 pt-1 text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800">
                Biểu đồ cột nhóm song song đối chiếu đồng thời 12 tổ hợp (4 thuật toán &times; 3 bộ chuẩn hóa) giữa tập Train (cột xám) và tập Validation (cột xanh dương), kèm đường đứt nét xanh lá đánh dấu đỉnh hiệu năng Quán quân.
              </p>
            )}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenNotes((p) => ({ ...p, explanation: !p.explanation }))}
              aria-expanded={openNotes.explanation}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-100/80 dark:hover:bg-slate-900 cursor-pointer"
            >
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
                <span>Giải thích biểu đồ</span>
              </span>
              {openNotes.explanation ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              )}
            </button>
            {openNotes.explanation && (
              <ul className="px-3.5 pb-3 pt-1.5 space-y-1.5 text-[11.5px] text-slate-700 dark:text-slate-300 tabular-nums border-t border-slate-200/70 dark:border-slate-800">
                <li className="flex items-start gap-1.5">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold shrink-0">&bull;</span>
                  <span>Cụm bên trái (<b>XGBoost</b>) dẫn đầu cả Val ROC-AUC (<b>0,8702</b>) lẫn Val F1 (<b>0,5968</b>), với độ lệch Train–Val Accuracy chỉ <b>2,94%</b> (không quá khớp).</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold shrink-0">&bull;</span>
                  <span>Cụm thứ hai (<b>RandomForest</b>) đạt Val ROC-AUC <b>0,8687–0,8694</b> nhưng cột Train AUC (0,9470) cách xa cột Validation hơn XGBoost.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold shrink-0">&bull;</span>
                  <span>Hai cụm bên phải (<b>LogisticRegression</b> 0,8491–0,8505 và <b>DecisionTree</b> 0,8331–0,8398) thấp hơn rõ rệt do hạn chế mô hình hóa quan hệ phi tuyến.</span>
                </li>
              </ul>
            )}
          </div>

          <div className="lg:col-span-4 rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/75 dark:bg-blue-950/35 overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenNotes((p) => ({ ...p, strategy: !p.strategy }))}
              aria-expanded={openNotes.strategy}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-blue-100/60 dark:hover:bg-blue-950/60 cursor-pointer"
            >
              <span className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>Ý nghĩa và chiến lược BB Bank</span>
              </span>
              {openNotes.strategy ? (
                <ChevronUp className="w-3.5 h-3.5 text-blue-500" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-blue-500" aria-hidden="true" />
              )}
            </button>
            {openNotes.strategy && (
              <p className="px-3.5 pb-3 pt-1.5 text-slate-700 dark:text-slate-200 border-t border-blue-200/60 dark:border-blue-900/50">
                Cung cấp bằng chứng định lượng chọn <b>XGBoost + StandardScaler</b> làm mô hình Quán quân đưa vào sản xuất (vừa chính xác nhất vừa ít quá khớp). Với các mô hình cây, 3 bộ chuẩn hóa cho kết quả đồng nhất, đảm bảo độ ổn định khi triển khai thực tế tại BB Bank.
              </p>
            )}
          </div>
        </div>

        {/* Bảng chi tiết 12 dòng có thể đóng mở */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
              Bảng chi tiết 12 tổ hợp thực nghiệm (sắp xếp theo Val ROC-AUC giảm dần)
            </span>
            <button
              type="button"
              onClick={() => setShowFullTable((prev) => !prev)}
              aria-expanded={showFullTable}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <span>{showFullTable ? "Thu gọn bảng" : "Hiện đủ 12 dòng"}</span>
              {showFullTable ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {showFullTable && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold uppercase text-[10.5px]">
                  <tr>
                    <th className="p-2.5">Mô hình</th>
                    <th className="p-2.5">Bộ chuẩn hóa</th>
                    <th className="p-2.5 text-center">Train Acc</th>
                    <th className="p-2.5 text-center">Val Acc</th>
                    <th className="p-2.5 text-center">Train F1</th>
                    <th className="p-2.5 text-center">Val F1</th>
                    <th className="p-2.5 text-center">Train AUC</th>
                    <th className="p-2.5 text-center">Val AUC</th>
                    <th className="p-2.5">Chẩn đoán quá khớp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {modelComparison.map((row) => (
                    <tr
                      key={`${row.model}-${row.scaler}`}
                      className={
                        row.is_champion
                          ? "bg-emerald-50/70 dark:bg-emerald-950/35 font-semibold text-slate-900 dark:text-white"
                          : "hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      }
                    >
                      <td className="p-2.5 font-bold whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <span>{row.model}</span>
                          {row.is_champion && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-bold uppercase">
                              Champion
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="p-2.5 font-mono text-[11px]">{row.scaler}</td>
                      <td className="p-2.5 text-center font-mono">{formatDecimal(row.train_accuracy * 100, 2)}%</td>
                      <td className="p-2.5 text-center font-mono">{formatDecimal(row.val_accuracy * 100, 2)}%</td>
                      <td className="p-2.5 text-center font-mono">{formatDecimal(row.train_f1, 4)}</td>
                      <td className="p-2.5 text-center font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {formatDecimal(row.val_f1, 4)}
                      </td>
                      <td className="p-2.5 text-center font-mono">{formatDecimal(row.train_roc_auc, 4)}</td>
                      <td className="p-2.5 text-center font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {formatDecimal(row.val_roc_auc, 4)}
                      </td>
                      <td className="p-2.5 text-[11px] text-slate-600 dark:text-slate-400">{row.diagnosis}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 4. Bảng phân vị tích lũy Decile Lift */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 mb-8 shadow-xs transition-colors">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide mb-1">
          4. Bảng Phân Vị Tích Lũy (Decile Gain &amp; Cumulative Lift Table)
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Chứng minh hiệu quả tiếp cận có trọng tâm: Decile 1 đạt hệ số Lift lên tới <b>3,97x</b>!
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold uppercase text-[11px]">
              <tr>
                <th className="p-3">Decile</th>
                <th className="p-3">Số Khách Hàng</th>
                <th className="p-3">Số Churn Bắt Được</th>
                <th className="p-3">Tỷ Lệ Churn Decile (%)</th>
                <th className="p-3">Tích Lũy Churn Bắt Được (%)</th>
                <th className="p-3">Hệ Số Nâng (Lift)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
              {decileTable.map((d) => (
                <tr
                  key={d.Decile}
                  className={
                    d.Decile === 1
                      ? "bg-blue-50/70 dark:bg-blue-950/40 font-bold text-blue-900 dark:text-blue-200"
                      : "hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  }
                >
                  <td className="p-3 font-mono">Decile {d.Decile}</td>
                  <td className="p-3 font-mono">{formatViDisplay(d["Khách hàng"])}</td>
                  <td className="p-3 font-mono font-bold text-rose-600 dark:text-rose-400">{formatViDisplay(d["Số Churn"])}</td>
                  <td className="p-3">{formatViDisplay(d["Tỷ lệ Churn Decile (%)"])}</td>
                  <td className="p-3 font-semibold text-blue-700 dark:text-blue-400">{formatViDisplay(d["Tích lũy Churn Bắt được (%)"])}</td>
                  <td className="p-3 font-bold font-mono text-emerald-600 dark:text-emerald-400">{formatViDisplay(d["Hệ số Nâng (Lift)"])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Ma trận nghiên cứu cắt bỏ (Ablation Studies) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 mb-8 shadow-xs transition-colors">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide mb-1">
          5. Nghiên Cứu Triệt Tiêu (Ablation Studies: 4 Kịch Bản Độc Lập)
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Đối chiếu thực nghiệm để chứng minh mô hình không bị thiên lệch và chặn đứng rò rỉ dữ liệu.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold uppercase text-[11px]">
              <tr>
                <th className="p-3">Kịch Bản</th>
                <th className="p-3">Mô Tả Kỹ Thuật</th>
                <th className="p-3">Accuracy</th>
                <th className="p-3">F1-Score</th>
                <th className="p-3">ROC-AUC</th>
                <th className="p-3">Trạng Thái Kiểm Định</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
              {ablationTable.map((a) => (
                <tr
                  key={a.scenario}
                  className={
                    a.scenario.includes("Scenario A (")
                      ? "bg-emerald-50/50 dark:bg-emerald-950/30"
                      : "hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  }
                >
                  <td className="p-3 font-bold text-slate-900 dark:text-white">{formatViDisplay(a.scenario)}</td>
                  <td className="p-3 text-slate-600 dark:text-slate-400">{formatViDisplay(a.description)}</td>
                  <td className="p-3 font-mono">{formatViDisplay(a.val_accuracy)}</td>
                  <td className="p-3 font-mono font-semibold">{formatViDisplay(a.val_f1)}</td>
                  <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">{formatViDisplay(a.val_roc_auc)}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        a.status.includes("RÒ RỈ")
                          ? "bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300"
                          : "bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300"
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Danh mục kiểm tra tuân thủ quản trị mô hình */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 mb-8 shadow-xs transition-colors">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide mb-4">
          6. Danh Mục Kiểm Soát Tuân Thủ Quản Trị Mô Hình (Basel III / SR 11-7 / EU GDPR)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {[
            {
              title: "[SR 11-7] Phân Lập Tuyệt Đối Dữ Liệu",
              desc: "Pipeline tiền xử lý độc lập, không rò rỉ dữ liệu qua các tập Train / Val / Test.",
            },
            {
              title: "[Leakage Audit] Loại Bỏ Triệt Để Biến Complain",
              desc: "Chặn đứng hiện tượng Target Leakage (tương quan 99,86%) trong luồng dự báo sớm.",
            },
            {
              title: "[Basel III] Đánh Giá Khả Năng Tổng Quát Hóa",
              desc: "Kiểm định nghiêm ngặt với khoảng tin cậy 95% Bootstrap CI trên tập Test độc lập.",
            },
            {
              title: "[EU GDPR Art. 22] Kiểm Soát Công Bằng Thuật Toán",
              desc: "Không dùng giới tính (Gender) trong cơ chế định giá ưu đãi giữ chân khách hàng.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">{item.title}</div>
                <div className="text-slate-600 dark:text-slate-400 mt-0.5">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7. Bộ biểu đồ giải thích SHAP và tối ưu ngưỡng quyết định */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide mb-1">
          7. Biểu Đồ Giải Thích AI (SHAP) &amp; Đường Cong Tối Ưu Ngưỡng T*
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Nhấp vào từng biểu đồ để phóng to và thu gọn/mở rộng các mục phân tích chi tiết.
        </p>
        <FigureGallery figures={MODELING_FIGURES} columns={3} />
      </div>
    </div>
  );
}
