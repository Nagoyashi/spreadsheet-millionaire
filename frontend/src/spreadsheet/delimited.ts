import { cellFromText } from './cells'
import type { Row, Sheet } from './types'

const MAX_ROWS = 5000
const MAX_CHARS = 5_000_000

// CSV, TSV, and cells copied from Excel or Google Sheets (which arrive as TSV).
export function parseDelimited(input: string, name: string): Sheet {
  const text = input.replace(/^\ufeff/, '').slice(0, MAX_CHARS)
  const head = text.split(/\r?\n/, 8).join('\n')
  const separator = head.includes('\t') ? '\t' : head.includes(';') ? ';' : ','

  const rows: Row[] = []
  let row: Row = []
  let field = ''
  let quoted = false
  const endField = () => {
    row.push(cellFromText(field))
    field = ''
  }

  for (let i = 0; i < text.length && rows.length < MAX_ROWS; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch !== '"') field += ch
      else if (text[i + 1] === '"') {
        field += '"'
        i++
      } else quoted = false
    } else if (ch === '"' && !field.trim()) {
      quoted = true
      field = ''
    } else if (ch === separator) endField()
    else if (ch === '\n') {
      endField()
      rows.push(row)
      row = []
    } else if (ch !== '\r') field += ch
  }
  endField()
  rows.push(row)
  return { name, rows }
}
