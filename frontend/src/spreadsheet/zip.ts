import { SpreadsheetError } from './types'

// A minimal zip reader for .xlsx, which is a zip of XML files. Decompression is
// the browser's own DecompressionStream; see DECISIONS.md § "Net worth from a
// spreadsheet" for why this isn't a library.

const MAX_UNZIPPED = 120_000_000
const END_OF_DIRECTORY = 0x06054b50

interface Entry {
  method: number
  size: number
  offset: number
}

export type ReadEntry = (name: string) => Promise<string | null>

export function openZip(buffer: ArrayBuffer): ReadEntry {
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)
  const decoder = new TextDecoder()

  let end = buffer.byteLength - 22
  while (end >= 0 && view.getUint32(end, true) !== END_OF_DIRECTORY) end--
  if (end < 0) {
    throw new SpreadsheetError('This file looks damaged. Try saving it again as .xlsx.')
  }

  const entries = new Map<string, Entry>()
  let at = view.getUint32(end + 16, true)
  for (let left = view.getUint16(end + 10, true); left > 0; left--) {
    const nameLength = view.getUint16(at + 28, true)
    entries.set(decoder.decode(bytes.subarray(at + 46, at + 46 + nameLength)), {
      method: view.getUint16(at + 10, true),
      size: view.getUint32(at + 20, true),
      offset: view.getUint32(at + 42, true),
    })
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true)
  }

  // Shared across entries, so a small file can't unpack into gigabytes.
  let budget = MAX_UNZIPPED

  return async (name) => {
    const entry = entries.get(name)
    if (!entry) return null
    const { offset, size, method } = entry
    const start =
      offset + 30 + view.getUint16(offset + 26, true) + view.getUint16(offset + 28, true)
    const raw = bytes.slice(start, start + size)
    if (method === 0) return decoder.decode(raw)

    if (typeof DecompressionStream === 'undefined') {
      throw new SpreadsheetError(
        'This browser is too old to open Excel files. Update it, or save the sheet as .csv.'
      )
    }
    const inflater = new DecompressionStream('deflate-raw')
    const compressed = new Response(raw).body
    if (!compressed) return null
    const reader = compressed.pipeThrough(inflater).getReader()
    const textDecoder = new TextDecoder()
    let text = ''
    for (;;) {
      const { done, value } = await reader.read()
      if (done) return text + textDecoder.decode()
      budget -= value.length
      if (budget < 0) {
        await reader.cancel()
        throw new SpreadsheetError('This file is far too large to be a normal spreadsheet.')
      }
      text += textDecoder.decode(value, { stream: true })
    }
  }
}
