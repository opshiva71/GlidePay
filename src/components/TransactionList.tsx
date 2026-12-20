import { ArrowDownLeft, ArrowUpRight, ExternalLink, Loader2, RefreshCw, Repeat, Inbox } from 'lucide-react'
import { motion } from 'framer-motion'
import type { UsdcTransfer } from '@/hooks/useTransactions'
import { formatUsdcDisplay, shortAddress, txUrl } from '@/lib/glide'

const dateFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

function TxRow({ tx, index }: { tx: UsdcTransfer; index: number }) {
  const sent = tx.direction === 'sent'
  const self = tx.direction === 'self'
  const counterparty = sent ? tx.to : tx.from
  const Icon = self ? Repeat : sent ? ArrowUpRight : ArrowDownLeft
  const tone = self ? 'text-[var(--electric)] bg-[var(--electric)]/12' : sent ? 'text-[var(--danger)] bg-[var(--danger)]/12' : 'text-[var(--success)] bg-[var(--success)]/12'

  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.03 }}
    >
      <a
        href={txUrl(tx.hash)}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex min-h-16 items-center gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-white/5"
      >
        <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${tone}`}>
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="text-sm font-semibold">{self ? 'Self transfer' : sent ? 'Sent' : 'Received'}</span>
            <span className="rounded-full bg-[var(--success)]/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--success)]">
              Confirmed
            </span>
          </span>
          <span className="mono block truncate text-xs text-[var(--muted)]">
            {self ? 'Your wallet' : `${sent ? 'To' : 'From'} ${shortAddress(counterparty)}`}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span
            className={`display block text-base font-semibold tabular-nums ${self ? '' : sent ? 'text-[var(--ink)]' : 'text-[var(--success)]'}`}
          >
            {self ? '' : sent ? '-' : '+'}
            {formatUsdcDisplay(tx.amount)} <span className="text-xs font-medium text-[var(--subtle)]">USDC</span>
          </span>
          <span className="flex items-center justify-end gap-1 text-xs text-[var(--subtle)]">
            {dateFmt.format(tx.timestamp)}
            <ExternalLink className="size-3 opacity-0 transition group-hover:opacity-100" />
          </span>
        </span>
      </a>
    </motion.li>
  )
}

interface ListProps {
  items: UsdcTransfer[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  emptyText: string
  hasMore?: boolean
  isFetchingMore?: boolean
  onLoadMore?: () => void
}

export function TransactionList({ items, isLoading, isError, onRetry, emptyText, hasMore, isFetchingMore, onLoadMore }: ListProps) {
  if (isLoading) {
    return (
      <div className="space-y-2 p-1" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 px-2 py-2.5">
            <div className="skeleton size-11 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3.5 w-24" />
              <div className="skeleton h-3 w-36" />
            </div>
            <div className="skeleton h-4 w-20" />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
        <p className="text-sm text-[var(--ink-2)]">Could not load transactions from the Arc Testnet explorer.</p>
        <button
          onClick={onRetry}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-semibold transition hover:bg-white/5"
        >
          <RefreshCw className="size-4" /> Try again
        </button>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-white/5">
          <Inbox className="size-5 text-[var(--muted)]" />
        </span>
        <p className="text-sm text-[var(--muted)]">{emptyText}</p>
      </div>
    )
  }

  return (
    <div>
      <ul className="divide-y divide-white/5">
        {items.map((tx, i) => (
          <TxRow key={tx.id} tx={tx} index={i} />
        ))}
      </ul>
      {hasMore && onLoadMore && (
        <button
          onClick={onLoadMore}
          disabled={isFetchingMore}
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-[var(--electric)] transition hover:bg-white/5 disabled:opacity-60"
        >
          {isFetchingMore && <Loader2 className="size-4 animate-spin" />}
          Load more
        </button>
      )}
    </div>
  )
}
