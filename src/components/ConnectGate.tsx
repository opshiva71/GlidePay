import { motion } from 'framer-motion'
import { ShieldCheck, Zap, QrCode, Smartphone } from 'lucide-react'
import { LogoMark } from './Logo'
import { ConnectButton } from './ConnectButton'
import { ARC_CHAIN } from '@/lib/glide'

const isMobile = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
const hasInjectedWallet = () => typeof window !== 'undefined' && 'ethereum' in window

export function ConnectGate({ title = 'Your money, gliding.' }: { title?: string }) {
  const showMetaMaskLink = isMobile() && !hasInjectedWallet()
  const deepLink = `https://metamask.app.link/dapp/${window.location.host}${window.location.pathname}`

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="glass mx-auto max-w-lg overflow-hidden rounded-3xl p-6 text-center sm:p-10"
    >
      <div className="mx-auto mb-5 flex w-fit rounded-3xl p-1 shadow-[0_0_60px_-10px_rgba(79,110,255,0.7)]">
        <LogoMark size={64} />
      </div>
      <h1 className="display text-balance text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-sm text-pretty text-sm text-[var(--muted)]">
        Send and receive USDC on {ARC_CHAIN.name} with your own wallet. Non-custodial: you sign every transaction, and
        GlidePay never sees your keys.
      </p>

      <div className="mt-7 flex flex-col items-center gap-3">
        <ConnectButton size="lg" className="w-full sm:w-auto" />
        {showMetaMaskLink && (
          <a
            href={deepLink}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--electric)]"
          >
            <Smartphone className="size-4" /> Open in the MetaMask app
          </a>
        )}
      </div>

      <ul className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
        {[
          { icon: ShieldCheck, text: 'Non-custodial. Keys stay in your wallet.' },
          { icon: Zap, text: 'Fast USDC payments on Arc.' },
          { icon: QrCode, text: 'Receive with a QR code.' },
        ].map(({ icon: Icon, text }) => (
          <li key={text} className="glass-inner flex items-start gap-2.5 rounded-2xl p-3 text-xs text-[var(--ink-2)]">
            <Icon className="mt-0.5 size-4 shrink-0 text-[var(--electric)]" />
            {text}
          </li>
        ))}
      </ul>
    </motion.section>
  )
}
