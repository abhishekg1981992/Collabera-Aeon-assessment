import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from '../../lib/api.ts'
import type { Transaction } from '../../lib/transactions.ts'
import { renderWithProviders } from '../../test/renderWithProviders.tsx'
import { TransactionsPage } from './TransactionsPage.tsx'

const rows: Transaction[] = [
  { id: 't1', merchant: 'Whole Foods Market', category: 'Groceries', date: '2026-07-07', amount: -84.32, direction: 'debit' },
  { id: 't2', merchant: 'Acme Corp — Payroll', category: 'Income', date: '2026-07-05', amount: 4250, direction: 'credit' },
  { id: 't3', merchant: 'Netflix', category: 'Entertainment', date: '2026-07-06', amount: -15.99, direction: 'debit' },
]

function renderPage() {
  return renderWithProviders(
    <MemoryRouter>
      <TransactionsPage />
    </MemoryRouter>,
    { auth: { token: 'tok', role: 'maker' } },
  )
}

beforeEach(() => {
  vi.restoreAllMocks()
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('TransactionsPage', () => {
  it('renders fetched transactions', async () => {
    vi.spyOn(api, 'apiGet').mockResolvedValue({ transactions: rows })
    renderPage()
    expect(await screen.findByText('Whole Foods Market')).toBeInTheDocument()
    expect(screen.getByText('Netflix')).toBeInTheDocument()
  })

  it('filters to income only', async () => {
    vi.spyOn(api, 'apiGet').mockResolvedValue({ transactions: rows })
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Whole Foods Market')

    await user.click(screen.getByRole('button', { name: 'Income' }))
    expect(screen.getByText('Acme Corp — Payroll')).toBeInTheDocument()
    expect(screen.queryByText('Whole Foods Market')).not.toBeInTheDocument()
    expect(screen.queryByText('Netflix')).not.toBeInTheDocument()
  })

  it('filters by search query', async () => {
    vi.spyOn(api, 'apiGet').mockResolvedValue({ transactions: rows })
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Whole Foods Market')

    await user.type(screen.getByLabelText(/search transactions/i), 'netflix')
    expect(screen.getByText('Netflix')).toBeInTheDocument()
    expect(screen.queryByText('Whole Foods Market')).not.toBeInTheDocument()
  })

  it('shows an empty state when the search matches nothing', async () => {
    vi.spyOn(api, 'apiGet').mockResolvedValue({ transactions: rows })
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Whole Foods Market')

    await user.type(screen.getByLabelText(/search transactions/i), 'zzzz')
    expect(screen.getByText(/no transactions match your search/i)).toBeInTheDocument()
  })

  it('shows an error state with retry when the fetch fails', async () => {
    vi.spyOn(api, 'apiGet').mockRejectedValueOnce(
      new api.ApiError('UNEXPECTED', 'Unable to load transactions.', 500),
    )
    renderPage()

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText(/unable to load transactions/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })

  it('recovers when retry succeeds', async () => {
    const spy = vi
      .spyOn(api, 'apiGet')
      .mockRejectedValueOnce(new api.ApiError('UNEXPECTED', 'Unable to load transactions.', 500))
      .mockResolvedValueOnce({ transactions: rows })
    const user = userEvent.setup()
    renderPage()

    await screen.findByRole('alert')
    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => expect(screen.getByText('Whole Foods Market')).toBeInTheDocument())
    expect(spy).toHaveBeenCalledTimes(2)
  })
})
