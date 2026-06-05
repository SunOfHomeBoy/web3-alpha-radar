import { NextRequest, NextResponse } from "next/server";

// ============================
// Ethereum JSON-RPC 代理
// 浏览器请求发到 localhost，服务端转发到公共 RPC 节点
// ============================

const RPC_ENDPOINTS = [
  "https://eth.drpc.org",
  "https://eth.meowrpc.com",
  "https://eth-mainnet.public.blastapi.io",
];

async function forwardToRPC(body: string): Promise<Response> {
  for (const endpoint of RPC_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (res.ok) {
        return res;
      }
    } catch {
      // 当前节点不可用，尝试下一个
      continue;
    }
  }

  throw new Error("All RPC endpoints failed");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const rpcRes = await forwardToRPC(body);
    const data = await rpcRes.text();

    return new NextResponse(data, {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "RPC proxy error" },
      { status: 502 }
    );
  }
}
