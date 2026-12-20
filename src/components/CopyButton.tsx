import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { copyText } from '@/lib/clipboard'

export function CopyButton({ value, label = 'Copy', className = '' }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  const onClick = async () => {
    const ok = await copyText(value)
    if (!ok) {
      toast.error('Could not copy. Select the address and copy it manually.')
      return
    }
    setCopied(true)
    toast.success('Address copied')
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button
      onClick={() => void onClick()}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold transition active:scale-[0.98] ${className}`}
    >
      {copied ? <Check className="size-4 text-[var(--success)]" /> : <Copy className="size-4" />}
      {copied ? 'Copied' : label}
    </button>
  )
}
