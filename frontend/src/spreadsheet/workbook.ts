import { cellFromText, detectCurrency } from './cells'
import { toIso } from './dates'
import type { Cell, CurrencyCode, Row, Sheet } from './types'
import { SpreadsheetError } from './types'
import { openZip } from './zip'

// Reads the visible sheets of an .xlsx workbook: saved values, number formats
// (to tell dates, percentages and currencies apart) and whether a cell is a SUM.

const MAX_ROWS = 5000
const MAX_COLUMNS = 400
const DAY = 86_400_000
const SUM_OF_RANGE = /^\+?(SUM|SUBTOTAL)\((\d+,)?\$?[A-Z]+\$?\d+:\$?[A-Z]+\$?\d+\)$/i

interface Format {
  date: boolean
  percent: boolean
  currency?: CurrencyCode
}

const parseXml = (text: string) => new DOMParser().parseFromString(text, 'application/xml')
// Namespace-agnostic, because some exporters prefix every tag (x:row, x:c).
const tags = (node: Document | Element, name: string) =>
  Array.from(node.getElementsByTagNameNS('*', name))

function columnIndex(ref: string): number {
  let index = 0
  for (const ch of ref) {
    const n = ch.charCodeAt(0) - 64
    if (n < 1 || n > 26) break
    index = index * 26 + n
  }
  return index - 1
}

// Excel stores dates as days since 1900 (or 1904 on old Macs).
function dateFromSerial(serial: number, offset: number): string {
  const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(serial + offset) * DAY)
  return toIso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
}

function readFormats(styles: string | null): Format[] {
  if (!styles) return []
  const doc = parseXml(styles)
  const custom = new Map(
    tags(doc, 'numFmt').map((f) => [f.getAttribute('numFmtId'), f.getAttribute('formatCode') ?? ''])
  )
  const cellFormats = tags(doc, 'cellXfs')[0]
  if (!cellFormats) return []
  return tags(cellFormats, 'xf').map((xf) => {
    const id = Number(xf.getAttribute('numFmtId') ?? 0)
    const code = custom.get(String(id)) ?? ''
    // Quoted text, escapes and [Red]/[$-407] tags would confuse the date test.
    const bare = code.replace(/"[^"]*"|\\.|\[[^\]]*\]/g, '')
    const builtInDate = (id >= 14 && id <= 17) || id === 22 || (id >= 27 && id <= 36)
    return {
      date: builtInDate || (/[yd]|m{3,}|j{2,}/i.test(bare) && !/[#0]/.test(bare)),
      percent: id === 9 || id === 10 || bare.includes('%'),
      currency: detectCurrency(code.replace(/\[\$-[^\]]*\]/g, '')),
    }
  })
}

// Text runs, without the phonetic guides (rPh) that Japanese files carry.
const richText = (node: Element) =>
  tags(node, 't')
    .filter((t) => (t.parentNode as Element).localName !== 'rPh')
    .map((t) => t.textContent)
    .join('')

export async function readWorkbook(buffer: ArrayBuffer): Promise<Sheet[]> {
  const read = openZip(buffer)
  const workbookXml = await read('xl/workbook.xml')
  const relationsXml = await read('xl/_rels/workbook.xml.rels')
  if (!workbookXml || !relationsXml) {
    throw new SpreadsheetError(
      'This is not an Excel workbook. From Numbers or LibreOffice, export it as .xlsx or .csv first.'
    )
  }

  const workbook = parseXml(workbookXml)
  const targets = new Map(
    tags(parseXml(relationsXml), 'Relationship').map((r) => [
      r.getAttribute('Id'),
      r.getAttribute('Target'),
    ])
  )
  const uses1904 = /^(1|true)$/.test(
    tags(workbook, 'workbookPr')[0]?.getAttribute('date1904') ?? ''
  )
  const dateOffset = uses1904 ? 1462 : 0
  const stringsXml = await read('xl/sharedStrings.xml')
  const strings = stringsXml ? tags(parseXml(stringsXml), 'si').map(richText) : []
  const formats = readFormats(await read('xl/styles.xml'))

  let formulasWithoutResult = 0

  function readCell(c: Element): Cell | null {
    const type = c.getAttribute('t')
    if (type === 'e' || type === 'b') return null
    if (type === 'inlineStr') return cellFromText(richText(c))
    const value = tags(c, 'v')[0]?.textContent
    if (!value) {
      if (tags(c, 'f').length) formulasWithoutResult++
      return null
    }
    if (type === 's') return cellFromText(strings[Number(value)] ?? '')
    if (type === 'str') return cellFromText(value)
    if (type === 'd') return { text: value.slice(0, 10), date: value.slice(0, 10) }

    const number = Number(value)
    if (!Number.isFinite(number)) return null
    const format = formats[Number(c.getAttribute('s'))]
    if (format?.date && number > 0) {
      const date = dateFromSerial(number, dateOffset)
      return { text: date, date }
    }
    return {
      text: format?.percent
        ? `${Number((number * 100).toFixed(2))}%`
        : String(Number(number.toFixed(2))),
      number,
      percent: format?.percent,
      currency: format?.currency,
    }
  }

  const sheets: Sheet[] = []
  for (const s of tags(workbook, 'sheet')) {
    if ((s.getAttribute('state') ?? 'visible') !== 'visible') continue
    const relationId = Array.from(s.attributes).find((a) => a.localName === 'id' && a.prefix)?.value
    const target = targets.get(relationId ?? null)
    if (!target) continue
    const xml = await read(target.startsWith('/') ? target.slice(1) : `xl/${target}`)
    if (!xml || !xml.slice(0, 2000).includes('worksheet')) continue // chart sheets

    const rows: Row[] = []
    for (const c of tags(parseXml(xml), 'c')) {
      const ref = c.getAttribute('r') ?? ''
      const r = Number(ref.replace(/\D/g, '')) - 1
      const col = columnIndex(ref)
      if (!(r >= 0 && r < MAX_ROWS && col >= 0 && col < MAX_COLUMNS)) continue
      const cell = readCell(c)
      if (!cell) continue
      if (SUM_OF_RANGE.test(tags(c, 'f')[0]?.textContent ?? '')) cell.isSum = true
      rows[r] ??= []
      rows[r][col] = cell
    }
    // The assignments above leave holes; make every row and cell explicit.
    sheets.push({
      name: s.getAttribute('name') ?? 'Sheet',
      rows: Array.from(rows, (row) => Array.from(row ?? [], (cell) => cell ?? null)),
    })
  }

  const hasNumbers = sheets.some((s) => s.rows.some((r) => r.some((c) => c?.number !== undefined)))
  if (formulasWithoutResult > 0 && !hasNumbers) {
    throw new SpreadsheetError(
      'The formulas in this file have no saved results. Open it in Excel once, save it, and try again.'
    )
  }
  return sheets
}
