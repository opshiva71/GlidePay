import { useInfiniteQuery } from '@tanstack/react-query'
import { useAccount } from 'wagmi'
import { EXPLORER_BASE, USDC_ADDRESS } from '@/lib/glide'

export type TxFilter = 'all' | 'sent' | 'received'

export interface UsdcTransfer {
  id: string
  hash: string
  from: string
  to: string
  amount: bigint
  timestamp: number
  direction: 'sent' | 'received' | 'self'
}

interface ApiItem {
  transaction_hash: string
  log_index: number
  timestamp: string
  from: { hash: string }
  to: { hash: string }
  total: { value: string | null }
}

interface ApiPage {
  items: ApiItem[]
  next_page_params: Record<string, string | number | null> | null
}

async function fetchPage(
  address: string,
  filter: TxFilter,
  cursor: Record<string, string | number | null> | null,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({ type: 'ERC-20', token: USDC_ADDRESS })
  if (filter === 'sent') params.set('filter', 'from')
  if (filter === 'received') params.set('filter', 'to')
  if (cursor) {
    for (const [key, value] of Object.entries(cursor)) {
      if (value !== null && value !== undefined) params.set(key, String(value))
    }
  }
  const res = await fetch(`${EXPLORER_BASE}/api/v2/addresses/${address}/token-transfers?${params}`, { signal })
  if (res.status === 429) throw new Error('rate limit')
  if (!res.ok) throw new Error(`Explorer responded with ${res.status}`)
  const json = (await res.json()) as ApiPage

  const me = address.toLowerCase()
  const items: UsdcTransfer[] = json.items
    .filter((item) => item.total?.value != null)
    .map((item) => {
      const from = item.from.hash
      const to = item.to.hash
      const direction =
        from.toLowerCase() === me && to.toLowerCase() === me ? 'self' : from.toLowerCase() === me ? 'sent' : 'received'
      return {
        id: `${item.transaction_hash}-${item.log_index}`,
        hash: item.transaction_hash,
        from,
        to,
        amount: BigInt(item.total.value ?? '0'),
        timestamp: new Date(item.timestamp).getTime(),
        direction,
      }
    })
  return { items, next: json.next_page_params }
}

/** Real USDC transfers for the connected wallet, read from the Arc Testnet explorer index. */
export function useTransactions(filter: TxFilter) {
  const { address } = useAccount()
  const query = useInfiniteQuery({
    queryKey: ['transactions', address, filter],
    enabled: !!address,
    initialPageParam: null as Record<string, string | number | null> | null,
    queryFn: ({ pageParam, signal }) => fetchPage(address as string, filter, pageParam, signal),
    getNextPageParam: (last) => last.next ?? undefined,
    refetchInterval: 20000,
    retry: 1,
  })

  const items = query.data?.pages.flatMap((p) => p.items) ?? []
  return {
    items,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    hasMore: !!query.hasNextPage,
    isFetchingMore: query.isFetchingNextPage,
    fetchMore: () => void query.fetchNextPage(),
    refetch: () => void query.refetch(),
  }
}
