import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DebtPayoffCalculator from './DebtPayoffCalculator'

const HINT = /add at least one debt with a balance/i

describe('DebtPayoffCalculator without a payable debt', () => {
  it('keeps the form after the last debt is removed, so one can be added again', async () => {
    const user = userEvent.setup()
    render(
      <DebtPayoffCalculator
        initialData={{
          extra_payment: 0,
          debts: [{ id: 1, name: 'Card', balance: 1000, rate: 10, minimum: 100 }],
        }}
      />
    )
    expect(screen.queryByText(HINT)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /remove debt/i }))
    expect(screen.getByText(HINT)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /add debt/i }))
    expect(screen.getByDisplayValue('New Debt')).toBeInTheDocument()
  })

  it('keeps the balance field mounted while it is cleared and retyped', async () => {
    const user = userEvent.setup()
    render(
      <DebtPayoffCalculator
        initialData={{
          extra_payment: 0,
          debts: [{ id: 1, name: 'Card', balance: 1000, rate: 10, minimum: 100 }],
        }}
      />
    )
    const balance = screen.getByDisplayValue('1000')
    await user.clear(balance)
    expect(screen.getByText(HINT)).toBeInTheDocument()
    await user.type(balance, '500')
    expect(balance).toHaveValue('500')
    expect(screen.getByText('Avalanche Method')).toBeInTheDocument()
  })
})
