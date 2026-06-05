import {
  createPublicClient,
  http,
  formatEther,
  type Block,
  type Transaction,
} from "viem";
import { mainnet } from "viem/chains";
import type { ETHPriceData, GasData, WhaleTransfer } from "./types";

// ============================
// Viem 公共客户端（Ethereum 主网）
// ============================
export const publicClient = createPublicClient({
  chain: mainnet,
  transport: http(),
});

// ============================
// 获取当前 Gas 费 (Gwei)
// ============================
export async function getCurrentGas(): Promise<number> {
  const gasPrice = await publicClient.getGasPrice();
  // gasPrice 单位是 wei，转成 Gwei
  return Number(gasPrice) / 1e9;
}

// ============================
// 获取最新区块号
// ============================
export async function getBlockNumber(): Promise<bigint> {
  return publicClient.getBlockNumber();
}

// ============================
// 获取最近 N 个区块的 Gas 历史
// ============================
export async function getGasHistory(blockCount: number = 10): Promise<GasData[]> {
  const latestBlock = await publicClient.getBlock({ blockTag: "latest" });
  const latestNumber = Number(latestBlock.number);
  const results: GasData[] = [];

  // 并行获取多个区块
  const blocks = await Promise.all(
    Array.from({ length: blockCount }, (_, i) =>
      publicClient.getBlock({ blockNumber: BigInt(latestNumber - i) })
    )
  );

  for (const block of blocks) {
    results.push({
      timestamp: Number(block.timestamp) * 1000,
      baseFee: Number(block.baseFeePerGas ?? 0n) / 1e9,
      priorityFee: 0, // 简化处理，后续可扩展
    });
  }

  return results.reverse(); // 按时间正序
}

// ============================
// 获取最近区块中的大额 ETH 转账（鲸鱼监控）
// ============================
export async function getWhaleTransfers(
  minEthValue: number = 100,
  blockCount: number = 5
): Promise<WhaleTransfer[]> {
  const latestBlock = await publicClient.getBlock({ blockTag: "latest" });
  const latestNumber = Number(latestBlock.number);
  const transfers: WhaleTransfer[] = [];

  // 获取最近几个区块（含完整交易数据）
  for (let i = 0; i < blockCount; i++) {
    const block = (await publicClient.getBlock({
      blockNumber: BigInt(latestNumber - i),
      includeTransactions: true,
    })) as Block & { transactions: Transaction[] };

    if (!block.transactions) continue;

    for (const tx of block.transactions) {
      if (!tx.value) continue;
      const ethValue = Number(formatEther(tx.value));
      if (ethValue >= minEthValue) {
        transfers.push({
          hash: tx.hash,
          from: tx.from,
          to: tx.to ?? "Contract Creation",
          value: ethValue,
          timestamp: Number(block.timestamp) * 1000,
          blockNumber: Number(block.number),
        });
      }
    }
  }

  return transfers.sort((a, b) => b.value - a.value);
}

// ============================
// 获取 ETH 价格（通过 CoinGecko 免费 API）
// ============================
export async function getETHPrice(): Promise<number> {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd",
      { next: { revalidate: 60 } }
    );
    const data = await res.json();
    return data?.ethereum?.usd ?? 0;
  } catch {
    return 0;
  }
}

// ============================
// 获取 ETH 历史价格（CoinGecko 最近 7 天）
// ============================
export async function getETHPriceHistory(days: number = 7): Promise<ETHPriceData[]> {
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/ethereum/market_chart?vs_currency=usd&days=${days}`,
      { next: { revalidate: 300 } }
    );
    const data = await res.json();
    if (!data?.prices) return [];

    return data.prices.map(([timestamp, price]: [number, number]) => ({
      timestamp,
      price: Math.round(price * 100) / 100,
    }));
  } catch {
    return [];
  }
}

// ============================
// 一键获取所有 Dashboard 数据
// ============================
export async function fetchDashboardData() {
  const [price, priceHistory, gasHistory, whaleTransfers, currentGas] =
    await Promise.all([
      getETHPrice(),
      getETHPriceHistory(7),
      getGasHistory(10),
      getWhaleTransfers(100, 5),
      getCurrentGas(),
    ]);

  return {
    currentPrice: price,
    prices: priceHistory,
    gasHistory,
    whaleTransfers,
    currentGas,
    lastUpdated: new Date(),
  };
}
