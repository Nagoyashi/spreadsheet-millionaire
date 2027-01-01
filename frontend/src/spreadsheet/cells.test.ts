import { cellFromText, parseAmount } from './cells'

describe('parseAmount', () => {
  it.each([
    ['1.234,56 €', 1234.56],
    ['$1,234.56', 1234.56],
    ['1,234', 1234],
    ['1.234', 1234],
    ['12,5', 12.5],
    ['-3’000', -3000],
    ['(200)', -200],
    ['−45', -45],
    ['CHF 1 200', 1200],
  ])('reads %s', (text, expected) => expect(parseAmount(text)).toBe(expected))

  it.each(['Savings', '', '12 months', 'DE89 3704', '31.12.2026x'])('rejects %s', (text) =>
    expect(parseAmount(text)).toBeUndefined()
  )
})

it('marks percentages and currencies', () => {
  expect(cellFromText('7,5 %')).toMatchObject({ number: 0.075, percent: true })
  expect(cellFromText('£20')).toMatchObject({ number: 20, currency: 'GBP' })
  expect(cellFromText('   ')).toBeNull()
})
