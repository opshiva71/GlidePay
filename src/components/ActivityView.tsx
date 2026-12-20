import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useTransactions, type TxFilter } from '@/hooks/useTransactions'
import { TransactionList } from './TransactionList'

const FILTERS: { id: TxFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'sent', label: 'Sent' },
  { id: 'received', label: 'Received' },
]

export function ActivityView() {
  const [filter, setFilter] = useState<TxFilter>('all')
  const txs = useTransactions(filter)

  return (
    <section className="glass mx-auto max-w-2xl rounded-3xl p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3 px-1">
        <h1 className="display text-xl font-semibold">Transaction History</h1>
        <button
          onClick={txs.refetch}
          aria-label="Refresh transactions"
          className="flex size-11 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-white/10"
        >
          <RefreshCw className={`size-4 ${txs.isFetching ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div role="tablist" aria-label="Filter transactions" className="mb-3 flex gap-2 px-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`min-h-11 rounded-full px-5 text-sm font-semibold transition ${
              filter === f.id ? 'brand-gradient text-white' : 'glass-inner text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <TransactionList
        items={txs.items}
        isLoading={txs.isLoading}
        isError={txs.isError}
        onRetry={txs.refetch}
        hasMore={txs.hasMore}
        isFetchingMore={txs.isFetchingMore}
        onLoadMore={txs.fetchMore}
        emptyText={
          filter === 'all'
            ? 'No USDC transactions for this wallet yet.'
            : filter === 'sent'
              ? 'You have not sent any USDC yet.'
              : 'You have not received any USDC yet.'
        }
      />
    </section>
  )
}
