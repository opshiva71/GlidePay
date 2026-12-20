import { useMemo, useState } from 'react'
import { useAccount } from 'wagmi'
import { motion } from 'framer-motion'
import { ClipboardPaste, Loader2 } from 'lucide-react'
import { TokenUSDC } from '@web3icons/react'
import { useUsdcBalance } from '@/hooks/useUsdcBalance'
import { useNetworkFee } from '@/hooks/useNetworkFee'
import { ARC_CHAIN, ARC_CHAIN_ID, checkRecipient, formatUsdcDisplay } from '@/lib/glide'
import { AmountError, formatUsdc, parseAmount } from '@/onchain-money'
import { ConfirmSendSheet } from './ConfirmSendSheet'

type AmountCheck = { raw?: bigint; message?: string }

export function SendView() {
  const { address, chainId } = useAccount()
  const balance = useUsdcBalance()
  const fee = useNetworkFee()

  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [reviewing, setReviewing] = useState(false)

  const recipient = useMemo(() => checkRecipient(to, address), [to, address])

  const amountCheck = useMemo<AmountCheck>(() => {
    if (!amount || amount === '.') return {}
    try {
      const parsed = parseAmount(ARC_CHAIN_ID, amount)
      if (parsed.raw <= 0n) return { message: 'Enter an amount greater than zero.' }
      if (balance.raw === undefined) return { raw: parsed.raw }
      if (parsed.raw > balance.raw) {
        return { message: `Insufficient balance. You have ${formatUsdcDisplay(balance.raw)} USDC.` }
      }
      if (fee.feeRaw !== undefined && parsed.raw + fee.feeRaw > balance.raw) {
        return { message: 'Not enough left to cover the network fee. Lower the amount.' }
      }
      return { raw: parsed.raw }
    } catch (e) {
      if (e instanceof AmountError && e.code === 'TOO_MANY_FRACTION_DIGITS') {
        return { message: 'USDC supports up to 6 decimal places.' }
      }
      return { message: 'Enter a valid amount.' }
    }
  }, [amount, balance.raw, fee.feeRaw])

  const maxRaw =
    balance.raw !== undefined && fee.feeRaw !== undefined
      ? balance.raw > fee.feeRaw * 2n
        ? balance.raw - fee.feeRaw * 2n
        : 0n
      : undefined

  const ready = recipient.ok && amountCheck.raw !== undefined && !amountCheck.message && balance.raw !== undefined
  const wrongChain = chainId !== ARC_CHAIN_ID

  const paste = async () => {
    try {
      setTo((await navigator.clipboard.readText()).trim())
    } catch {
      // clipboard read blocked: the user can paste manually
    }
  }

  const onAmount = (value: string) => {
    const cleaned = value.replace(',', '.')
    if (cleaned === '' || /^\d*\.?\d*$/.test(cleaned)) setAmount(cleaned)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-lg">
      <section className="glass rounded-3xl p-5 sm:p-6">
        <h1 className="display text-xl font-semibold">Send USDC</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Payments settle on {ARC_CHAIN.name}. You approve each one in your wallet.</p>

        <div className="mt-5">
          <label htmlFor="recipient" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
            Recipient address
          </label>
          <div
            className={`glass-inner flex items-center gap-2 rounded-2xl px-4 transition focus-within:border-[var(--electric)]/60 ${
              !recipient.ok && recipient.message ? 'border-[var(--danger)]/50' : ''
            }`}
          >
            <input
              id="recipient"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="0x..."
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              className="mono min-h-14 w-full bg-transparent text-sm outline-none placeholder:text-[var(--subtle)]"
            />
            <button
              onClick={() => void paste()}
              aria-label="Paste address"
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-white/10"
            >
              <ClipboardPaste className="size-4" />
            </button>
          </div>
          {!recipient.ok && recipient.message && <p className="mt-2 text-xs text-[var(--danger)]">{recipient.message}</p>}
        </div>

        <div className="mt-5">
          <label htmlFor="amount" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
            Amount
          </label>
          <div
            className={`glass-inner rounded-2xl p-4 transition focus-within:border-[var(--electric)]/60 ${
              amountCheck.message ? 'border-[var(--danger)]/50' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                id="amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => onAmount(e.target.value)}
                placeholder="0.00"
                autoComplete="off"
                className="display w-full min-w-0 bg-transparent text-4xl font-bold tabular-nums outline-none placeholder:text-[var(--subtle)]"
              />
              <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/8 py-1.5 pl-1.5 pr-3 text-sm font-semibold">
                <TokenUSDC variant="branded" size={22} /> USDC
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-[var(--muted)]">
                Available:{' '}
                <span className="tabular-nums text-[var(--ink-2)]">
                  {balance.raw !== undefined ? `${formatUsdcDisplay(balance.raw)} USDC` : balance.isLoading ? 'Loading...' : 'Unavailable'}
                </span>
              </span>
              <button
                disabled={maxRaw === undefined || maxRaw <= 0n}
                onClick={() => maxRaw !== undefined && setAmount(formatUsdc(maxRaw))}
                className="min-h-9 rounded-full px-3 font-semibold text-[var(--electric)] transition hover:bg-white/5 disabled:opacity-40"
              >
                Max
              </button>
            </div>
          </div>
          {amountCheck.message && <p className="mt-2 text-xs text-[var(--danger)]">{amountCheck.message}</p>}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl px-1 text-xs text-[var(--muted)]">
          <span>Estimated network fee</span>
          <span className="tabular-nums text-[var(--ink-2)]">
            {fee.feeRaw !== undefined ? `~${formatUsdc(fee.feeRaw)} USDC` : fee.isError ? 'Unavailable' : 'Estimating...'}
          </span>
        </div>

        <button
          disabled={!ready || balance.isLoading}
          onClick={() => setReviewing(true)}
          className="btn-primary mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          {balance.isLoading ? <Loader2 className="size-5 animate-spin" /> : null}
          {wrongChain ? `Review (switches to ${ARC_CHAIN.name})` : 'Review payment'}
        </button>
      </section>

      {recipient.ok && amountCheck.raw !== undefined && (
        <ConfirmSendSheet
          open={reviewing}
          to={recipient.address}
          amountRaw={amountCheck.raw}
          feeRaw={fee.feeRaw}
          onClose={() => setReviewing(false)}
          onDone={() => {
            setReviewing(false)
            setTo('')
            setAmount('')
          }}
        />
      )}
    </motion.div>
  )
}
