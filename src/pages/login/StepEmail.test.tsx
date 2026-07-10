import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import * as api from '../../lib/api.ts'
import { renderWithProviders } from '../../test/renderWithProviders.tsx'
import { StepEmail } from './StepEmail.tsx'

function setup() {
  return renderWithProviders(
    <MemoryRouter>
      <StepEmail />
    </MemoryRouter>,
  )
}

describe('StepEmail', () => {
  it('keeps Continue disabled until a valid email is entered', async () => {
    const user = userEvent.setup()
    setup()
    const button = screen.getByRole('button', { name: /continue/i })
    expect(button).toBeDisabled()

    await user.type(screen.getByLabelText(/email/i), 'not-an-email')
    expect(button).toBeDisabled()

    await user.type(screen.getByLabelText(/email/i), '@dummybank.com')
    expect(button).toBeEnabled()
  })

  it('requests a secure word on submit', async () => {
    const spy = vi.spyOn(api, 'apiPost').mockResolvedValue({
      secureWord: 'SILVER CRANE',
      issuedAt: Date.now(),
      expiresIn: 60,
    })
    const user = userEvent.setup()
    setup()

    await user.type(screen.getByLabelText(/email/i), 'maker@dummybank.com')
    await user.click(screen.getByRole('button', { name: /continue/i }))

    expect(spy).toHaveBeenCalledWith('/api/getSecureWord', { email: 'maker@dummybank.com' })
  })
})
