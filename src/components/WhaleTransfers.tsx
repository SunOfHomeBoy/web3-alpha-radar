"use client";

import type { WhaleTransfer } from "@/lib/types";
import { ExternalLink } from "lucide-react";

interface WhaleTransfersProps {
  transfers: WhaleTransfer[];
}

function shortAddr(addr: string) {
  if (addr.length < 12) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export default function WhaleTransfers({ transfers }: WhaleTransfersProps) {
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-700/50 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-300">
          大额转账监控 (≥100 ETH)
        </h3>
        <span className="text-xs text-slate-500">最近 5 个区块</span>
      </div>

      {transfers.length === 0 ? (
        <div className="text-center py-10 text-slate-500 text-sm">
          暂无大额转账数据
        </div>
      ) : (
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
          {transfers.map((tx) => (
            <div
              key={tx.hash}
              className="flex items-center justify-between rounded-lg bg-slate-800/60 px-4 py-3 border border-slate-700/30 hover:border-slate-600/50 transition-colors"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <a
                    href={`https://etherscan.io/address/${tx.from}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 font-mono flex items-center gap-1"
                  >
                    {shortAddr(tx.from)}
                    <ExternalLink size={10} />
                  </a>
                  <span className="text-slate-500">→</span>
                  <a
                    href={`https://etherscan.io/address/${tx.to}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 font-mono flex items-center gap-1"
                  >
                    {shortAddr(tx.to)}
                    <ExternalLink size={10} />
                  </a>
                </div>
                <span className="text-[10px] text-slate-600 font-mono">
                  Block #{tx.blockNumber}
                </span>
              </div>
              <div className="text-right flex-shrink-0 ml-4">
                <span className="text-sm font-bold text-amber-400">
                  {tx.value.toLocaleString(undefined, {
                    maximumFractionDigits: 2,
                  })}{" "}
                  ETH
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
