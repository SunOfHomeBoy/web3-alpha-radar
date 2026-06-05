"use client";

import ReactECharts from "echarts-for-react";
import type { GasData } from "@/lib/types";

interface GasTrackerProps {
  gasHistory: GasData[];
  currentGas: number;
}

export default function GasTracker({ gasHistory, currentGas }: GasTrackerProps) {
  const gasLevel =
    currentGas < 10 ? "low" : currentGas < 30 ? "medium" : "high";

  const gasColor = {
    low: "#22c55e",
    medium: "#eab308",
    high: "#ef4444",
  }[gasLevel];

  const gasLabel = {
    low: "低 Gas",
    medium: "中等",
    high: "高 Gas",
  }[gasLevel];

  const option = {
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(15, 23, 42, 0.9)",
      borderColor: "#334155",
      textStyle: { color: "#e2e8f0", fontSize: 12 },
    },
    grid: { top: 30, right: 16, bottom: 24, left: 50 },
    xAxis: {
      type: "category",
      data: gasHistory.map((_, i) => `B-${gasHistory.length - i}`),
      axisLine: { lineStyle: { color: "#475569" } },
      axisLabel: { color: "#94a3b8", fontSize: 10 },
    },
    yAxis: {
      type: "value",
      name: "Gwei",
      nameTextStyle: { color: "#94a3b8", fontSize: 10 },
      axisLine: { show: false },
      axisLabel: { color: "#94a3b8", fontSize: 10 },
      splitLine: { lineStyle: { color: "#1e293b" } },
    },
    series: [
      {
        name: "Base Fee",
        type: "bar",
        data: gasHistory.map((g) => g.baseFee.toFixed(2)),
        itemStyle: {
          color: {
            type: "linear",
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(139, 92, 246, 0.8)" },
              { offset: 1, color: "rgba(139, 92, 246, 0.2)" },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
      },
    ],
  };

  return (
    <div className="rounded-xl bg-slate-900 border border-slate-700/50 p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-300">Gas 费追踪</h3>
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ backgroundColor: gasColor }}
          />
          <span className="text-sm font-bold" style={{ color: gasColor }}>
            {currentGas.toFixed(1)} Gwei ({gasLabel})
          </span>
        </div>
      </div>
      <ReactECharts
        option={option}
        style={{ height: 200 }}
        opts={{ renderer: "canvas" }}
      />
    </div>
  );
}
