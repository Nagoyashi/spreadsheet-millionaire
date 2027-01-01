import { applyCorrections, correctAccount, NO_CORRECTIONS } from './corrections'
import { parseDelimited } from './delimited'
import { EXAMPLE_SHEET } from './example'
import { computeFigures } from './figures'
import { interpret } from './interpret'
import { openSpreadsheet } from './openFile'
import type { Sheet } from './types'

const today = '2026-12-31'
// Inlined by Vite as data: URLs, so the tests need no Node file access.
const fixtures = import.meta.glob<string>('./fixtures/*.xlsx', {
  query: '?url&inline',
  import: 'default',
  eager: true,
})
const fixture = (name: string) => {
  const base64 = fixtures[`./fixtures/${name}`]?.split(',')[1]
  if (!base64) throw new Error(`no fixture ${name}`)
  const bytes = Uint8Array.from(atob(base64), (ch) => ch.charCodeAt(0))
  return openSpreadsheet(new File([bytes], name))
}
const open = (text: string, name = 'sheet') => [parseDelimited(text, name)]

function read(sheets: Sheet[], sheetName?: string) {
  const result = interpret(sheets, { today, sheetName })
  if (!result.ok) throw new Error(`not read: ${result.problem}`)
  return { ...result, figures: computeFigures(result.reading) }
}
const categories = (r: ReturnType<typeof read>) =>
  Object.fromEntries(r.reading.accounts.map((a) => [a.name, a.category]))

describe('Excel files', () => {
  it('joins one sheet per year into one history and checks it against the total', async () => {
    const r = read(await fixture('years.xlsx'))
    expect(r.source.joinedSheets).toEqual(['2025', '2026'])
    expect(r.reading.dates).toHaveLength(24)
    expect(r.reading.currency).toBe('EUR')
    expect(categories(r)).toEqual({
      Girokonto: 'cash',
      Sparbuch: 'cash',
      'ETF Depot': 'investments',
      Kredit: 'debt',
    })
    expect(r.figures.netWorth).toBe(35200)
    expect(r.figures.debts).toBe(2700)
    expect(r.figures.confirmedBy?.name).toBe('Gesamtvermögen')
  })

  it('reads real date cells, debts written as positive, and ignores prepared months', async () => {
    const r = read(await fixture('dates.xlsx'))
    expect(r.reading.layout).toBe('dates-down')
    expect(r.reading.dates).toHaveLength(12)
    expect(r.reading.currency).toBe('USD')
    expect(r.figures).toMatchObject({ netWorth: 3732, assets: 6132, debts: 2400 })
  })

  it('reads date, account, amount records', async () => {
    const r = read(await fixture('records.xlsx'))
    expect(r.reading.layout).toBe('records')
    expect(categories(r)).toEqual({ N26: 'cash', IBKR: 'investments', Visa: 'debt' })
    expect(r.figures.netWorth).toBe(27600)
  })

  it.each([
    ['damaged', [0x50, 0x4b, 3, 4, 1, 2, 3], /damaged/],
    ['password-protected', [0xd0, 0xcf, 0x11, 0xe0], /password/],
    ['binary', [1, 0, 2, 0], /does not look like a spreadsheet/],
  ])('explains a %s file', async (_kind, bytes, message) => {
    await expect(openSpreadsheet(new File([new Uint8Array(bytes)], 'x.xlsx'))).rejects.toThrow(
      message
    )
  })
})

describe('text', () => {
  it('reads a simple German list with section words, in Windows encoding', async () => {
    const text = 'Konto;Stand\nCafé-Sparen;1.000,50 EUR\nHypothek;200.000 EUR\nHaus;310.000 EUR\n'
    // EUR, not €: Node 20 (CI) decodes windows-1252 as Latin-1, where byte 0x80 isn't €.
    // Browsers follow the standard and get it right.
    const latin1 = Uint8Array.from(text, (ch) => ch.charCodeAt(0))
    const r = read(await openSpreadsheet(new File([latin1], 'liste.csv')))
    expect(r.reading.layout).toBe('list')
    expect(r.reading.dates).toEqual([today])
    expect(r.reading.accounts[0]?.name).toBe('Café-Sparen')
    expect(r.figures.netWorth).toBe(111000.5)
  })

  it('prefers the current value over the purchase price', () => {
    const r = read(open('Account,Cost basis,Current value\nBroker,9000,12500\nFlat,250000,310000'))
    expect(r.figures.netWorth).toBe(322500)
  })

  it('uses the section heading when the name says nothing', () => {
    const r = read(open('\tJan 2026\tFeb 2026\nDebts\nAunt Erna\t500\t400\nCash\nJar\t50\t60'))
    expect(categories(r)).toEqual({ 'Aunt Erna': 'debt', Jar: 'cash' })
    expect(r.figures.netWorth).toBe(-340)
  })

  it('carries a value over gaps and says when the latest is missing', () => {
    const r = read(open('\tJan 2026\tFeb 2026\tMar 2026\nBank\t100\t\t300\nDepot\t10\t20\t'))
    expect(r.reading.accounts.map((a) => [a.values, a.stale])).toEqual([
      [[100, 100, 300], false],
      [[10, 20, 20], true],
    ])
  })

  it('points out when the sheet disagrees', () => {
    const r = read(open('\tJan 2026\tFeb 2026\nBank\t100\t200\nNet worth\t100\t999'))
    expect(r.figures.confirmedBy).toBeUndefined()
    expect(r.figures.contradictedBy?.latest).toBe(999)
  })

  it('reads the built-in example without a doubt', () => {
    const r = read(open(EXAMPLE_SHEET))
    expect(r.reading.accounts.every((a) => a.recognised)).toBe(true)
    expect(r.figures.confirmedBy?.name).toBe('Net worth')
    expect(r.figures.history).toHaveLength(8)
    expect(computeFigures(r.reading).history[0]?.netWorth).toBe(147900)
  })

  it('does not mistake a household budget for net worth', () => {
    const budget = 'Kategorie;Jan 2026;Feb 2026\nGehalt;3000;3000\nMiete;-900;-900\nDivers;-20;-30'
    expect(interpret(open(budget), { today })).toEqual({
      ok: false,
      problem: 'income-and-spending',
    })
  })

  it('says so when there is nothing to read', () => {
    expect(interpret(open('hello\nworld'), { today })).toEqual({
      ok: false,
      problem: 'no-balances',
    })
  })
})

it('keeps corrections for the next version of the file', () => {
  let corrections = correctAccount(NO_CORRECTIONS, 'Jar', { category: 'investments' })
  corrections = correctAccount(corrections, 'Bank', { included: false })
  const next = read(open('\tJan 2026\tFeb 2026\nBank\t100\t200\nJar\t5\t7')).reading
  const corrected = applyCorrections(next, corrections)
  expect(corrected.accounts.map((a) => [a.category, a.included])).toEqual([
    ['cash', false],
    ['investments', true],
  ])
  expect(computeFigures(corrected).netWorth).toBe(7)
})
