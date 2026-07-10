import { useMemo, useState } from 'react'
import { AppShell } from '../../components/layout/AppShell.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { FilterChip } from '../../components/ui/FilterChip.tsx'
import { PillButton } from '../../components/ui/PillButton.tsx'
import { AlertIcon, SearchIcon } from '../../components/ui/icons.tsx'
import { useTransactions } from '../../hooks/useTransactions.ts'
import {
  categoryStyles,
  formatAmount,
  formatDate,
  type Transaction,
} from '../../lib/transactions.ts'

type Filter = 'all' | 'income' | 'spending'

const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'income', label: 'Income' },
  { key: 'spending', label: 'Spending' },
]

export function TransactionsPage() {
  const { data, loading, error, reload } = useTransactions()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (data ?? []).filter((txn) => {
      if (filter === 'income' && txn.amount < 0) return false
      if (filter === 'spending' && txn.amount >= 0) return false
      if (!query) return true
      return (
        txn.merchant.toLowerCase().includes(query) ||
        txn.category.toLowerCase().includes(query)
      )
    })
  }, [data, search, filter])

  return (
    <AppShell title="Transactions">
      <div className="space-y-4">
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-ink-faint">
            <SearchIcon size={18} />
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transactions..."
            aria-label="Search transactions"
            className="h-11 w-full rounded-full border border-line bg-accent-tint/50 pl-11 pr-4 text-sm outline-none placeholder:text-ink-faint focus:border-accent"
          />
        </div>

        <div className="flex gap-1">
          {filters.map((f) => (
            <FilterChip
              key={f.key}
              label={f.label}
              active={filter === f.key}
              onClick={() => setFilter(f.key)}
            />
          ))}
        </div>

        <Card className="overflow-hidden">
          {loading && <TableSkeleton />}
          {!loading && error && <ErrorState message={error} onRetry={reload} />}
          {!loading && !error && visible.length === 0 && <EmptyState hasQuery={search.length > 0} />}
          {!loading && !error && visible.length > 0 && <TransactionTable rows={visible} />}
        </Card>
      </div>
    </AppShell>
  )
}

function TransactionTable({ rows }: { rows: Transaction[] }) {
  return (
    <table className="w-full border-collapse">
      <caption className="sr-only">Transaction history</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Merchant</th>
          <th scope="col">Category and date</th>
          <th scope="col">Amount</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {rows.map((txn) => {
          const { bg, glyph } = categoryStyles[txn.category]
          const positive = txn.amount >= 0
          return (
            <tr key={txn.id}>
              <td className="py-3 pl-4 pr-2">
                <div className="flex items-center gap-3">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm"
                    style={{ backgroundColor: bg }}
                    aria-hidden
                  >
                    {glyph}
                  </span>
                  <span className="truncate text-sm font-semibold text-ink">{txn.merchant}</span>
                </div>
              </td>
              <td className="hidden px-2 py-3 text-sm text-ink-faint sm:table-cell">
                {txn.category} · {formatDate(txn.date)}
              </td>
              <td
                className={`py-3 pl-2 pr-4 text-right text-sm font-semibold tabular-nums ${
                  positive ? 'text-success' : 'text-ink'
                }`}
              >
                {formatAmount(txn.amount)}
                <span className="block text-xs font-normal text-ink-faint sm:hidden">
                  {txn.category} · {formatDate(txn.date)}
                </span>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function TableSkeleton() {
  return (
    <div className="divide-y divide-line" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3.5">
          <div className="size-9 shrink-0 animate-pulse rounded-full bg-field" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 animate-pulse rounded bg-field" />
            <div className="h-2.5 w-1/4 animate-pulse rounded bg-field" />
          </div>
          <div className="h-3 w-16 animate-pulse rounded bg-field" />
        </div>
      ))}
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertIcon size={22} />
      </span>
      <p className="text-sm text-ink-soft">{message}</p>
      <PillButton onClick={onRetry}>Try again</PillButton>
    </div>
  )
}

function EmptyState({ hasQuery }: { hasQuery: boolean }) {
  return (
    <p className="px-4 py-12 text-center text-sm text-ink-faint">
      {hasQuery ? 'No transactions match your search.' : 'No transactions yet.'}
    </p>
  )
}
