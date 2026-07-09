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
  date: string // ISO date
  amount: number // signed; negative = debit
  direction: 'credit' | 'debit'
}

export const transactions: Transaction[] = [
  { id: 'txn-001', merchant: 'Whole Foods Market', category: 'Groceries', date: '2026-07-07', amount: -84.32, direction: 'debit' },
  { id: 'txn-002', merchant: 'Netflix', category: 'Entertainment', date: '2026-07-06', amount: -15.99, direction: 'debit' },
  { id: 'txn-003', merchant: 'Acme Corp — Payroll', category: 'Income', date: '2026-07-05', amount: 4250.0, direction: 'credit' },
  { id: 'txn-004', merchant: 'Shell Gas Station', category: 'Transport', date: '2026-07-04', amount: -67.14, direction: 'debit' },
  { id: 'txn-005', merchant: 'Amazon Prime Order', category: 'Shopping', date: '2026-07-03', amount: -139.99, direction: 'debit' },
  { id: 'txn-006', merchant: 'Blue Bottle Coffee', category: 'Dining', date: '2026-07-03', amount: -8.5, direction: 'debit' },
  { id: 'txn-007', merchant: 'Transfer from Savings', category: 'Transfer', date: '2026-07-02', amount: 500.0, direction: 'credit' },
  { id: 'txn-008', merchant: 'LA Fitness', category: 'Health', date: '2026-07-01', amount: -49.99, direction: 'debit' },
  { id: 'txn-009', merchant: 'Spotify Premium', category: 'Entertainment', date: '2026-06-30', amount: -10.99, direction: 'debit' },
  { id: 'txn-010', merchant: 'Con Edison Utilities', category: 'Bills', date: '2026-06-29', amount: -124.5, direction: 'debit' },
]
