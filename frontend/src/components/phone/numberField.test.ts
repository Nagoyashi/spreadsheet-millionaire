import { describe, expect, it } from 'vitest'
import { formatField, type NumberFieldSpec, type PadKey, pressKey, settle } from './numberField'

const rate: NumberFieldSpec = { label: 'Rate', suffix: '%', min: 0, max: 50 }
const years: NumberFieldSpec = { label: 'Time', suffix: ' years', min: 1, max: 100, whole: true }

const type = (field: NumberFieldSpec, start: string, keys: string) =>
  [...keys].reduce((value, key, i) => pressKey(field, value, key as PadKey, i === 0), start)

describe('number pad', () => {
  it('replaces the old value with the first digit', () => {
    expect(type(rate, '7', '12')).toBe('12')
  })

  it('allows one decimal point and two decimals', () => {
    expect(type(rate, '7', '4.2.57')).toBe('4.25')
    expect(type(rate, '7', '.5')).toBe('0.5')
    expect(type(years, '20', '3.5')).toBe('35')
  })

  it('stays within the limits', () => {
    expect(type(rate, '7', '99')).toBe('50')
    expect(settle(years, '')).toBe('1')
  })

  it('deletes from the existing value', () => {
    expect(pressKey(years, '20', 'delete', true)).toBe('2')
  })

  it('shows what is being typed', () => {
    expect(formatField(rate, '4.')).toBe('4.%')
    expect(formatField({ ...rate, prefix: '$', suffix: '' }, 12345)).toBe('$12,345')
  })
})
