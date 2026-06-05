"use client";

import { useState } from "react";
import { analyzeOnChainData, getAIConfig } from "@/lib/ai-service";
import { Sparkles, AlertCircle, Loader2 } from "lucide-react";

interface AIAnalysisProps {
  currentPrice: number;
  currentGas: number;
  whaleTransferCount: number;
}

export default function AIAnalysis({
  currentPrice,
  currentGas,
  whaleTransferCount,
}: AIAnalysisProps) {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    const config = getAIConfig();
    if (!config.apiKey) {
      setError("请先在「设置」中配置 AI API Key");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const analysis = await analyzeOnChainData(
        currentPrice,
        currentGas,
        whaleTransferCount
      );
      setResult(analysis);
    } catch (e: any) {
      setError(e.message || "分析请求失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-slate-900 border border-slate-700/50 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
          <Sparkles size={16} className="text-purple-400" />
          AI 链上分析
        </h3>
        <span className="text-xs text-slate-600">
          模型: {getAIConfig().model || "未配置"}
        </span>
      </div>

      {!result && !loading && !error && (
        <div className="text-center py-8">
          <p className="text-slate-500 text-sm mb-4">
            基于当前链上数据，让 AI 生成专业的市场分析报告
          </p>
          <button
            onClick={handleAnalyze}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-medium transition-all"
          >
            开始 AI 分析
          </button>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-10 gap-3">
          <Loader2 size={20} className="animate-spin text-blue-400" />
          <span className="text-slate-400 text-sm">AI 正在分析链上数据...</span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-red-950/40 border border-red-800/40 p-4">
          <AlertCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-red-300 text-sm">{error}</p>
            <button
              onClick={handleAnalyze}
              className="mt-2 text-xs text-red-400 hover:text-red-300 underline"
            >
              重试
            </button>
          </div>
        </div>
      )}

      {result && (
        <div>
          <div className="rounded-lg bg-slate-800/60 border border-slate-700/40 p-4 mb-3">
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
              {result}
            </p>
          </div>
          <button
            onClick={handleAnalyze}
            className="text-xs text-blue-400 hover:text-blue-300 underline"
          >
            重新分析
          </button>
        </div>
      )}
    </div>
  );
}
