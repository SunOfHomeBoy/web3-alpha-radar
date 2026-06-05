# Web3 Alpha Radar

> AI-powered on-chain analytics dashboard for Ethereum. Track ETH price trends, real-time gas fees, whale transfers, and get AI-generated market insights.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org)
[![Viem](https://img.shields.io/badge/Viem-2.x-purple?logo=ethereum)](https://viem.sh)
[![ECharts](https://img.shields.io/badge/ECharts-6.x-orange)](https://echarts.apache.org)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

## Features

- **ETH Price Tracker** — 7-day price trend chart with real-time spot price (via CryptoCompare / CoinGecko)
- **Gas Fee Monitor** — Latest block gas fees displayed as bar chart, with low/medium/high status indicator
- **Whale Transfer Alert** — Scans recent blocks for transactions ≥ 100 ETH, with Etherscan links
- **AI On-Chain Analysis** — One-click AI-generated market analysis report (configurable LLM endpoint)
- **Configurable AI Model** — Supports any OpenAI-compatible API (OpenAI, DeepSeek, Moonshot, etc.)
- **Server-Side Proxy** — All external API calls proxied through Next.js API routes, avoiding browser CORS and network issues
- **Auto Refresh** — Dashboard data refreshes every 60 seconds, with manual refresh support

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5.7 |
| Blockchain | Viem (Ethereum JSON-RPC) |
| Charts | ECharts + echarts-for-react |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| Package Manager | pnpm |

## Architecture

```
Browser ──► Next.js API Routes ──► External Services
   │              │
   │   /api/rpc   │──► eth.drpc.org / eth.meowrpc.com / blastapi.io
   │   /api/price │──► CryptoCompare / CoinGecko / Coinbase / Binance
   │              │
   └──► React Dashboard (ECharts + Tailwind)
```

All blockchain and price data is fetched server-side through Next.js API route proxies. This design avoids browser CORS restrictions and network accessibility issues, ensuring reliable data delivery regardless of the client's network environment.

## Quick Start

### Prerequisites

- Node.js >= 18.17
- pnpm (recommended) or npm

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/web3-alpha-radar.git
cd web3-alpha-radar

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### AI Analysis Setup

To use the AI analysis feature:

1. Navigate to the **Settings** tab
2. Select a preset (OpenAI / DeepSeek / Moonshot) or enter custom configuration
3. Fill in your API Base URL and API Key
4. Click **Save**

The AI module is compatible with any OpenAI Chat Completions API format.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── rpc/route.ts          # Ethereum RPC proxy (multi-node fallback)
│   │   ├── price/route.ts        # Real-time ETH price proxy
│   │   └── price-history/route.ts # Historical price proxy
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Dashboard main page (tab-based)
│   └── globals.css                # Global styles (dark theme)
├── components/
│   ├── PriceChart.tsx             # ETH 7-day price line chart
│   ├── GasTracker.tsx             # Gas fee bar chart + status
│   ├── WhaleTransfers.tsx         # Large transfer list
│   ├── AIAnalysis.tsx             # AI analysis panel
│   └── SettingsPanel.tsx          # AI model configuration
├── lib/
│   ├── ethereum.ts                # Viem client + data fetching
│   ├── ai-service.ts              # Configurable AI API service
│   └── types.ts                   # TypeScript type definitions
└── hooks/                         # React hooks (extensible)
```

## Roadmap

- [ ] Multi-chain support (Solana, Base, Arbitrum)
- [ ] Custom token tracking and portfolio view
- [ ] Address labeling and ENS integration
- [ ] Historical whale behavior pattern analysis
- [ ] Push notifications for significant on-chain events
- [ ] Deploy to Vercel with live demo

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## License

[MIT](./LICENSE)
