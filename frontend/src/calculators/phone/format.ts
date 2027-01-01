import { fmt } from '../../utils/format'

/** Full digits up to a billion, so a small change stays visible. */
export const money = (n: number, currency = '$') =>
  fmt(n, { currency, compact: Math.abs(n) >= 1e9 })

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`

export const years = (n: number) => count(n, 'year')

export function duration(months: number): string {
  const rest = months % 12
  const whole = Math.floor(months / 12)
  if (whole === 0) return count(rest, 'month')
  return rest === 0 ? years(whole) : `${years(whole)} ${count(rest, 'month')}`
}
