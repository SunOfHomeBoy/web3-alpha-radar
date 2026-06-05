"use client";

import { useState, useEffect } from "react";
import { getAIConfig, saveAIConfig, DEFAULT_AI_CONFIG } from "@/lib/ai-service";
import type { AIConfig } from "@/lib/types";
import { Save, RotateCcw, CheckCircle2 } from "lucide-react";

interface SettingsPanelProps {
  onSave?: () => void;
}

export default function SettingsPanel({ onSave }: SettingsPanelProps) {
  const [config, setConfig] = useState<AIConfig>(DEFAULT_AI_CONFIG);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setConfig(getAIConfig());
  }, []);

  const handleSave = () => {
    saveAIConfig(config);
    setSaved(true);
    onSave?.();
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    setConfig(DEFAULT_AI_CONFIG);
  };

  // 预置模板：方便用户快速切换不同模型
  const presets: { label: string; apiBase: string; model: string }[] = [
    { label: "OpenAI", apiBase: "https://api.openai.com/v1", model: "gpt-4o" },
    { label: "DeepSeek", apiBase: "https://api.deepseek.com/v1", model: "deepseek-chat" },
    { label: "Moonshot", apiBase: "https://api.moonshot.cn/v1", model: "moonshot-v1-8k" },
    { label: "自定义", apiBase: "", model: "" },
  ];

  return (
    <div className="rounded-xl bg-slate-900 border border-slate-700/50 p-6">
      <h3 className="text-lg font-semibold text-slate-200 mb-1">
        AI 模型配置
      </h3>
      <p className="text-xs text-slate-500 mb-6">
        支持任何兼容 OpenAI Chat Completions 格式的 API 接口。配置保存在浏览器本地，不会上传到任何服务器。
      </p>

      {/* 快速切换 */}
      <div className="mb-5">
        <label className="block text-xs font-medium text-slate-400 mb-2">
          快速选择
        </label>
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                if (p.apiBase) {
                  setConfig((prev) => ({
                    ...prev,
                    apiBase: p.apiBase,
                    model: p.model,
                  }));
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                config.apiBase === p.apiBase && config.model === p.model
                  ? "bg-blue-600/20 border-blue-500 text-blue-400"
                  : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* API Base */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-slate-400 mb-1.5">
          API 地址
        </label>
        <input
          type="text"
          value={config.apiBase}
          onChange={(e) =>
            setConfig((prev) => ({ ...prev, apiBase: e.target.value }))
          }
          placeholder="https://api.openai.com/v1"
          className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* API Key */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-slate-400 mb-1.5">
          API Key
        </label>
        <input
          type="password"
          value={config.apiKey}
          onChange={(e) =>
            setConfig((prev) => ({ ...prev, apiKey: e.target.value }))
          }
          placeholder="sk-xxxxxxxxxxxxxxxx"
          className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* Model */}
      <div className="mb-6">
        <label className="block text-xs font-medium text-slate-400 mb-1.5">
          模型名称
        </label>
        <input
          type="text"
          value={config.model}
          onChange={(e) =>
            setConfig((prev) => ({ ...prev, model: e.target.value }))
          }
          placeholder="gpt-4o"
          className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* 按钮组 */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
        >
          {saved ? (
            <>
              <CheckCircle2 size={16} /> 已保存
            </>
          ) : (
            <>
              <Save size={16} /> 保存配置
            </>
          )}
        </button>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium border border-slate-700 transition-colors"
        >
          <RotateCcw size={14} /> 重置
        </button>
      </div>
    </div>
  );
}
