import type { DateContext } from './dates'
import { usesMonthFirst } from './dates'
import type { LayoutMatch, RawLine } from './layouts'
import { matchDatesAcross, matchDatesDown, matchList } from './layouts'
import type { Account, CurrencyCode, Interpretation, Sheet, SkippedLine } from './types'
import {
  guessCategory,
  isIncomeOrSpending,
  isNetWorthName,
  isNotABalance,
  isTotalName,
} from './vocabulary'

interface SheetMatch extends LayoutMatch {
  sheet: Sheet
}

export interface InterpretOptions {
  /** The person's calendar date, YYYY-MM-DD. */
  today: string
  /** Read this sheet instead of the best match. */
  sheetName?: string
}

/** Works out accounts, dates and balances from the sheets of one file. */
export function interpret(sheets: Sheet[], options: InterpretOptions): Interpretation {
  const matches = sheets.flatMap((sheet) => matchSheet(sheet, options.today) ?? [])
  const best = options.sheetName
    ? matches.find((m) => m.sheet.name === options.sheetName)
    : matches.reduce<SheetMatch | undefined>((a, b) => (a && a.score >= b.score ? a : b), undefined)
  if (!best) return { ok: false, problem: 'no-balances' }

  const { lines, dates: allDates, joinedSheets } = joinYears(best, matches)
  const skippedRaw: { line: RawLine; isTotal: boolean }[] = []
  const kept: RawLine[] = []
  for (const line of lines) {
    const cells = [...line.cells.values()]
    if (cells.every((c) => c.percent) || isNotABalance(line.name)) {
      skippedRaw.push({ line, isTotal: false })
    } else if (cells.some((c) => c.isSum) || isTotalName(line.name)) {
      skippedRaw.push({ line, isTotal: true })
    } else kept.push(line)
  }

  const budgetLines = kept.filter((l) => isIncomeOrSpending(l.name)).length
  if (budgetLines >= Math.max(2, kept.length * 0.3)) {
    return { ok: false, problem: 'income-and-spending' }
  }

  // Templates often have columns prepared for later months, empty or zero.
  const endOfMonth = `${options.today.slice(0, 7)}-31`
  const dates = allDates
    .filter((d) => d <= endOfMonth && kept.some((l) => l.cells.get(d)?.number))
    .sort()
  if (!dates.length) return { ok: false, problem: 'no-balances' }

  const accountLines = new Map<number, number>()
  const accounts = kept
    .map((line, id) => {
      if (line.position >= 0) accountLines.set(line.position, id)
      return toAccount(line, id, dates)
    })
    .filter((a) => a.values.some(Boolean))

  const latest = dates[dates.length - 1]
  const skipped: SkippedLine[] = skippedRaw.map(({ line, isTotal }) => ({
    name: line.name,
    isTotal,
    isNetWorth: isNetWorthName(line.name),
    latest: latest === undefined ? undefined : line.cells.get(latest)?.number,
  }))

  return {
    ok: true,
    reading: { layout: best.layout, dates, accounts, skipped, currency: mainCurrency(lines) },
    source: {
      sheet: best.sheet,
      joinedSheets,
      readableSheets: matches.map((m) => m.sheet.name),
      dateCells: new Set(best.dateCells),
      accountLines,
      skippedLines: new Set(skippedRaw.map(({ line }) => line.position).filter((p) => p >= 0)),
      accountsIn: best.layout === 'dates-down' ? 'columns' : 'rows',
    },
  }
}

function matchSheet(sheet: Sheet, today: string): SheetMatch | null {
  const { rows } = sheet
  const context: DateContext = { year: yearOf(sheet), monthFirst: usesMonthFirst(rows) }
  const candidates = [
    matchDatesAcross(rows, context),
    matchDatesDown(rows, context),
    matchList(rows, today),
  ].filter((m): m is LayoutMatch => m !== null && m.score > 0)
  if (!candidates.length) return null
  return { ...candidates.reduce((a, b) => (b.score > a.score ? b : a)), sheet }
}

/** "2025" in the sheet's name, or near its top, for headers that are only months. */
function yearOf(sheet: Sheet): number | undefined {
  const texts = [sheet.name, ...sheet.rows.slice(0, 4).flatMap((r) => r.map((c) => c?.text ?? ''))]
  for (const text of texts) {
    const year = text.match(/\b20\d\d\b/)
    if (year) return Number(year[0])
  }
  return undefined
}

// Many people start a new sheet each year. Sheets with the same layout, mostly
// the same accounts and no shared dates are one history.
function joinYears(best: SheetMatch, matches: SheetMatch[]) {
  const lines = best.lines.map((l) => ({ ...l, cells: new Map(l.cells) }))
  const byName = new Map(lines.map((l) => [l.name, l]))
  const firstNames = new Set(byName.keys())
  const dates = new Set(best.dates)
  const joinedSheets = [best.sheet.name]

  for (const other of matches) {
    if (other === best || other.layout !== best.layout || other.layout === 'list') continue
    if (other.dates.some((d) => dates.has(d))) continue
    const shared = other.lines.filter((l) => firstNames.has(l.name)).length
    if (shared === 0 || shared < Math.min(firstNames.size, other.lines.length) / 2) continue

    for (const line of other.lines) {
      const mine = byName.get(line.name)
      if (mine) line.cells.forEach((cell, date) => mine.cells.set(date, cell))
      else {
        const added = { ...line, cells: new Map(line.cells), position: -1 }
        byName.set(line.name, added)
        lines.push(added)
      }
    }
    other.dates.forEach((d) => dates.add(d))
    joinedSheets.push(other.sheet.name)
  }
  return { lines, dates: [...dates], joinedSheets }
}

function toAccount(line: RawLine, id: number, dates: string[]): Account {
  const amounts = dates.map((d) => line.cells.get(d)?.number)
  const known = amounts.filter((n): n is number => n !== undefined)
  const alwaysOwed = known.every((n) => n <= 0) && known.some((n) => n < 0)
  const category =
    guessCategory(line.name, line.hint, line.section) ?? (alwaysOwed ? 'debt' : undefined)

  let previous = 0
  const values = amounts.map((n) => {
    previous = n ?? previous
    return previous
  })
  return {
    id,
    name: line.name,
    category: category ?? 'other',
    recognised: category !== undefined,
    included: true,
    values,
    stale: amounts[amounts.length - 1] === undefined && previous !== 0,
  }
}

function mainCurrency(lines: RawLine[]): CurrencyCode {
  const counts = new Map<CurrencyCode, number>()
  for (const line of lines) {
    for (const { currency } of line.cells.values()) {
      if (currency) counts.set(currency, (counts.get(currency) ?? 0) + 1)
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'EUR'
}
