"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchDashboardData } from "@/lib/ethereum";
import type { DashboardData, TabKey } from "@/lib/types";
import PriceChart from "@/components/PriceChart";
import GasTracker from "@/components/GasTracker";
import WhaleTransfers from "@/components/WhaleTransfers";
import AIAnalysis from "@/components/AIAnalysis";
import SettingsPanel from "@/components/SettingsPanel";
import {
  Activity,
  Fuel,
  Fish,
  Sparkles,
  Settings,
  RefreshCw,
  Radar,
} from "lucide-react";

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "overview", label: "总览", icon: <Activity size={16} /> },
  { key: "gas", label: "Gas", icon: <Fuel size={16} /> },
  { key: "whales", label: "鲸鱼监控", icon: <Fish size={16} /> },
  { key: "ai-analysis", label: "AI 分析", icon: <Sparkles size={16} /> },
  { key: "settings", label: "设置", icon: <Settings size={16} /> },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setError("");
      const result = await fetchDashboardData();
      setData(result);
    } catch (e: any) {
      setError(e.message || "数据加载失败");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 自动刷新（每 60 秒）
  useEffect(() => {
    const timer = setInterval(() => {
      loadData();
    }, 60_000);
    return () => clearInterval(timer);
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* ===== Header ===== */}
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Radar size={22} className="text-blue-500" />
            <span className="text-base font-bold tracking-tight">
              Web3 Alpha Radar
            </span>
            <span className="text-[10px] font-medium bg-blue-600/20 text-blue-400 px-1.5 py-0.5 rounded">
              BETA
            </span>
          </div>

          <div className="flex items-center gap-3">
            {data?.lastUpdated && (
              <span className="text-[11px] text-slate-500 hidden sm:block">
                更新于 {data.lastUpdated.toLocaleTimeString("zh-CN")}
              </span>
            )}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-50"
              title="刷新数据"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>
      </header>

      {/* ===== Tab Navigation ===== */}
      <nav className="border-b border-slate-800 bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.key
                  ? "border-blue-500 text-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-300"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* ===== Main Content ===== */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-4 rounded-lg bg-red-950/40 border border-red-800/40 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading && !data ? (
          <div className="flex items-center justify-center py-32">
            <RefreshCw size={24} className="animate-spin text-blue-500" />
            <span className="ml-3 text-slate-400">正在获取链上数据...</span>
          </div>
        ) : (
          <>
            {/* 总览 */}
            {activeTab === "overview" && data && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="lg:col-span-2">
                  <PriceChart
                    data={data.prices}
                    currentPrice={data.currentPrice}
                  />
                </div>
                <GasTracker
                  gasHistory={data.gasHistory}
                  currentGas={data.currentGas}
                />
                <WhaleTransfers transfers={data.whaleTransfers} />
              </div>
            )}

            {/* Gas 详情 */}
            {activeTab === "gas" && data && (
              <GasTracker
                gasHistory={data.gasHistory}
                currentGas={data.currentGas}
              />
            )}

            {/* 鲸鱼监控 */}
            {activeTab === "whales" && data && (
              <WhaleTransfers transfers={data.whaleTransfers} />
            )}

            {/* AI 分析 */}
            {activeTab === "ai-analysis" && data && (
              <AIAnalysis
                currentPrice={data.currentPrice}
                currentGas={data.currentGas}
                whaleTransferCount={data.whaleTransfers.length}
              />
            )}

            {/* 设置 */}
            {activeTab === "settings" && <SettingsPanel />}
          </>
        )}
      </main>

      {/* ===== Footer ===== */}
      <footer className="border-t border-slate-800 mt-8">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center text-xs text-slate-600">
          Web3 Alpha Radar — AI-Powered On-Chain Analytics Dashboard
        </div>
      </footer>
    </div>
  );
}
