"use client";

import { useEffect, useRef } from "react";
import ReactECharts from "echarts-for-react";
import type { ETHPriceData } from "@/lib/types";

interface PriceChartProps {
  data: ETHPriceData[];
  currentPrice: number;
}

export default function PriceChart({ data, currentPrice }: PriceChartProps) {
  const chartRef = useRef<ReactECharts>(null);

  useEffect(() => {
    const handleResize = () => chartRef.current?.getEchartsInstance().resize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const option = {
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(15, 23, 42, 0.9)",
      borderColor: "#334155",
      textStyle: { color: "#e2e8f0", fontSize: 12 },
      formatter: (params: any) => {
        const p = params[0];
        const date = new Date(p.value[0]).toLocaleString("zh-CN", {
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
        return `${date}<br/>ETH: <b>$${p.value[1].toLocaleString()}</b>`;
      },
    },
    grid: {
      top: 40,
      right: 20,
      bottom: 30,
      left: 60,
    },
    xAxis: {
      type: "time",
      axisLine: { lineStyle: { color: "#475569" } },
      axisLabel: { color: "#94a3b8", fontSize: 11 },
      splitLine: { show: false },
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisLabel: {
        color: "#94a3b8",
        fontSize: 11,
        formatter: (val: number) => `$${val.toLocaleString()}`,
      },
      splitLine: { lineStyle: { color: "#1e293b" } },
    },
    series: [
      {
        name: "ETH Price",
        type: "line",
        smooth: true,
        symbol: "none",
        lineStyle: { color: "#3b82f6", width: 2 },
        areaStyle: {
          color: {
            type: "linear",
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(59, 130, 246, 0.3)" },
              { offset: 1, color: "rgba(59, 130, 246, 0.02)" },
            ],
          },
        },
        data: data.map((d) => [d.timestamp, d.price]),
      },
    ],
  };

  return (
    <div className="rounded-xl bg-slate-900 border border-slate-700/50 p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-300">ETH 价格趋势 (7天)</h3>
        <span className="text-lg font-bold text-white">
          ${currentPrice.toLocaleString()}
        </span>
      </div>
      <ReactECharts
        ref={chartRef}
        option={option}
        style={{ height: 280 }}
        opts={{ renderer: "canvas" }}
      />
    </div>
  );
}
