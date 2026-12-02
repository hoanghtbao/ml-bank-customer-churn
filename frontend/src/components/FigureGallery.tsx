"use client";

import { useState, useEffect } from "react";
import type { ChartFigureItem } from "@/lib/chartCatalog";
import {
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  BookOpen,
  Target,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
} from "lucide-react";

interface FigureGalleryProps {
  figures: ChartFigureItem[];
  columns?: 2 | 3;
  enableFilter?: boolean;
}

type NoteSectionKey = "chart" | "explanation" | "strategy";

interface SectionVisibility {
  chart: boolean;
  explanation: boolean;
  strategy: boolean;
}

const ALL_OPEN: SectionVisibility = {
  chart: true,
  explanation: true,
  strategy: true,
};

const ALL_CLOSED: SectionVisibility = {
  chart: false,
  explanation: false,
  strategy: false,
};

const FILTER_TABS = [
  { id: "ALL", label: "Tất cả" },
  { id: "univariate", label: "Đơn biến" },
  { id: "bivariate", label: "Nhị biến & WOE/IV" },
  { id: "multivariate", label: "Đa biến & Rò rỉ" },
] as const;

export default function FigureGallery({
  figures,
  columns = 3,
  enableFilter = false,
}: FigureGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [defaultExpanded, setDefaultExpanded] = useState<boolean>(true);
  const [cardSections, setCardSections] = useState<Record<string, SectionVisibility>>({});
  const [modalSections, setModalSections] = useState<SectionVisibility>(ALL_OPEN);

  const visibleFigures =
    !enableFilter || activeFilter === "ALL"
      ? figures
      : figures.filter((f) => f.category === activeFilter);

  const activeFigure =
    lightboxIndex !== null && visibleFigures[lightboxIndex]
      ? visibleFigures[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleFigures.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleFigures.length) % visibleFigures.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, visibleFigures.length]);

  const getCardVisibility = (id: string): SectionVisibility => {
    return cardSections[id] ?? (defaultExpanded ? ALL_OPEN : ALL_CLOSED);
  };

  const toggleCardSection = (id: string, key: NoteSectionKey) => {
    setCardSections((prev) => {
      const current = prev[id] ?? (defaultExpanded ? ALL_OPEN : ALL_CLOSED);
      return {
        ...prev,
        [id]: {
          ...current,
          [key]: !current[key],
        },
      };
    });
  };

  const toggleAllForCard = (id: string) => {
    setCardSections((prev) => {
      const current = prev[id] ?? (defaultExpanded ? ALL_OPEN : ALL_CLOSED);
      const anyOpen = current.chart || current.explanation || current.strategy;
      return {
        ...prev,
        [id]: anyOpen ? ALL_CLOSED : ALL_OPEN,
      };
    });
  };

  const toggleGlobalAll = () => {
    const next = !defaultExpanded;
    setDefaultExpanded(next);
    setCardSections({});
  };

  const toggleModalSection = (key: NoteSectionKey) => {
    setModalSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const anyModalSectionOpen =
    modalSections.chart || modalSections.explanation || modalSections.strategy;

  const toggleAllModalSections = () => {
    setModalSections(anyModalSectionOpen ? ALL_CLOSED : ALL_OPEN);
  };

  const gridColsClass =
    columns === 2
      ? "grid-cols-1 lg:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3";

  return (
    <div className="space-y-5">
      {/* Thanh bộ lọc phân nhóm và nút thu gọn/mở rộng tất cả ghi chú */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3.5 shadow-xs">
        {enableFilter ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_TABS.map((tab) => {
              const count =
                tab.id === "ALL"
                  ? figures.length
                  : figures.filter((f) => f.category === tab.id).length;
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(tab.id);
                    setLightboxIndex(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Nhấp từng mục bên dưới biểu đồ để thu gọn hoặc mở rộng phần giải thích chi tiết
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleGlobalAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ChevronsUpDown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>{defaultExpanded ? "Thu gọn tất cả ghi chú" : "Mở tất cả ghi chú"}</span>
          </button>

          {enableFilter && (
            <span className="hidden xl:inline text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              Nhấp ảnh để phóng to (&larr; / &rarr; / Esc)
            </span>
          )}
        </div>
      </div>

      {/* Lưới hiển thị các thẻ biểu đồ */}
      <div className={`grid ${gridColsClass} gap-5 items-start`}>
        {visibleFigures.map((fig, idx) => {
          const vis = getCardVisibility(fig.id);
          const anyOpen = vis.chart || vis.explanation || vis.strategy;

          return (
            <article
              key={fig.id}
              className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all flex flex-col"
            >
              {/* Hàng nhãn mã biểu đồ và chỉ số nổi bật */}
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-mono text-[10px] font-bold shrink-0">
                    {fig.code}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                    {fig.categoryLabel}
                  </span>
                </div>

                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[10px] font-bold whitespace-nowrap shrink-0 tabular-nums">
                  {fig.keyStat}
                </span>
              </div>

              {/* Tiêu đề biểu đồ */}
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug mb-3">
                {fig.title}
              </h3>

              {/* Ảnh thu nhỏ biểu đồ (nhấp để phóng to) */}
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Phóng to ${fig.title}`}
                className="group relative w-full bg-white rounded-xl border border-slate-200 overflow-hidden p-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <img
                  src={fig.src}
                  alt={fig.title}
                  loading="lazy"
                  className="w-full h-48 object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-slate-900/85 text-white text-[10px] font-semibold inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  <span>Phóng to</span>
                </span>
              </button>

              {/* Thanh bật/tắt nhanh phần giải thích của từng thẻ */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Nội dung phân tích
                </span>
                <button
                  type="button"
                  onClick={() => toggleAllForCard(fig.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <span>{anyOpen ? "Thu gọn" : "Mở tất cả"}</span>
                  {anyOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* 3 mục phân tích đóng/mở: Biểu đồ -> Giải thích biểu đồ -> Ý nghĩa và chiến lược BB Bank */}
              <div className="space-y-2 text-xs leading-relaxed">
                {/* 1. Biểu đồ */}
                <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900/60">
                  <button
                    type="button"
                    onClick={() => toggleCardSection(fig.id, "chart")}
                    aria-expanded={vis.chart}
                    className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                      <BarChart3
                        className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Biểu đồ</span>
                    </span>
                    {vis.chart ? (
                      <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {vis.chart && (
                    <div className="px-3 pb-2.5 pt-0.5 text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800/80">
                      {fig.chartSummary}
                    </div>
                  )}
                </div>

                {/* 2. Giải thích biểu đồ */}
                <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden bg-slate-50/90 dark:bg-slate-950/60">
                  <button
                    type="button"
                    onClick={() => toggleCardSection(fig.id, "explanation")}
                    aria-expanded={vis.explanation}
                    className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-slate-100/80 dark:hover:bg-slate-900 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                      <BookOpen
                        className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Giải thích biểu đồ</span>
                    </span>
                    {vis.explanation ? (
                      <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {vis.explanation && (
                    <ul className="px-3 pb-3 pt-1.5 space-y-1.5 text-[11.5px] text-slate-700 dark:text-slate-300 tabular-nums border-t border-slate-200/70 dark:border-slate-800/80">
                      {fig.chartExplanation.map((line, lineIdx) => (
                        <li key={lineIdx} className="flex items-start gap-1.5">
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold mt-0.5 shrink-0">
                            &bull;
                          </span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* 3. Ý nghĩa và chiến lược BB Bank */}
                <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/60 overflow-hidden bg-blue-50/75 dark:bg-blue-950/35">
                  <button
                    type="button"
                    onClick={() => toggleCardSection(fig.id, "strategy")}
                    aria-expanded={vis.strategy}
                    className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-blue-100/60 dark:hover:bg-blue-950/60 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 font-bold text-blue-900 dark:text-blue-300">
                      <Target
                        className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Ý nghĩa và chiến lược BB Bank</span>
                    </span>
                    {vis.strategy ? (
                      <ChevronUp className="w-3.5 h-3.5 text-blue-500 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-blue-500 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {vis.strategy && (
                    <div className="px-3 pb-3 pt-1.5 text-slate-700 dark:text-slate-200 border-t border-blue-200/60 dark:border-blue-900/50">
                      {fig.meaningAndStrategy}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Hộp thoại phóng to biểu đồ toàn màn hình (Lightbox) */}
      {activeFigure && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeFigure.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-6xl w-full max-h-[94vh] overflow-y-auto shadow-2xl p-5 sm:p-6"
          >
            {/* Phần đầu hộp thoại phóng to và các nút chuyển ảnh */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white font-mono text-[10px] font-bold">
                    {activeFigure.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {activeFigure.categoryLabel}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-mono text-[11px] font-bold tabular-nums">
                    {activeFigure.keyStat}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                    ({(lightboxIndex ?? 0) + 1}/{visibleFigures.length})
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  {activeFigure.title}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={toggleAllModalSections}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                >
                  <ChevronsUpDown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>{anyModalSectionOpen ? "Thu gọn ghi chú" : "Mở ghi chú"}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + visibleFigures.length) % visibleFigures.length
                    )
                  }
                  aria-label="Biểu đồ trước"
                  title="Biểu đồ trước (Mũi tên trái)"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % visibleFigures.length
                    )
                  }
                  aria-label="Biểu đồ tiếp theo"
                  title="Biểu đồ tiếp theo (Mũi tên phải)"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Đóng xem ảnh lớn"
                  title="Đóng (Esc)"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-950 dark:hover:text-rose-300 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Ảnh biểu đồ phóng to (tự mở rộng chiều cao khi ghi chú đang thu gọn) */}
            <div className="my-4 bg-white rounded-2xl border border-slate-200 p-3 flex items-center justify-center">
              <img
                src={activeFigure.src}
                alt={activeFigure.title}
                className={`${
                  anyModalSectionOpen ? "max-h-[52vh]" : "max-h-[70vh]"
                } w-auto object-contain transition-all duration-200`}
              />
            </div>

            {/* 3 khối giải thích đóng/mở trong chế độ phóng to */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs leading-relaxed items-start">
              {/* 1. Biểu đồ */}
              <div className="lg:col-span-3 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleModalSection("chart")}
                  aria-expanded={modalSections.chart}
                  className="w-full p-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-100/80 dark:hover:bg-slate-900 transition-colors cursor-pointer"
                >
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    <span>1. Biểu đồ</span>
                  </span>
                  {modalSections.chart ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                </button>
                {modalSections.chart && (
                  <p className="px-3.5 pb-3.5 pt-1 text-slate-600 dark:text-slate-300 border-t border-slate-200/70 dark:border-slate-800">
                    {activeFigure.chartSummary}
                  </p>
                )}
              </div>

              {/* 2. Giải thích biểu đồ */}
              <div className="lg:col-span-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleModalSection("explanation")}
                  aria-expanded={modalSections.explanation}
                  className="w-full p-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-100/80 dark:hover:bg-slate-900 transition-colors cursor-pointer"
                >
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
                    <span>2. Giải thích biểu đồ</span>
                  </span>
                  {modalSections.explanation ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                </button>
                {modalSections.explanation && (
                  <ul className="px-3.5 pb-3.5 pt-2 space-y-1.5 text-slate-700 dark:text-slate-200 tabular-nums border-t border-slate-200/70 dark:border-slate-800">
                    {activeFigure.chartExplanation.map((line, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-indigo-600 dark:text-indigo-400 font-bold shrink-0">
                          &bull;
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* 3. Ý nghĩa và chiến lược BB Bank */}
              <div className="lg:col-span-4 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleModalSection("strategy")}
                  aria-expanded={modalSections.strategy}
                  className="w-full p-3.5 flex items-center justify-between gap-2 text-left hover:bg-blue-100/70 dark:hover:bg-blue-950/70 transition-colors cursor-pointer"
                >
                  <span className="font-bold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    <span>3. Ý nghĩa và chiến lược BB Bank</span>
                  </span>
                  {modalSections.strategy ? (
                    <ChevronUp className="w-4 h-4 text-blue-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-blue-500 shrink-0" aria-hidden="true" />
                  )}
                </button>
                {modalSections.strategy && (
                  <p className="px-3.5 pb-3.5 pt-1 text-slate-700 dark:text-slate-200 border-t border-blue-200/70 dark:border-blue-900/60">
                    {activeFigure.meaningAndStrategy}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
