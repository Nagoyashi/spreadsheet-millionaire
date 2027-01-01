import { parseDelimited } from './delimited'
import { SpreadsheetError } from './types'
import type { Sheet } from './types'
import { readWorkbook } from './workbook'

const MAX_FILE_BYTES = 15_000_000

// Decides by content, not by file extension: people rename files.
export async function openSpreadsheet(file: File): Promise<Sheet[]> {
  if (file.size > MAX_FILE_BYTES) {
    throw new SpreadsheetError(
      'This file is over 15 MB. Save just the net worth sheet as its own file and try that.'
    )
  }
  const buffer = await file.arrayBuffer()
  const [first, second] = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength))

  if (first === 0xd0 && second === 0xcf) {
    throw new SpreadsheetError(
      'This is either an old .xls file or protected with a password. Save it as a normal .xlsx and try again.'
    )
  }
  if (first === 0x50 && second === 0x4b) return readWorkbook(buffer)

  const text = decodeText(buffer)
  if (text.includes('\0')) {
    throw new SpreadsheetError('This does not look like a spreadsheet. Use .xlsx or .csv.')
  }
  return [parseDelimited(text, file.name.replace(/\.\w+$/, ''))]
}

// Excel on Windows still saves plain "CSV" in the local code page, not UTF-8.
function decodeText(buffer: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    return new TextDecoder('windows-1252').decode(buffer)
  }
}
