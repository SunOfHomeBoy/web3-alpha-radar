import type { AIConfig } from "./types";

// ============================
// AI 配置存储键
// ============================
const AI_CONFIG_KEY = "web3-alpha-radar-ai-config";

// ============================
// 默认配置（用户首次使用时需自行填写）
// ============================
export const DEFAULT_AI_CONFIG: AIConfig = {
  apiBase: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o",
};

// ============================
// 读取 / 保存 AI 配置（浏览器内存，不持久化到磁盘）
// ============================
let currentConfig: AIConfig = { ...DEFAULT_AI_CONFIG };

export function getAIConfig(): AIConfig {
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(AI_CONFIG_KEY);
      if (stored) {
        currentConfig = JSON.parse(stored);
      }
    } catch {
      // ignore parse errors
    }
  }
  return currentConfig;
}

export function saveAIConfig(config: AIConfig): void {
  currentConfig = { ...config };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(config));
  }
}

// ============================
// 通用 AI 对话接口（兼容 OpenAI Chat Completions 格式）
// ============================
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function chatCompletion(
  messages: ChatMessage[],
  config?: AIConfig
): Promise<string> {
  const cfg = config ?? getAIConfig();

  if (!cfg.apiKey) {
    throw new Error("请先在设置中配置 AI API Key");
  }

  const url = `${cfg.apiBase.replace(/\/+$/, "")}/chat/completions`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      messages,
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI 请求失败 (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content ?? "无返回内容";
}

// ============================
// 预置分析模板：让 AI 分析链上数据
// ============================
export async function analyzeOnChainData(
  currentPrice: number,
  currentGas: number,
  whaleTransferCount: number
): Promise<string> {
  const systemPrompt = `你是一位专业的区块链分析师，擅长解读链上数据并给出市场洞察。
请用简洁专业的中文回答，包含：
1. 市场概况简述
2. Gas 费分析及其含义
3. 大户行为解读
4. 短期风险提示`;

  const userPrompt = `请根据以下 Ethereum 链上实时数据，给出你的分析：

- ETH 当前价格: $${currentPrice.toLocaleString()}
- 当前 Gas 费: ${currentGas.toFixed(2)} Gwei
- 最近 5 个区块中超过 100 ETH 的大额转账数量: ${whaleTransferCount} 笔

请给出专业分析。`;

  return chatCompletion([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);
}
