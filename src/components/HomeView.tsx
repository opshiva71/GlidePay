import { useAccount } from 'wagmi'
import { motion } from 'framer-motion'
import { ArrowDownLeft, ArrowUpRight, ExternalLink, RefreshCw } from 'lucide-react'
import { TokenUSDC } from '@web3icons/react'
import { useUsdcBalance } from '@/hooks/useUsdcBalance'
import { useTransactions } from '@/hooks/useTransactions'
import { ARC_CHAIN, ARC_CHAIN_ID, addressUrl, formatUsdcDisplay } from '@/lib/glide'
import { CopyButton } from './CopyButton'
import { TransactionList } from './TransactionList'
import type { Tab } from '@/App'

export function HomeView({ onNavigate }: { onNavigate: (tab: Tab) => void }) {
  const { address, connector, chainId } = useAccount()
  const balance = useUsdcBalance()
  const recent = useTransactions('all')
  const onArc = chainId === ARC_CHAIN_ID

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-3">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 p-6 sm:p-7"
          style={{
            background:
              'radial-gradient(28rem 16rem at 90% -10%, rgba(139,92,246,0.45), transparent 60%), radial-gradient(24rem 16rem at 0% 110%, rgba(47,123,255,0.4), transparent 60%), #0c1738',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-2)]">Total USDC Balance</span>
            <button
              onClick={() => void balance.refetch()}
              aria-label="Refresh balance"
              className="flex size-10 items-center justify-center rounded-full text-[var(--ink-2)] transition hover:bg-white/10"
            >
              <RefreshCw className="size-4" />
            </button>
          </div>

          <div className="mt-2 flex items-center gap-3">
            <TokenUSDC variant="branded" size={36} />
            {balance.isLoading ? (
              <div className="skeleton h-11 w-48" />
            ) : balance.raw !== undefined ? (
              <div className="flex items-baseline gap-2">
                <span className="display text-4xl font-bold tabular-nums sm:text-5xl">{formatUsdcDisplay(balance.raw)}</span>
                <span className="text-lg font-medium text-[var(--ink-2)]">USDC</span>
              </div>
            ) : (
              <span className="text-sm text-[var(--ink-2)]">Balance unavailable. Check your connection.</span>
            )}
          </div>
          <p className="mt-2 text-xs text-[var(--ink-2)]">Live from {ARC_CHAIN.name}. Also used to pay network fees.</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={() => onNavigate('send')}
              className="btn-primary flex min-h-12 items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition hover:brightness-110 active:scale-[0.98]"
            >
              <ArrowUpRight className="size-4" /> Send USDC
            </button>
            <button
              onClick={() => onNavigate('receive')}
              className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 text-sm font-semibold transition hover:bg-white/15 active:scale-[0.98]"
            >
              <ArrowDownLeft className="size-4" /> Receive USDC
            </button>
          </div>

          {balance.raw === 0n && (
            <p className="mt-4 rounded-xl bg-white/8 px-3 py-2 text-xs text-[var(--ink-2)]">
              Your balance is empty. Get free testnet USDC from the{' '}
              <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                Circle faucet
              </a>
              .
            </p>
          )}
        </motion.section>

        <section className="glass rounded-3xl p-4 sm:p-5">
          <div className="mb-1 flex items-center justify-between px-2">
            <h2 className="display text-lg font-semibold">Recent Transactions</h2>
            <button onClick={() => onNavigate('activity')} className="min-h-11 px-2 text-sm font-semibold text-[var(--electric)]">
              View all
            </button>
          </div>
          <TransactionList
            items={recent.items.slice(0, 5)}
            isLoading={recent.isLoading}
            isError={recent.isError}
            onRetry={recent.refetch}
            emptyText="No USDC transactions for this wallet yet."
          />
        </section>
      </div>

      <aside className="space-y-4 lg:col-span-2">
        <section className="glass rounded-3xl p-5">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Connected Wallet</h2>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[var(--success)]" />
            <span className="text-sm font-semibold">Connected{connector?.name ? ` with ${connector.name}` : ''}</span>
          </div>
          <p className="mono mt-3 break-all rounded-xl bg-white/5 p-3 text-xs text-[var(--ink-2)]">{address}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {address && <CopyButton value={address} label="Copy" className="glass-inner text-[var(--ink)]" />}
            {address && (
              <a
                href={addressUrl(address)}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-inner inline-flex min-h-11 items-center gap-2 rounded-2xl px-4 text-sm font-semibold"
              >
                Explorer <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        </section>

        <section className="glass rounded-3xl p-5">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Current Network</h2>
          <div className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${onArc ? 'bg-[var(--success)]' : 'bg-[var(--warn)]'}`} />
            <span className="text-sm font-semibold">{onArc ? ARC_CHAIN.name : 'Switch to Arc Testnet'}</span>
          </div>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--muted)]">Chain ID</dt>
              <dd className="tabular-nums">{ARC_CHAIN_ID}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--muted)]">Currency</dt>
              <dd>USDC</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--muted)]">Explorer</dt>
              <dd>
                <a
                  href={ARC_CHAIN.explorerBase}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--electric)]"
                >
                  {ARC_CHAIN.explorerBase.replace('https://', '')}
                  <ExternalLink className="size-3" />
                </a>
              </dd>
            </div>
          </dl>
        </section>
      </aside>
    </div>
  )
}
