import { useState } from 'react'
import { useAccount } from 'wagmi'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownLeft, ArrowUpRight, History, LayoutDashboard, type LucideIcon } from 'lucide-react'
import { Header } from '@/components/Header'
import { NetworkBanner } from '@/components/NetworkBanner'
import { ConnectGate } from '@/components/ConnectGate'
import { HomeView } from '@/components/HomeView'
import { SendView } from '@/components/SendView'
import { ReceiveView } from '@/components/ReceiveView'
import { ActivityView } from '@/components/ActivityView'

export type Tab = 'home' | 'send' | 'receive' | 'activity'

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'send', label: 'Send', icon: ArrowUpRight },
  { id: 'receive', label: 'Receive', icon: ArrowDownLeft },
  { id: 'activity', label: 'History', icon: History },
]

export default function App() {
  const { isConnected, isReconnecting } = useAccount()
  const [tab, setTab] = useState<Tab>('home')

  return (
    <div className="app-bg min-h-dvh pb-24">
      <Header />
      <main className="mx-auto max-w-5xl px-4 pt-5">
        {isConnected ? (
          <>
            <nav
              aria-label="Primary"
              className="glass sticky top-[4.5rem] z-20 mb-5 grid grid-cols-4 gap-1 rounded-2xl p-1 sm:mx-auto sm:max-w-md"
            >
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  aria-current={tab === id ? 'page' : undefined}
                  className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition sm:flex-row sm:gap-2 sm:text-sm ${
                    tab === id ? 'text-white' : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab === id && (
                    <motion.span
                      layoutId="tab-pill"
                      className="brand-gradient absolute inset-0 rounded-xl"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon className="relative size-4" />
                  <span className="relative">{label}</span>
                </button>
              ))}
            </nav>

            <NetworkBanner />

            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {tab === 'home' && <HomeView onNavigate={setTab} />}
                {tab === 'send' && <SendView />}
                {tab === 'receive' && <ReceiveView />}
                {tab === 'activity' && <ActivityView />}
              </motion.div>
            </AnimatePresence>
          </>
        ) : isReconnecting ? (
          <div className="mx-auto mt-24 flex max-w-sm flex-col items-center gap-3 text-center text-sm text-[var(--muted)]" aria-busy="true">
            <div className="skeleton h-16 w-16 rounded-2xl" />
            Detecting your wallet...
          </div>
        ) : (
          <div className="pt-6 sm:pt-12">
            <ConnectGate />
          </div>
        )}
      </main>
    </div>
  )
}
