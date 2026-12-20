import { ConnectKitButton } from 'connectkit'
import { Loader2, Wallet } from 'lucide-react'

export function ConnectButton({ className = '', size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
  return (
    <ConnectKitButton.Custom>
      {({ show, isConnecting }) => (
        <button
          onClick={show}
          disabled={isConnecting}
          className={`btn-primary inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60 ${
            size === 'lg' ? 'min-h-14 px-7 text-base' : 'min-h-11 px-5 text-sm'
          } ${className}`}
        >
          {isConnecting ? <Loader2 className="size-4 animate-spin" /> : <Wallet className="size-4" />}
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      )}
    </ConnectKitButton.Custom>
  )
}
