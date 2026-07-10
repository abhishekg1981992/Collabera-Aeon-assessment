export type TransactionCategory =
  | 'Groceries'
  | 'Entertainment'
  | 'Income'
  | 'Transport'
  | 'Shopping'
  | 'Dining'
  | 'Transfer'
  | 'Health'
  | 'Bills'

export interface Transaction {
  id: string
  merchant: string
  category: TransactionCategory
  date: string
  amount: number
  direction: 'credit' | 'debit'
}

/** Pastel chip background + glyph per category (design ref: transactions). */
export const categoryStyles: Record<TransactionCategory, { bg: string; glyph: string }> = {
  Groceries: { bg: 'var(--cat-green)', glyph: '🛒' },
  Entertainment: { bg: 'var(--cat-purple)', glyph: '▶' },
  Income: { bg: 'var(--cat-green)', glyph: '↗' },
  Transport: { bg: 'var(--cat-blue)', glyph: '⛽' },
  Shopping: { bg: 'var(--cat-pink)', glyph: '📦' },
  Dining: { bg: 'var(--cat-yellow)', glyph: '☕' },
  Transfer: { bg: 'var(--cat-blue)', glyph: '⇄' },
  Health: { bg: 'var(--cat-red)', glyph: '♥' },
  Bills: { bg: 'var(--cat-yellow)', glyph: '⚡' },
}

export function formatAmount(amount: number): string {
  const sign = amount >= 0 ? '+' : '-'
  return `${sign}$${Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
