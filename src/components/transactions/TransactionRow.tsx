import {
  categoryStyles,
  formatAmount,
  formatDate,
  type Transaction,
} from '../../lib/transactions.ts'

/** One transaction line: category chip, merchant + meta, signed amount. */
export function TransactionRow({ txn }: { txn: Transaction }) {
  const { bg, glyph } = categoryStyles[txn.category]
  const positive = txn.amount >= 0

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm"
        style={{ backgroundColor: bg }}
        aria-hidden
      >
        {glyph}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{txn.merchant}</p>
        <p className="truncate text-xs text-ink-faint">
          {txn.category} · {formatDate(txn.date)}
        </p>
      </div>
      <span
        className={`shrink-0 text-sm font-semibold tabular-nums ${
          positive ? 'text-success' : 'text-ink'
        }`}
      >
        {formatAmount(txn.amount)}
      </span>
    </div>
  )
}
