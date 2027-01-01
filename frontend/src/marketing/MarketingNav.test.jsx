import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import MarketingNav from './MarketingNav'

const renderNav = (auth, initialEntries = ['/']) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <MarketingNav auth={auth} />
    </MemoryRouter>
  )

describe('MarketingNav', () => {
  it('links only to sections that work today + the wordmark link home', () => {
    renderNav({ isAuthenticated: false })
    for (const label of ['Your spreadsheet', 'Calculators']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
    }
    for (const label of ['Guide', 'Comparison', 'ETFs and Stocks']) {
      expect(screen.queryByRole('link', { name: label })).toBeNull()
    }
    expect(screen.getByLabelText('SpreadsheetMillionaire home')).toHaveAttribute('href', '/')
  })

  it('Calculators links to the app', () => {
    renderNav({ isAuthenticated: false })
    expect(screen.getByRole('link', { name: 'Calculators' })).toHaveAttribute('href', '/app')
  })

  it('Login App is a non-clickable button revealing Login + Register links', () => {
    renderNav({ isAuthenticated: false })
    const trigger = screen.getByText('Login App')
    expect(trigger.tagName).toBe('BUTTON') // not an <a> — never navigates
    expect(trigger.closest('a')).toBeNull()
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register')
  })

  it('an authenticated visitor sees Open app instead of Login App', () => {
    renderNav({ isAuthenticated: true })
    expect(screen.getByRole('link', { name: 'Open app' })).toHaveAttribute('href', '/app')
    expect(screen.queryByText('Login App')).toBeNull()
  })

  it('marks the current page section link as active', () => {
    renderNav({ isAuthenticated: false }, ['/app'])
    const calculators = screen.getByRole('link', { name: 'Calculators' })
    expect(calculators).toHaveClass('text-gray-900', 'font-semibold')
    expect(calculators).toHaveAttribute('aria-current', 'page')
    const spreadsheet = screen.getByRole('link', { name: 'Your spreadsheet' })
    expect(spreadsheet).toHaveClass('text-gray-600')
    expect(spreadsheet).not.toHaveAttribute('aria-current')
  })
})
