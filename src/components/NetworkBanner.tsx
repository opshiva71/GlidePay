import { useAccount, useSwitchChain } from 'wagmi'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { ARC_CHAIN, ARC_CHAIN_ID } from '@/lib/glide'
import { parseTxError } from '@/lib/glide'
import { toast } from 'sonner'

export function NetworkBanner() {
  const { isConnected, chainId } = useAccount()
  const { switchChain, isPending } = useSwitchChain()
  if (!isConnected || chainId === ARC_CHAIN_ID) return null

  return (
    <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[var(--warn)]/30 bg-[var(--warn)]/10 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[var(--warn)]" />
        <p className="text-sm text-[var(--ink-2)]">
          Your wallet is on another network. GlidePay works on {ARC_CHAIN.name} (chain ID {ARC_CHAIN_ID}).
        </p>
      </div>
      <button
        onClick={() =>
          switchChain(
            { chainId: ARC_CHAIN_ID },
            { onError: (e) => toast.error(parseTxError(e).message) },
          )
        }
        disabled={isPending}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--warn)] px-4 text-sm font-semibold text-[#1a1400] transition active:scale-[0.98] disabled:opacity-60"
      >
        {isPending && <Loader2 className="size-4 animate-spin" />}
        Switch to {ARC_CHAIN.name}
      </button>
    </div>
  )
}
