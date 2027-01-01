import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Hero from './Hero'

const renderHero = () =>
  render(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>
  )

describe('Hero', () => {
  it('renders the final headline, badge, and subline copy', () => {
    renderHero()
    expect(
      screen.getByRole('heading', { name: /Keep your spreadsheet\.\s*See where you stand\./ })
    ).toBeInTheDocument()
    expect(screen.getByText('Free while in beta')).toBeInTheDocument()
    expect(screen.getByText(/twelve free calculators/)).toBeInTheDocument()
  })

  it('CTAs open the spreadsheet page and the calculators', () => {
    renderHero()
    expect(screen.getByRole('link', { name: /Open your spreadsheet/ })).toHaveAttribute(
      'href',
      '/app/net-worth/spreadsheet'
    )
    expect(screen.getByRole('link', { name: 'Try the calculators' })).toHaveAttribute(
      'href',
      '/app'
    )
  })

  it('renders the trust row and the interactive app preview', () => {
    renderHero()
    for (const item of ['No account needed', 'Your file stays on your device', 'Code on GitHub']) {
      expect(screen.getByText(item)).toBeInTheDocument()
    }
    // The preview's sidebar tabs are the interactive bit.
    expect(screen.getByRole('button', { name: 'Net worth' })).toBeInTheDocument()
  })
})
