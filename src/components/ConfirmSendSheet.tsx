import { CheckCircle2, ExternalLink, Loader2, XCircle } from 'lucide-react'
import { useSendUsdc } from '@/hooks/useSendUsdc'
import { ARC_CHAIN, formatUsdcDisplay, shortAddress, txUrl } from '@/lib/glide'
import { formatUsdc } from '@/onchain-money'
import { Sheet } from './Sheet'
import type { Address } from 'viem'

interface Props {
  open: boolean
  to: Address
  amountRaw: bigint
  feeRaw?: bigint
  onClose: () => void
  onDone: () => void
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <dt className="shrink-0 text-[var(--muted)]">{label}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  )
}

export function ConfirmSendSheet({ open, to, amountRaw, feeRaw, onClose, onDone }: Props) {
  const { send, reset, status, hash, error } = useSendUsdc()
  const busy = status === 'signing' || status === 'confirming'

  const close = () => {
    if (busy) return
    if (status === 'success') {
      reset()
      onDone()
      return
    }
    reset()
    onClose()
  }

  return (
    <Sheet open={open} title={status === 'success' ? 'Payment sent' : 'Confirm payment'} onClose={close} locked={busy}>
      {status === 'success' && hash ? (
        <div className="flex flex-col items-center py-4 text-center">
          <CheckCircle2 className="size-14 text-[var(--success)]" />
          <p className="display mt-3 text-3xl font-bold tabular-nums">{formatUsdcDisplay(amountRaw)} USDC</p>
          <p className="mono mt-1 text-xs text-[var(--muted)]">to {shortAddress(to, 8, 6)}</p>
          <p className="mt-3 text-sm text-[var(--ink-2)]">Confirmed on {ARC_CHAIN.name}.</p>
          <a
            href={txUrl(hash)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--electric)]"
          >
            View on ArcScan <ExternalLink className="size-4" />
          </a>
          <button onClick={close} className="btn-primary mt-3 min-h-12 w-full rounded-2xl text-sm font-semibold">
            Done
          </button>
        </div>
      ) : (
        <>
          <dl className="divide-y divide-white/5 rounded-2xl bg-white/[0.03] px-4">
            <Row label="You send">
              <span className="display text-lg font-semibold tabular-nums">{formatUsdcDisplay(amountRaw)} USDC</span>
            </Row>
            <Row label="To">
              <span className="mono break-all text-xs text-[var(--ink-2)]">{to}</span>
            </Row>
            <Row label="Network">{ARC_CHAIN.name}</Row>
            <Row label="Network fee (est.)">
              <span className="tabular-nums">{feeRaw !== undefined ? `~${formatUsdc(feeRaw)} USDC` : 'Estimating...'}</span>
            </Row>
          </dl>

          {status === 'confirming' && hash && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[var(--electric)]/10 p-3 text-sm">
              <Loader2 className="size-5 shrink-0 animate-spin text-[var(--electric)]" />
              <div className="min-w-0">
                <p className="font-semibold">Pending confirmation</p>
                <a
                  href={txUrl(hash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[var(--electric)]"
                >
                  Track on ArcScan <ExternalLink className="size-3" />
                </a>
              </div>
            </div>
          )}

          {status === 'failed' && (
            <div className="mt-4 flex items-start gap-3 rounded-2xl bg-[var(--danger)]/10 p-3 text-sm">
              <XCircle className="mt-0.5 size-5 shrink-0 text-[var(--danger)]" />
              <div className="min-w-0">
                <p className="font-semibold text-[var(--danger)]">Payment not completed</p>
                <p className="text-xs text-[var(--ink-2)]">{error}</p>
                {hash && (
                  <a
                    href={txUrl(hash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--electric)]"
                  >
                    View on ArcScan <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </div>
          )}

          <button
            disabled={busy}
            onClick={() => void send(to, amountRaw)}
            className="btn-primary mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold transition hover:brightness-110 active:scale-[0.99] disabled:opacity-70"
          >
            {status === 'signing' ? (
              <>
                <Loader2 className="size-5 animate-spin" /> Confirm in your wallet...
              </>
            ) : status === 'confirming' ? (
              <>
                <Loader2 className="size-5 animate-spin" /> Confirming...
              </>
            ) : status === 'failed' ? (
              'Try again'
            ) : (
              'Confirm and send'
            )}
          </button>
          <p className="mt-3 text-center text-xs text-[var(--subtle)]">Your wallet signs this transaction. GlidePay never holds your funds.</p>
        </>
      )}
    </Sheet>
  )
}
