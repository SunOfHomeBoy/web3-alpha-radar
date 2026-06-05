// ============================
// AI 配置类型 —— 用户自定义大模型接口
// ============================
export interface AIConfig {
  /** API 地址，例如 https://api.openai.com/v1 或国内兼容接口 */
  apiBase: string;
  /** API Key */
  apiKey: string;
  /** 模型名称，例如 gpt-4o、deepseek-chat 等 */
  model: string;
}

// ============================
// 链上数据类型
// ============================
export interface ETHPriceData {
  timestamp: number;
  price: number;
}

export interface GasData {
  timestamp: number;
  baseFee: number;       // Gwei
  priorityFee: number;   // Gwei
}

export interface WhaleTransfer {
  hash: string;
  from: string;
  to: string;
  value: number;         // ETH
  timestamp: number;
  blockNumber: number;
}

export interface DashboardData {
  prices: ETHPriceData[];
  gasHistory: GasData[];
  whaleTransfers: WhaleTransfer[];
  currentPrice: number;
  currentGas: number;
  lastUpdated: Date | null;
}

// ============================
// 应用状态
// ============================
export type TabKey = "overview" | "gas" | "whales" | "ai-analysis" | "settings";
