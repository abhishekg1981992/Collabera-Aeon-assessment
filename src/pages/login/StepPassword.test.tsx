import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from '../../lib/api.ts'
import { renderWithProviders } from '../../test/renderWithProviders.tsx'
import { StepPassword } from './StepPassword.tsx'

function renderExpiring() {
  const issuedAt = Date.now()
  return renderWithProviders(<StepPassword />, {
    auth: {
      step: 'password',
      email: 'maker@dummybank.com',
      secureWord: { word: 'SILVER CRANE', issuedAt, expiresIn: 60 },
    },
  })
}

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('StepPassword expiry recovery', () => {
  it('disables the password field and swaps the CTA once the word expires', () => {
    renderExpiring()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(61_000)
    })

    expect(screen.getByText(/secure word has expired/i)).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeDisabled()
    expect(screen.getByRole('button', { name: /request a new secure word/i })).toBeInTheDocument()
  })

  it('clears the expired error after a new word is issued (regression)', async () => {
    renderExpiring()
    act(() => {
      vi.advanceTimersByTime(61_000)
    })
    expect(screen.getByText(/secure word has expired/i)).toBeInTheDocument()

    vi.spyOn(api, 'apiPost').mockResolvedValue({
      secureWord: 'GOLDEN OTTER',
      issuedAt: Date.now(),
      expiresIn: 60,
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /request a new secure word/i }))
    })

    expect(screen.queryByText(/secure word has expired/i)).not.toBeInTheDocument()
    expect(screen.getByText('GOLDEN OTTER')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeEnabled()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })
})
