# SAFEKEEP: Stellar Savings Vault

A multi-vault savings dApp on Stellar testnet. Lock XLM in named vaults until a chosen date — early withdrawal costs a 5% penalty. Designed with a clean, modern, and dark-themed UI.

## Demo & Testing

**Video Demo:**  
<video src="./demo.mp4" controls="controls" width="100%" style="max-width: 800px;">
  Your browser does not support the video tag. <a href="./demo.mp4">Click here to view the demo</a>.
</video>

**Passing Tests:**  
![Passing tests screenshot](./tests.png)

## Features

- **Multi-vault savings** — Create unlimited named vaults per wallet.
- **Time-locked deposits** — Choose preset durations (1 week, 1 month, 3 months) or a custom date.
- **5% early withdrawal penalty** — Locked funds can be withdrawn early at a predefined cost.
- **Freighter wallet integration** — Connect your Stellar wallet in one click.
- **Real-time countdown timers** — Live countdown for every active vault.
- **Local transaction history** — All lock/unlock events logged with Stellar Expert links.
- **Modern UI** — Consistent, branded, high-density dark mode interface.

## Tech Stack

| Layer | Tool |
|---|---|
| Smart contract | Soroban (Rust), Stellar testnet |
| Frontend | Next.js 14 (App Router), TypeScript |
| UI/Typography | Custom inline styles, DM Sans & Manrope (Google Fonts) |
| Wallet | `@stellar/freighter-api` |
| RPC | Raw Soroban JSON-RPC via `fetch` |
| Contract SDK | `@stellar/stellar-sdk` |

## Local Setup

```bash
# 1. Clone
git clone <your-repo-link>
cd stellar-savings-vault

# 2. Install frontend
cd frontend
npm install

# 3. Setup Environment
cp .env.local.example .env.local
# Add your deployed contract ID

# 4. Run dev server
npm run dev
```

## How to Use

1. **Connect wallet** — Click "Connect Wallet" in the header (requires Freighter browser extension).
2. **Create vault** — Click "+ Create Vault", enter a vault name, amount (XLM), and lock duration.
3. **Wait** — Watch the live countdown timer on your vault card.
4. **Withdraw** — Click "Withdraw Funds" after the unlock date for the full amount, or "Accept Penalty & Withdraw" for an early exit.

## Contract Info

- **Network:** Stellar Testnet
- **Contract ID:** `CBXWJZ3SUFUTSJQXPDUOFRP2YBK7QTXJOINOZJGZA2JIUC4EU7CBB27E`
- **Stellar Expert:** https://stellar.expert/explorer/testnet/contract/CBXWJZ3SUFUTSJQXPDUOFRP2YBK7QTXJOINOZJGZA2JIUC4EU7CBB27E
