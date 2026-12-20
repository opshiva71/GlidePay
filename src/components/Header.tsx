import { useAccount, useDisconnect } from 'wagmi'
import { LogOut } from 'lucide-react'
import { Logo } from './Logo'
import { ConnectButton } from './ConnectButton'
import { ARC_CHAIN, ARC_CHAIN_ID, shortAddress } from '@/lib/glide'

export function Header() {
  const { address, isConnected, chainId, isReconnecting } = useAccount()
  const { disconnect } = useDisconnect()
  const onArc = chainId === ARC_CHAIN_ID

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-[#060b1c]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
        <Logo />
        <div className="flex items-center gap-2">
          {isConnected && (
            <span
              className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-[var(--ink-2)] sm:flex"
              title={onArc ? undefined : 'Your wallet is on a different network'}
            >
              <span className={`size-2 rounded-full ${onArc ? 'bg-[var(--success)]' : 'bg-[var(--warn)]'}`} />
              {onArc ? ARC_CHAIN.name : 'Wrong network'}
            </span>
          )}
          {isConnected && address ? (
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 py-1 pl-3 pr-1">
              <span className="mono text-xs text-[var(--ink-2)]">{shortAddress(address, 6, 4)}</span>
              <button
                onClick={() => disconnect()}
                aria-label="Disconnect wallet"
                title="Disconnect"
                className="flex size-9 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-white/10 hover:text-[var(--danger)]"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          ) : isReconnecting ? (
            <span className="text-xs text-[var(--muted)]">Reconnecting...</span>
          ) : (
            <ConnectButton />
          )}
        </div>
      </div>
    </header>
  )
}
