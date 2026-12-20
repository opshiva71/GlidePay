import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'
import QRCode from 'qrcode'
import { Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { useTransactions } from '@/hooks/useTransactions'
import { ARC_CHAIN } from '@/lib/glide'
import { copyText } from '@/lib/clipboard'
import { CopyButton } from './CopyButton'
import { TransactionList } from './TransactionList'

export function ReceiveView() {
  const { address } = useAccount()
  const [qrState, setQrState] = useState<{ address: string; url?: string; failed?: boolean }>()
  const incoming = useTransactions('received')

  useEffect(() => {
    if (!address) return
    let cancelled = false
    QRCode.toDataURL(address, {
      width: 560,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#060b1c', light: '#ffffff' },
    })
      .then((url) => !cancelled && setQrState({ address, url }))
      .catch(() => !cancelled && setQrState({ address, failed: true }))
    return () => {
      cancelled = true
    }
  }, [address])

  const current = qrState?.address === address ? qrState : undefined
  const qr = current?.url
  const qrFailed = !!current?.failed

  const share = async () => {
    if (!address) return
    const text = `Send USDC on ${ARC_CHAIN.name} to my GlidePay address: ${address}`
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'My GlidePay address', text })
        return
      } catch (e) {
        if ((e as { name?: string }).name === 'AbortError') return
      }
    }
    const ok = await copyText(text)
    if (ok) toast.success('Message copied. Paste it anywhere to share.')
    else toast.error('Could not share. Copy the address instead.')
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-2">
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-6 text-center">
        <h1 className="display text-xl font-semibold">Receive USDC</h1>
        <p className="mx-auto mt-1 max-w-xs text-sm text-[var(--muted)]">Scan the code or share your address to get paid.</p>

        <div className="mx-auto mt-5 flex aspect-square w-full max-w-[17rem] items-center justify-center overflow-hidden rounded-3xl bg-white p-1 shadow-[0_0_60px_-12px_rgba(79,110,255,0.65)]">
          {qr ? (
            <img src={qr} alt="QR code of your wallet address" className="size-full" />
          ) : qrFailed ? (
            <p className="px-4 text-sm text-[#060b1c]">QR code unavailable. Copy your address instead.</p>
          ) : (
            <div className="skeleton size-full !rounded-none" />
          )}
        </div>

        <p className="mono mt-5 break-all rounded-2xl bg-white/5 p-3 text-xs text-[var(--ink-2)]">{address}</p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {address && <CopyButton value={address} label="Copy Address" className="glass-inner text-[var(--ink)] hover:bg-white/10" />}
          <button
            onClick={() => void share()}
            className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition hover:brightness-110 active:scale-[0.98]"
          >
            <Share2 className="size-4" /> Share
          </button>
        </div>
        <p className="mt-4 text-xs text-[var(--subtle)]">Only send USDC on {ARC_CHAIN.name} to this address.</p>
      </motion.section>

      <section className="glass rounded-3xl p-4 sm:p-5">
        <h2 className="display mb-1 px-2 text-lg font-semibold">Incoming Transactions</h2>
        <TransactionList
          items={incoming.items.slice(0, 8)}
          isLoading={incoming.isLoading}
          isError={incoming.isError}
          onRetry={incoming.refetch}
          emptyText="No incoming USDC yet. Payments sent to your address will appear here."
        />
      </section>
    </div>
  )
}
