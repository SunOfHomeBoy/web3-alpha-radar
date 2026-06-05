import { NextResponse } from "next/server";

// ============================
// ETH 实时价格代理
// 服务端获取价格数据，返回给浏览器
// ============================

const PRICE_SOURCES = [
  {
    url: "https://min-api.cryptocompare.com/data/price?fsym=ETH&tsyms=USD",
    parse: (data: any): number => data?.USD,
  },
  {
    url: "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd",
    parse: (data: any): number => data?.ethereum?.usd,
  },
  {
    url: "https://api.coinbase.com/v2/prices/ETH-USD/spot",
    parse: (data: any): number => parseFloat(data?.data?.amount),
  },
  {
    url: "https://api.binance.com/api/v3/ticker/price?symbol=ETHUSDT",
    parse: (data: any): number => parseFloat(data?.price),
  },
];

export async function GET() {
  for (const source of PRICE_SOURCES) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(source.url, { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) continue;
      const data = await res.json();
      const price = source.parse(data);

      if (price && !isNaN(price) && price > 0) {
        return NextResponse.json({ price, source: source.url });
      }
    } catch {
      continue;
    }
  }

  return NextResponse.json({ price: 0, source: null, error: "All price sources failed" }, { status: 502 });
}
