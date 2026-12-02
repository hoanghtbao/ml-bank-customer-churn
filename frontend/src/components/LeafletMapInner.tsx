"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { COUNTRIES_DATA } from "@/lib/mapBranchesData";
import { formatInt } from "@/lib/formatters";
import type { ThemeMode } from "./AppShell";

export type MapStyle = "osm" | "voyager" | "satellite" | "dark";

const TILE_LAYERS: Record<MapStyle, { url: string; attribution: string }> = {
  osm: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  voyager: {
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: '&copy; <a href="https://www.esri.com/">Esri</a> World Imagery',
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
  },
};

const NATIONAL_CONNECTIONS: { positions: [number, number][]; color: string }[] = [
  {
    positions: [
      [51.1657, 10.4515],
      [46.6034, 1.8883],
    ],
    color: "#3b82f6",
  },
  {
    positions: [
      [51.1657, 10.4515],
      [40.4637, -3.7492],
    ],
    color: "#f59e0b",
  },
  {
    positions: [
      [46.6034, 1.8883],
      [40.4637, -3.7492],
    ],
    color: "#10b981",
  },
];

interface LeafletMapInnerProps {
  mapStyle: MapStyle;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
  showGeoJson: boolean;
  targetView: { center: [number, number]; zoom: number; timestamp: number } | null;
  theme: ThemeMode;
}

type LeafletContainerEl = HTMLDivElement & { _leaflet_id?: number };

export default function LeafletMapInner({
  mapStyle,
  selectedCountry,
  onSelectCountry,
  showGeoJson,
  targetView,
  theme,
}: LeafletMapInnerProps) {
  const containerRef = useRef<LeafletContainerEl | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectCountryRef = useRef(onSelectCountry);

  const [geoJsonData, setGeoJsonData] = useState<GeoJSON.GeoJsonObject | null>(null);

  useEffect(() => {
    onSelectCountryRef.current = onSelectCountry;
  }, [onSelectCountry]);

  // Nạp dữ liệu ranh giới GeoJSON 3 quốc gia một lần khi khởi tạo
  useEffect(() => {
    let active = true;
    fetch("/geo/tri_market_countries.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: GeoJSON.GeoJsonObject) => {
        if (active) setGeoJsonData(data);
      })
      .catch((err) => console.warn("GeoJSON overlay skipped:", err));
    return () => {
      active = false;
    };
  }, []);

  // Khởi tạo bản đồ Leaflet trực tiếp bằng API gốc (tránh lỗi tái sử dụng container trong React 19 StrictMode)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Xóa tham chiếu _leaflet_id cũ nếu có khi hot-reload hoặc gắn lại DOM
    if (container._leaflet_id !== undefined) {
      delete container._leaflet_id;
    }

    const map = L.map(container, {
      center: [46.8, 3.8],
      zoom: 5,
      minZoom: 4,
      maxZoom: 11,
      maxBounds: [
        [30, -16],
        [60, 24],
      ],
      maxBoundsViscosity: 0.85,
      scrollWheelZoom: true,
    });

    // Vẽ các đường kết nối cố định giữa 3 thị trường quốc gia
    NATIONAL_CONNECTIONS.forEach((conn) => {
      L.polyline(conn.positions, {
        color: conn.color,
        weight: 2.5,
        opacity: 0.85,
        dashArray: "6 8",
        className: "animate-dash-flow",
      }).addTo(map);
    });

    mapRef.current = map;

    return () => {
      tileLayerRef.current = null;
      geoJsonLayerRef.current = null;
      markersLayerRef.current = null;
      mapRef.current = null;
      try {
        map.remove();
      } catch {
        // Bỏ qua lỗi hủy bản đồ nếu nút DOM đã bị tách khỏi cây giao diện
      }
      if (container._leaflet_id !== undefined) {
        delete container._leaflet_id;
      }
    };
  }, []);

  // Đồng bộ lớp nền bản đồ (TileLayer) mỗi khi đổi giao diện bản đồ
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      try {
        map.removeLayer(tileLayerRef.current);
      } catch {
        // Bỏ qua nếu lớp nền đã bị gỡ trước đó
      }
      tileLayerRef.current = null;
    }

    const currentTile = TILE_LAYERS[mapStyle];
    const nextTile = L.tileLayer(currentTile.url, {
      attribution: currentTile.attribution,
    });
    nextTile.addTo(map);
    tileLayerRef.current = nextTile;
  }, [mapStyle]);

  // Di chuyển góc nhìn bản đồ mượt mà khi người dùng chọn quốc gia mới
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !targetView) return;
    try {
      map.flyTo(targetView.center, targetView.zoom, { duration: 1.2 });
    } catch {
      // Bỏ qua nếu bản đồ đang trong quá trình hủy
    }
  }, [targetView]);

  // Đồng bộ lớp đa giác ranh giới GeoJSON theo quốc gia đang chọn và chủ đề Sáng/Tối
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (geoJsonLayerRef.current) {
      try {
        map.removeLayer(geoJsonLayerRef.current);
      } catch {
        // Bỏ qua nếu lớp GeoJSON đã bị gỡ trước đó
      }
      geoJsonLayerRef.current = null;
    }

    if (!showGeoJson || !geoJsonData) return;

    const getStyle = (feature?: GeoJSON.Feature): L.PathOptions => {
      const countryName = String(feature?.properties?.name || "");
      const isSelected = selectedCountry === countryName || selectedCountry === "ALL";
      const isDark = theme === "dark";

      if (countryName === "Germany") {
        return {
          fillColor: "#ef4444",
          fillOpacity: selectedCountry === "Germany" ? 0.34 : isSelected ? (isDark ? 0.22 : 0.24) : 0.08,
          color: isDark ? "#f59e0b" : "#dc2626",
          weight: selectedCountry === "Germany" ? 3 : 2,
          dashArray: selectedCountry === "Germany" ? "" : "4 4",
        };
      }
      if (countryName === "France") {
        return {
          fillColor: "#3b82f6",
          fillOpacity: selectedCountry === "France" ? 0.34 : isSelected ? (isDark ? 0.2 : 0.22) : 0.08,
          color: isDark ? "#60a5fa" : "#2563eb",
          weight: selectedCountry === "France" ? 3 : 2,
          dashArray: selectedCountry === "France" ? "" : "4 4",
        };
      }
      if (countryName === "Spain") {
        return {
          fillColor: "#10b981",
          fillOpacity: selectedCountry === "Spain" ? 0.34 : isSelected ? (isDark ? 0.2 : 0.22) : 0.08,
          color: isDark ? "#34d399" : "#059669",
          weight: selectedCountry === "Spain" ? 3 : 2,
          dashArray: selectedCountry === "Spain" ? "" : "4 4",
        };
      }
      return {
        fillColor: "#64748b",
        fillOpacity: 0.1,
        color: "#94a3b8",
        weight: 1,
      };
    };

    const layer = L.geoJSON(geoJsonData, {
      style: getStyle,
      onEachFeature: (feature, featureLayer) => {
        const countryName = String(feature?.properties?.name || "");
        const stat = COUNTRIES_DATA[countryName];

        featureLayer.on({
          click: () => {
            if (countryName && COUNTRIES_DATA[countryName]) {
              onSelectCountryRef.current(countryName);
            }
          },
          mouseover: (e: L.LeafletMouseEvent) => {
            const target = e.target as L.Path;
            target.setStyle({ weight: 3.5, fillOpacity: 0.38 });
          },
          mouseout: (e: L.LeafletMouseEvent) => {
            const target = e.target as L.Path;
            target.setStyle(getStyle(feature));
          },
        });

        if (stat) {
          featureLayer.bindTooltip(
            `<div style="font-family: sans-serif; font-size: 11px; font-weight: 700;">
              [${stat.code}] ${stat.name}<br/>
              <span style="color: #2563eb;">Quy mô: ${formatInt(stat.customers)} KH (${stat.pctCustomers})</span> &bull; 
              <span style="color: ${stat.isEpicenter ? "#dc2626" : "#059669"};">Churn: ${stat.churnRatePct}</span>
            </div>`,
            { sticky: true, direction: "top" }
          );
        }
      },
    });

    layer.addTo(map);
    geoJsonLayerRef.current = layer;
  }, [showGeoJson, geoJsonData, selectedCountry, theme]);

  // Đồng bộ 3 điểm đánh dấu quốc gia tương ứng với Pháp, Đức và Tây Ban Nha
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (markersLayerRef.current) {
      try {
        map.removeLayer(markersLayerRef.current);
      } catch {
        // Bỏ qua nếu lớp điểm đánh dấu đã bị gỡ trước đó
      }
      markersLayerRef.current = null;
    }

    const group = L.layerGroup();
    const isDark = theme === "dark";
    const visibleCountries = Object.values(COUNTRIES_DATA);

    visibleCountries.forEach((country) => {
      const isSelected = selectedCountry === country.geographyValue;
      const pinColor = country.isEpicenter ? "#ef4444" : country.color;
      const labelBg = isDark ? "rgba(9, 20, 38, 0.94)" : "rgba(255, 255, 255, 0.96)";
      const labelTitleColor = isDark ? "#ffffff" : "#0f172a";
      const labelSubColor = country.isEpicenter
        ? isDark
          ? "#fca5a5"
          : "#dc2626"
        : isDark
        ? "#6ee7b7"
        : "#047857";

      const iconHtml = `
        <div class="relative flex flex-col items-center justify-center cursor-pointer group" style="width: 158px; height: 72px;">
          <div class="relative flex items-center justify-center" style="width: 42px; height: 42px;">
            <span class="absolute inline-flex w-10 h-10 rounded-full opacity-55 animate-ping" style="background-color: ${pinColor};"></span>
            <span class="absolute inline-flex w-11 h-11 rounded-full opacity-35 animate-pulse border-2" style="border-color: ${pinColor};"></span>
            <span class="relative inline-flex items-center justify-center rounded-full w-9 h-9 shadow-lg border-2 border-white text-xs font-extrabold text-white transition-transform group-hover:scale-110 font-mono" style="background-color: ${pinColor};">
              ${country.code}
            </span>
          </div>
          <div style="margin-top: 3px; background: ${labelBg}; border: 1.5px solid ${
            isSelected ? (isDark ? "#ffffff" : "#0f172a") : pinColor
          }; border-radius: 8px; padding: 2px 8px; white-space: nowrap; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18);">
            <div style="font-size: 10px; font-weight: 800; color: ${labelTitleColor}; text-align: center; line-height: 1.25;">
              ${country.geographyValue.toUpperCase()} &bull; ${formatInt(country.customers)} KH
            </div>
            <div style="font-size: 9px; font-weight: 700; color: ${labelSubColor}; text-align: center; font-family: monospace; line-height: 1.15;">
              Churn: ${country.churnRatePct} (${country.totalBalanceMEur})
            </div>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        className: "custom-glowing-marker",
        html: iconHtml,
        iconSize: [158, 72],
        iconAnchor: [79, 21],
        popupAnchor: [0, -20],
      });

      const marker = L.marker(country.center, { icon: customIcon });

      const cardBg = isDark ? "rgba(2, 6, 23, 0.85)" : "#f8fafc";
      const cardBorder = isDark ? "rgba(51, 65, 85, 0.75)" : "#e2e8f0";
      const headingColor = isDark ? "#ffffff" : "#0f172a";
      const labelMuted = isDark ? "#94a3b8" : "#475569";

      const popupHtml = `
        <div style="font-family: inherit; min-width: 255px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
            <span style="font-weight: 800; font-size: 13px; color: ${headingColor};">[${country.code}] ${country.name}</span>
            <span style="font-size: 9px; padding: 2px 6px; border-radius: 6px; font-weight: 700; font-family: monospace; background: rgba(37, 99, 235, 0.15); color: ${
              isDark ? "#93c5fd" : "#1d4ed8"
            }; border: 1px solid rgba(37, 99, 235, 0.35);">
              ${country.geographyValue}
            </span>
          </div>
          <div style="font-size: 10px; font-weight: 700; color: ${
            country.isEpicenter ? (isDark ? "#fca5a5" : "#dc2626") : isDark ? "#6ee7b7" : "#047857"
          }; margin-bottom: 8px;">
            ${country.riskStatus}
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: ${cardBg}; padding: 8px; border-radius: 10px; border: 1px solid ${cardBorder};">
            <div>
              <div style="font-size: 9px; color: ${labelMuted}; font-weight: 700;">QUY MÔ KHÁCH</div>
              <div style="font-size: 12px; font-weight: 800; color: ${headingColor};">${formatInt(country.customers)} (${country.pctCustomers})</div>
            </div>
            <div>
              <div style="font-size: 9px; color: ${labelMuted}; font-weight: 700;">TỔNG SỐ DƯ</div>
              <div style="font-size: 12px; font-weight: 800; color: ${isDark ? "#34d399" : "#059669"};">${country.totalBalanceMEur}</div>
            </div>
            <div>
              <div style="font-size: 9px; color: ${labelMuted}; font-weight: 700;">TỶ LỆ CHURN</div>
              <div style="font-size: 12px; font-weight: 800; color: ${
                country.isEpicenter ? (isDark ? "#f87171" : "#dc2626") : isDark ? "#38bdf8" : "#2563eb"
              };">${country.churnRatePct} (${formatInt(country.churners)})</div>
            </div>
            <div>
              <div style="font-size: 9px; color: ${labelMuted}; font-weight: 700;">SỐ DƯ = 0 &euro;</div>
              <div style="font-size: 12px; font-weight: 800; color: ${isDark ? "#fbbf24" : "#d97706"};">${formatInt(country.zeroBalanceCount)} (${country.zeroBalancePct})</div>
            </div>
          </div>
          <div style="margin-top: 8px; font-size: 10px; color: ${labelMuted}; text-align: center;">
            Xem chi tiết 4 phân khúc Q1&ndash;Q4 ở bảng bên phải
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on("click", () => {
        onSelectCountryRef.current(country.geographyValue);
      });

      group.addLayer(marker);
    });

    group.addTo(map);
    markersLayerRef.current = group;
  }, [selectedCountry, theme]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[520px] z-10"
      aria-label="Bản đồ tương tác 3 quốc gia BB Bank"
    />
  );
}
