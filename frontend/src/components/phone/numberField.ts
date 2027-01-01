import type { FieldValue } from '../../calculators/core/types'

// How one number is labelled, limited and shown in the phone layouts.

export interface NumberFieldSpec {
  label: string
  prefix?: string
  suffix?: string
  min: number
  max: number
  /** Whole numbers only, so the pad has no decimal point. */
  whole?: boolean
  slider?: { max: number; step: number }
}

export const MONEY_MAX = 1_000_000_000 // $1B, beyond any real personal-finance figure

const MAX_DECIMALS = 2

/** Keeps what is being typed as it is ("12."), only grouping the thousands. */
export function formatField({ prefix = '', suffix = '' }: NumberFieldSpec, value: FieldValue) {
  const [whole = '', decimals] = String(value).split('.')
  const grouped = Number(whole || 0).toLocaleString('en-US')
  return `${prefix}${grouped}${decimals === undefined ? '' : `.${decimals}`}${suffix}`
}

export type PadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'delete'

/**
 * The value after one key press. `fresh` means nothing was typed since the pad
 * opened, so the first digit replaces the old value.
 */
export function pressKey(
  field: NumberFieldSpec,
  value: string,
  key: PadKey,
  fresh: boolean
): string {
  if (key === 'delete') return value.slice(0, -1)
  const before = fresh ? '' : value
  if (key === '.') {
    if (field.whole || before.includes('.')) return value
    return `${before || '0'}.`
  }
  const next = `${before}${key}`.replace(/^0+(?=\d)/, '')
  if ((next.split('.')[1] ?? '').length > MAX_DECIMALS) return value
  return Number(next) > field.max ? String(field.max) : next
}

/** Applied when the pad closes: an empty or too small value becomes the minimum. */
export const settle = (field: NumberFieldSpec, value: FieldValue) =>
  String(Math.max(field.min, Number(value) || 0))
