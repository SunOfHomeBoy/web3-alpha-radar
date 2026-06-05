import { NextRequest, NextResponse } from "next/server";

// ============================
// ETH 历史价格代理（多源 fallback）
// ============================

export async function GET(req: NextRequest) {
  const days = parseInt(req.nextUrl.searchParams.get("days") || "7");
  const limit = days * 24; // 每小时一个数据点

  // 数据源 1：CryptoCompare（更稳定）
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(
      `https://min-api.cryptocompare.com/data/v2/histohour?fsym=ETH&tsym=USD&limit=${limit}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const points = data?.Data?.Data;
      if (points && points.length > 0) {
        const prices = points.map((p: any) => ({
          timestamp: p.time * 1000,
          price: Math.round(p.close * 100) / 100,
        }));
        return NextResponse.json({ prices });
      }
    }
  } catch {
    // CryptoCompare 不可用，继续尝试下一个
  }

  // 数据源 2：CoinGecko
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/ethereum/market_chart?vs_currency=usd&days=${days}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const prices = data?.prices?.map(([timestamp, price]: [number, number]) => ({
        timestamp,
        price: Math.round(price * 100) / 100,
      }));

      if (prices && prices.length > 0) {
        return NextResponse.json({ prices });
      }
    }
  } catch {
    // CoinGecko 也不可用
  }

  return NextResponse.json(
    { prices: [], error: "All price history sources failed" },
    { status: 502 }
  );
}
