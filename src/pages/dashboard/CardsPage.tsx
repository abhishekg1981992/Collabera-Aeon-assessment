import { useState } from 'react'
import { AppShell } from '../../components/layout/AppShell.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EyeIcon, EyeOffIcon } from '../../components/ui/icons.tsx'

const details = [
  { label: 'Credit limit', value: '$12,000.00' },
  { label: 'Available credit', value: '$9,840.00' },
  { label: 'Current balance', value: '$2,160.00' },
  { label: 'Payment due', value: 'Jul 25, 2026' },
  { label: 'APR', value: '19.99%' },
]

export function CardsPage() {
  const [revealed, setRevealed] = useState(false)
  const pan = revealed ? '4921 8830 5567 2847' : '•••• •••• •••• 2847'

  return (
    <AppShell title="My Cards">
      <div className="max-w-sm space-y-4">
        <div
          className="rounded-2xl p-6 text-white"
          style={{ background: 'linear-gradient(135deg, var(--cc-grad-1), var(--cc-grad-2))' }}
        >
          <div className="flex items-start justify-between">
            <span className="font-display text-lg font-semibold">NovaBank</span>
            <span className="flex -space-x-2" aria-hidden>
              <span className="size-6 rounded-full bg-gold/80" />
              <span className="size-6 rounded-full bg-gold/50" />
            </span>
          </div>
          <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/50">
            Card number
          </p>
          <p className="mt-1 text-lg tracking-[0.2em] tabular-nums">{pan}</p>
          <div className="mt-6 flex justify-between text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/50">Card holder</p>
              <p className="font-semibold">MARCUS WEBB</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/50">Expires</p>
              <p className="font-semibold">09 / 29</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          className="flex items-center gap-2 px-1 text-sm font-medium text-ink-soft hover:text-ink"
        >
          {revealed ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
          {revealed ? 'Hide card number' : 'Reveal full card number'}
        </button>

        <Card tinted className="overflow-hidden">
          <dl className="divide-y divide-line">
            {details.map((d) => (
              <div key={d.label} className="flex items-center justify-between px-4 py-3">
                <dt className="text-sm text-ink-soft">{d.label}</dt>
                <dd className="text-sm font-semibold text-ink">{d.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </AppShell>
  )
}
