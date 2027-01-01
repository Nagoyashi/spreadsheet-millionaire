import type { Cell, CurrencyCode } from './types'

export function detectCurrency(text: string): CurrencyCode | undefined {
  if (/€|EUR/.test(text)) return 'EUR'
  if (/£|GBP/.test(text)) return 'GBP'
  if (/CHF|SFr/.test(text)) return 'CHF'
  if (/\$|USD/.test(text)) return 'USD'
  return undefined
}

// Accepts the ways people write amounts: "1.234,56 €", "$1,234.56", "(200)",
// "-3'000". A lone separator followed by exactly three digits is read as
// grouping ("1.234" is 1234), because balances rarely have three decimals.
export function parseAmount(text: string): number | undefined {
  let t = text.replace(/\u2212/g, '-').replace(/[€$£\s'’]|EUR|USD|GBP|CHF/g, '')
  const negative = /^\(.*\)$/.test(t) || /^-|-$/.test(t)
  t = t.replace(/[()\-+]/g, '')
  if (!/^\d[\d.,]*$/.test(t)) return undefined

  const dot = t.lastIndexOf('.')
  const comma = t.lastIndexOf(',')
  if (dot >= 0 && comma >= 0) {
    t = dot > comma ? t.replace(/,/g, '') : t.replace(/\./g, '').replace(',', '.')
  } else if (comma >= 0) {
    t = /^\d{1,3}(,\d{3})+$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, '')
  }
  const n = Number(t)
  if (!Number.isFinite(n)) return undefined
  return negative ? -n : n
}

export function cellFromText(raw: string): Cell | null {
  const text = raw.trim()
  if (!text) return null
  if (text.endsWith('%')) {
    const percent = parseAmount(text.slice(0, -1))
    if (percent !== undefined) return { text, number: percent / 100, percent: true }
  }
  const number = parseAmount(text)
  return number === undefined ? { text } : { text, number, currency: detectCurrency(text) }
}

/** The text of a cell that is a label, or '' for amounts, dates and blanks. */
export function labelOf(cell: Cell | null | undefined): string {
  return cell && cell.number === undefined && !cell.date ? cell.text : ''
}
