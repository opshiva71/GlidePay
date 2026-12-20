/**
 * wagmi configuration
 * Built with Arc Studio — https://studio.arc.io
 */

import { http, createConfig } from 'wagmi'
import { mainnet } from 'wagmi/chains'
import { defineChain } from 'viem'
import { arcTestnet as viemArcTestnet } from 'viem/chains'
import { injected, walletConnect } from 'wagmi/connectors'
import { registerChain } from './tracing'
import { requireChain } from './onchain-facts'

const arcFacts = requireChain(viemArcTestnet.id)

/** Arc Testnet, with RPC and explorer taken from Arc Studio's onchain facts. */
export const arcTestnet = defineChain({
  ...viemArcTestnet,
  rpcUrls: { default: { http: arcFacts.rpcUrls } },
  blockExplorers: { default: { name: 'ArcScan', url: arcFacts.explorerBase } },
})

registerChain(arcTestnet.id, arcFacts.rpcUrls[0])

/** WalletConnect needs a real project ID from cloud.walletconnect.com (set VITE_WALLETCONNECT_PROJECT_ID). */
export const walletConnectProjectId: string | undefined =
  import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || undefined

export const config = createConfig({
  chains: [arcTestnet, mainnet], // mainnet needed for ENS resolution
  connectors: [
    injected(),
    ...(walletConnectProjectId
      ? [
          walletConnect({
            projectId: walletConnectProjectId,
            showQrModal: true,
            metadata: {
              name: 'GlidePay',
              description: 'Send and receive USDC on Arc Testnet',
              url: window.location.origin,
              icons: [`${window.location.origin}/favicon.svg`],
            },
          }),
        ]
      : []),
  ],
  transports: {
    [arcTestnet.id]: http(arcFacts.rpcUrls[0]),
    [mainnet.id]: http(), // ENS resolution uses mainnet
  },
})
