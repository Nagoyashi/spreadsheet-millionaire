import { labelOf } from './cells'
import type { DateContext } from './dates'
import { datesAlong, steadyDates } from './dates'
import type { Cell, Layout, Row } from './types'
import { isCurrentValueHeading, isOtherValueHeading } from './vocabulary'

// Three ways people lay out net worth, each tried on every sheet. The one that
// explains the most amounts wins.

/** One account before cleaning up, with its amounts keyed by date. */
export interface RawLine {
  name: string
  /** Other words near the name, such as a "Type" column. */
  hint: string
  /** The heading above it, such as "Debts". */
  section: string
  cells: Map<string, Cell>
  /** Row or column number on the sheet. -1 when it has no single place. */
  position: number
}

export interface LayoutMatch {
  layout: Layout
  /** How many amounts this layout explains. */
  score: number
  lines: RawLine[]
  dates: string[]
  dateCells: string[]
}

export const cellKey = (row: number, column: number) => `${row}:${column}`

const HEADER_SEARCH_ROWS = 40
const DATE_SEARCH_COLUMNS = 12
const countCells = (lines: RawLine[]) => lines.reduce((n, line) => n + line.cells.size, 0)
const better = (a: LayoutMatch | null, b: LayoutMatch) => (b.score > (a?.score ?? 0) ? b : a)

/** One row per account, one column per date. */
export function matchDatesAcross(rows: Row[], context: DateContext): LayoutMatch | null {
  let best: LayoutMatch | null = null
  rows.slice(0, HEADER_SEARCH_ROWS).forEach((header, headerRow) => {
    const dates = steadyDates(datesAlong(header, context))
    const firstColumn = dates[0]?.index
    if (firstColumn === undefined) return
    const lines: RawLine[] = []
    let section = ''
    for (const [r, row] of rows.entries()) {
      if (r <= headerRow) continue
      const names = row.slice(0, firstColumn).map(labelOf).filter(Boolean)
      const name = names.at(-1)
      if (!name) continue
      const cells = new Map<string, Cell>()
      for (const { index, date } of dates) {
        const cell = row[index]
        if (cell?.number !== undefined) cells.set(date, cell)
      }
      if (!cells.size) {
        if (names.length === 1) section = name
        continue
      }
      lines.push({ name, hint: names.slice(0, -1).join(' '), section, cells, position: r })
    }
    best = better(best, {
      layout: 'dates-across',
      score: countCells(lines),
      lines,
      dates: dates.map((d) => d.date),
      dateCells: dates.map((d) => cellKey(headerRow, d.index)),
    })
  })
  return best
}

/** One row per date with a column per account, or date / account / amount records. */
export function matchDatesDown(rows: Row[], context: DateContext): LayoutMatch | null {
  const width = Math.max(0, ...rows.map((r) => r.length))
  let best: LayoutMatch | null = null

  for (let dateColumn = 0; dateColumn < Math.min(width, DATE_SEARCH_COLUMNS); dateColumn++) {
    const hits = datesAlong(
      rows.map((r) => r[dateColumn] ?? null),
      context
    )
    const firstRow = hits[0]?.index
    if (firstRow === undefined || hits.length < 2) continue
    const dates = [...new Set(hits.map((h) => h.date))]

    const amountColumns: number[] = []
    const textColumns: number[] = []
    for (let c = 0; c < width; c++) {
      if (c === dateColumn) continue
      const filled = hits.map((h) => rows[h.index]?.[c]).filter((x): x is Cell => Boolean(x))
      const amounts = filled.filter((x) => x.number !== undefined).length
      if (amounts > filled.length / 2) amountColumns.push(c)
      else if (filled.length > hits.length / 2) textColumns.push(c)
    }
    const [firstAmountColumn] = amountColumns
    const [nameColumn, ...hintColumns] = textColumns
    if (firstAmountColumn === undefined) continue

    const headingOf = (c: number) => {
      for (let r = firstRow - 1; r >= 0; r--) {
        const name = labelOf(rows[r]?.[c])
        if (name) return { name, above: labelOf(rows[r - 1]?.[c]) }
      }
      return { name: '', above: '' }
    }

    let layout: Layout
    let lines: RawLine[]
    if (dates.length === hits.length) {
      layout = 'dates-down'
      lines = amountColumns.flatMap((c) => {
        const { name, above } = headingOf(c)
        if (!name) return []
        const cells = new Map<string, Cell>()
        for (const { index, date } of hits) {
          const cell = rows[index]?.[c]
          if (cell?.number !== undefined) cells.set(date, cell)
        }
        return [{ name, hint: '', section: above, cells, position: c }]
      })
    } else if (nameColumn !== undefined) {
      layout = 'records'
      const amountColumn =
        amountColumns.find((c) => isCurrentValueHeading(headingOf(c).name)) ?? firstAmountColumn
      const byName = new Map<string, RawLine>()
      for (const { index, date } of hits) {
        const name = labelOf(rows[index]?.[nameColumn])
        const cell = rows[index]?.[amountColumn]
        if (!name || cell?.number === undefined) continue
        let line = byName.get(name)
        if (!line) {
          const hint = hintColumns.map((c) => labelOf(rows[index]?.[c])).join(' ')
          line = { name, hint, section: '', cells: new Map(), position: -1 }
          byName.set(name, line)
        }
        line.cells.set(date, cell)
      }
      lines = [...byName.values()]
    } else continue

    best = better(best, {
      layout,
      score: countCells(lines),
      lines,
      dates,
      dateCells: hits.map((h) => cellKey(h.index, dateColumn)),
    })
  }
  return best
}

/** No dates: account names with today's amount next to them. */
export function matchList(rows: Row[], today: string): LayoutMatch | null {
  const width = Math.max(0, ...rows.map((r) => r.length))
  let column = -1
  let bestRank = 0
  for (let c = 1; c < width; c++) {
    const filled = rows.flatMap((row, r) => {
      const cell = row[c]
      const named = row.slice(0, c).some((x) => labelOf(x))
      return cell?.number !== undefined && !cell.percent && named ? [r] : []
    })
    if (filled.length < 2) continue
    const heading = rows
      .slice(0, filled[0])
      .map((r) => labelOf(r[c]))
      .filter(Boolean)
      .pop()
    let rank = filled.length
    if (heading && isOtherValueHeading(heading)) rank = 0.5
    else if (heading && isCurrentValueHeading(heading)) rank += rows.length
    if (rank > bestRank) {
      bestRank = rank
      column = c
    }
  }
  if (column < 0) return null

  const lines: RawLine[] = []
  let section = ''
  rows.forEach((row, r) => {
    const names = row.slice(0, column).map(labelOf).filter(Boolean)
    const [name, ...hints] = names
    if (!name) return
    const cell = row[column]
    if (cell?.number === undefined) {
      if (!hints.length && !row.slice(column).some(Boolean)) section = name
      return
    }
    const cells = new Map([[today, cell]])
    lines.push({ name, hint: hints.join(' '), section, cells, position: r })
  })
  // Halved, so a layout with real dates wins over a list when both fit.
  return { layout: 'list', score: lines.length / 2, lines, dates: [today], dateCells: [] }
}
