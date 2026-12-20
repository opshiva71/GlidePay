import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

interface SheetProps {
  open: boolean
  title: string
  onClose: () => void
  /** Prevents dismissing while a wallet prompt or confirmation is in flight. */
  locked?: boolean
  children: ReactNode
}

export function Sheet({ open, title, onClose, locked, children }: SheetProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !locked) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, locked, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !locked && onClose()}
        >
          <div className="absolute inset-0 bg-[#02050f]/70 backdrop-blur-sm" />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0b1430] shadow-2xl sm:rounded-3xl"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="brand-gradient h-1" />
            <div className="flex items-center justify-between px-5 pt-4">
              <h2 className="display text-lg font-semibold">{title}</h2>
              <button
                onClick={onClose}
                disabled={locked}
                aria-label="Close"
                className="flex size-10 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-white/10 disabled:opacity-30"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="px-5 pb-6 pt-3">{children}</div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
