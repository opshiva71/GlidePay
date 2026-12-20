# GlidePay

A non-custodial USDC payment app for Arc Testnet. Connect a wallet, see your live USDC balance, send and receive USDC with a QR code, and browse your real transaction history.

Built with [Arc Studio](https://studio.arc.io)

## Features

- Connect with MetaMask or any browser wallet, plus WalletConnect when configured
- Live USDC balance, connected wallet and network status
- Send USDC with address and amount validation, a confirmation step, and live pending, success or failure status
- Receive USDC with a QR code, copy and share actions, and incoming payments
- Transaction history with Sent and Received filters, linked to the Arc Testnet explorer

GlidePay never holds keys or funds. Every transaction is signed in your wallet.

## Tech stack

React, TypeScript, Vite, Tailwind CSS, wagmi, viem, ConnectKit, Framer Motion

## Development

Prerequisites: [Bun](https://bun.sh)

```bash
bun install
bun run dev
```

Other commands: `bun run check` (lint and typecheck), `bunx vite build` (production build).

### Environment variables

- `VITE_WALLETCONNECT_PROJECT_ID`: optional. Project ID from [WalletConnect Cloud](https://cloud.walletconnect.com). Enables WalletConnect (mobile wallets via QR or deep link). Without it, only browser-injected wallets such as MetaMask are offered.
- `RPC_PROXY_BASE_URL`, `RPC_PROXY_TOKEN`, `RPC_PROXY_CHAINS`: optional outside Arc Studio. Provisioned by Arc Studio for backend services; this app does not read them.

## Network

Arc Testnet, chain ID 5042002, USDC at `0x3600000000000000000000000000000000000000`. Get test USDC from the [Circle faucet](https://faucet.circle.com).
