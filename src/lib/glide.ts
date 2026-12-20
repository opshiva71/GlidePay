import { getAddress, isAddress, type Address } from 'viem'
import { buildAddressExplorerUrl, buildTxExplorerUrl, getUsdc, requireChain } from '@/onchain-facts'
import { Amount } from '@/onchain-money'

/** Arc Testnet (chain ID 5042002), resolved from Arc Studio's onchain facts. */
export const ARC_CHAIN_ID = 5042002 as const
export const ARC_CHAIN = requireChain(ARC_CHAIN_ID)

const usdcFact = getUsdc(ARC_CHAIN_ID)
if (!usdcFact) throw new Error('USDC is not registered for Arc Testnet')

export const USDC_ADDRESS = usdcFact.address as Address
export const USDC_DECIMALS_ARC = usdcFact.decimals
export const EXPLORER_BASE = ARC_CHAIN.explorerBase

export const txUrl = (hash: string) => buildTxExplorerUrl(ARC_CHAIN_ID, hash)
export const addressUrl = (address: string) => buildAddressExplorerUrl(ARC_CHAIN_ID, address)

export const shortAddress = (address: string, head = 6, tail = 4) =>
  address.length > head + tail + 2 ? `${address.slice(0, head)}...${address.slice(-tail)}` : address

export const shortHash = (hash: string) => `${hash.slice(0, 10)}...${hash.slice(-6)}`

/** Format a raw 6-decimal USDC amount with grouping and 2 to 6 fraction digits. */
export function formatUsdcDisplay(raw: bigint, minFraction = 2): string {
  const amount = Amount.fromRaw(raw, USDC_DECIMALS_ARC)
  const exact = amount.toString()
  const [whole, fraction = ''] = exact.split('.')
  const groupedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const frac = fraction.length < minFraction ? fraction.padEnd(minFraction, '0') : fraction
  return frac ? `${groupedWhole}.${frac}` : groupedWhole
}

export type RecipientCheck = { ok: true; address: Address } | { ok: false; message: string }

export function checkRecipient(input: string, self?: string): RecipientCheck {
  const value = input.trim()
  if (!value) return { ok: false, message: '' }
  if (!isAddress(value, { strict: false })) {
    return { ok: false, message: 'Enter a valid wallet address (0x followed by 40 characters).' }
  }
  if (!isAddress(value)) {
    return { ok: false, message: 'Address checksum is invalid. Check for typos.' }
  }
  const address = getAddress(value.toLowerCase())
  if (/^0x0{40}$/i.test(value)) {
    return { ok: false, message: 'Sending to the zero address would burn your funds.' }
  }
  if (self && address.toLowerCase() === self.toLowerCase()) {
    return { ok: false, message: 'That is your own address.' }
  }
  return { ok: true, address }
}

/** Turn wallet / RPC failures into short, actionable messages. */
export function parseTxError(error: unknown): { message: string; rejected: boolean } {
  const e = error as { code?: number; shortMessage?: string; message?: string; cause?: { code?: number } } | null
  const text = `${e?.shortMessage ?? ''} ${e?.message ?? ''}`.toLowerCase()
  if (e?.code === 4001 || e?.cause?.code === 4001 || text.includes('user rejected') || text.includes('user denied')) {
    return { message: 'Transaction cancelled in your wallet.', rejected: true }
  }
  if (text.includes('insufficient funds') || text.includes('exceeds balance') || text.includes('transfer amount exceeds')) {
    return { message: 'Insufficient USDC to cover the amount and network fee.', rejected: false }
  }
  if (text.includes('chain mismatch') || text.includes('switch') || text.includes('unrecognized chain')) {
    return { message: 'Your wallet is not on Arc Testnet. Switch network and try again.', rejected: false }
  }
  if (text.includes('reverted')) {
    return { message: 'The transaction was reverted by the network.', rejected: false }
  }
  if (text.includes('rate limit') || text.includes('429')) {
    return { message: 'The network is rate limiting requests. Wait a moment and retry.', rejected: false }
  }
  if (text.includes('network') || text.includes('timeout') || text.includes('fetch') || text.includes('http request failed')) {
    return { message: 'Network issue reaching Arc Testnet. Check your connection and retry.', rejected: false }
  }
  return { message: e?.shortMessage ?? 'Something went wrong. Please try again.', rejected: false }
}
