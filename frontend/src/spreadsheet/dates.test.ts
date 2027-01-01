import { cellFromText } from './cells'
import { dateFromCell, datesAlong, steadyDates } from './dates'

const read = (text: string, year?: number, monthFirst = false) =>
  dateFromCell(cellFromText(text), { year, monthFirst })

it.each([
  ['Jan 2026', '2026-01-31'],
  ['Februar 2024', '2024-02-29'],
  ["Mar '26", '2026-03-31'],
  ['31.12.2025', '2025-12-31'],
  ['5/3/2026', '2026-03-05'],
  ['2026-04', '2026-04-30'],
  ['03/2026', '2026-03-31'],
  ['Q2 2026', '2026-06-30'],
])('reads %s', (text, expected) => expect(read(text)).toBe(expected))

it('needs a year from somewhere for a bare month', () => {
  expect(read('Jänner')).toBeUndefined()
  expect(read('Jänner', 2025)).toBe('2025-01-31')
})

it('can read the month first', () => expect(read('5/3/2026', undefined, true)).toBe('2026-05-03'))

it.each(['Savings', '2450', '31.02.2026', 'Mara', '3.26'])('does not read %s as a date', (text) =>
  expect(read(text, 2026)).toBeUndefined()
)

it('reads years only when they follow each other', () => {
  const along = (...texts: string[]) =>
    steadyDates(datesAlong(texts.map(cellFromText), { monthFirst: false })).map((d) => d.date)
  expect(along('Account', '2024', '2025')).toEqual(['2024-12-31', '2025-12-31'])
  expect(along('Rent', '2024', '2050')).toEqual([])
})
