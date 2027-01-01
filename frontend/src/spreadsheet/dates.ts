import type { Cell, Row } from './types'

// Turns date-like headers into YYYY-MM-DD. A month without a day becomes its
// last day, because a monthly balance is normally written down at month end.

// English, German and Austrian names. Any start of three letters or more counts,
// so "Sept" works while an account called "Mara" is not March.
const MONTHS = [
  ['january', 'januar', 'jänner'],
  ['february', 'februar', 'feber'],
  ['march', 'märz', 'maerz', 'mrz'],
  ['april'],
  ['may', 'mai'],
  ['june', 'juni'],
  ['july', 'juli'],
  ['august'],
  ['september'],
  ['october', 'oktober'],
  ['november'],
  ['december', 'dezember'],
]

function monthNumber(text: string): number {
  const name = text.toLowerCase().replace(/\.$/, '')
  if (name.length < 3) return 0
  return MONTHS.findIndex((names) => names.some((full) => full.startsWith(name))) + 1
}

export interface DateContext {
  /** Year to assume for headers such as "March", taken from the sheet. */
  year?: number
  /** Whether 03/04/2026 means March 4th. */
  monthFirst: boolean
}

export interface DateHit {
  index: number
  date: string
}

export const toIso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate()
const fullYear = (text = '') => (text.length < 3 ? 2000 + Number(text) : Number(text))

function build(y: number, m: number, d?: number): string | undefined {
  if (!(y > 1979 && y < 2101 && m >= 1 && m <= 12)) return undefined
  const day = d ?? lastDay(y, m)
  return day >= 1 && day <= lastDay(y, m) ? toIso(y, m, day) : undefined
}

export function dateFromCell(cell: Cell | null, context: DateContext): string | undefined {
  if (!cell) return undefined
  if (cell.date) return cell.date
  const text = cell.text

  // 2026-03 or 2026-03-31
  const iso = text.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?(?:$|[T ])/)
  if (iso) {
    return build(Number(iso[1]), Number(iso[2]), iso[3] ? Number(iso[3]) : undefined)
  }
  // 31.03.2026, 31/03/26, 03/31/2026
  const full = text.match(/^(\d{1,2})([./-])(\d{1,2})\2(\d{4}|\d{2})$/)
  if (full) {
    const [, first, separator, second, year] = full
    const swap = context.monthFirst && separator === '/'
    const [day, month] = swap ? [second, first] : [first, second]
    return build(fullYear(year), Number(month), Number(day))
  }
  // 03/2026, 03.2026, 03/26. "3.26" stays a number.
  const short = text.match(/^(\d{1,2})[./-](\d{4})$/) ?? text.match(/^(\d{1,2})[/-](\d{2})$/)
  if (short) return build(fullYear(short[2]), Number(short[1]))
  // Q2 2026
  const quarter = text.match(/^q([1-4])\D*(\d{4}|\d{2})$/i)
  if (quarter) return build(fullYear(quarter[2]), Number(quarter[1]) * 3)
  // March, Mar 2026, März 26, 31. März 2026
  const named = text.match(/^(?:(\d{1,2})\.?\s+)?([a-zäé]+\.?)[\s\-']*(\d{4}|\d{2})?$/i)
  if (named) {
    const month = monthNumber(named[2] ?? '')
    const year = named[3] ? fullYear(named[3]) : context.year
    if (month && year) return build(year, month, named[1] ? Number(named[1]) : undefined)
  }
  return undefined
}

function yearFromCell(cell: Cell | null): number | undefined {
  return cell && /^(19|20)\d\d$/.test(cell.text) ? Number(cell.text) : undefined
}

/** Every date found along a row or column. Plain years count only in sequence. */
export function datesAlong(cells: Row, context: DateContext): DateHit[] {
  const hits = cells.flatMap((cell, index) => {
    const date = dateFromCell(cell, context)
    return date ? [{ index, date }] : []
  })
  if (hits.length > 1) return hits

  const years = cells.flatMap((cell, index) => {
    const year = yearFromCell(cell)
    return year ? [{ index, year }] : []
  })
  const inSequence = years.every((y, i) => {
    const previous = years[i - 1]
    return !previous || Math.abs(y.year - previous.year) === 1
  })
  return years.length > 1 && inSequence
    ? years.map(({ index, year }) => ({ index, date: `${year}-12-31` }))
    : []
}

/** Keeps dates that move steadily in one direction, as a header row does. */
export function steadyDates(hits: DateHit[]): DateHit[] {
  const [first, second] = hits
  if (!first || !second) return []
  const ascending = second.date > first.date
  const kept = [first]
  let previous = first.date
  for (const hit of hits.slice(1)) {
    if (hit.date === previous || hit.date > previous !== ascending) continue
    kept.push(hit)
    previous = hit.date
  }
  return kept.length > 1 ? kept : []
}

/** Day-first unless the sheet itself proves otherwise. */
export function usesMonthFirst(rows: Row[]): boolean {
  let dayFirst = 0
  let monthFirst = 0
  for (const cell of rows.flat()) {
    const m = cell?.text.match(/^(\d{1,2})\/(\d{1,2})\/\d{2,4}$/)
    if (!m) continue
    if (Number(m[1]) > 12) dayFirst++
    if (Number(m[2]) > 12) monthFirst++
  }
  return monthFirst > dayFirst
}
