import { ClipboardPaste, FileSpreadsheet } from 'lucide-react'
import { useState } from 'react'

interface Props {
  onFile: (file: File) => void
  onPaste: (text: string) => void
  onExample?: () => void
  /** Something is already open, so this is about opening a newer version. */
  compact?: boolean
}

const secondary =
  'inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:border-gray-400 transition'

export default function OpenSpreadsheet({ onFile, onPaste, onExample, compact }: Props) {
  const [pasting, setPasting] = useState(false)

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <label className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition cursor-pointer focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2">
          <FileSpreadsheet className="w-4 h-4" />
          {compact ? 'Open the updated file' : 'Open my spreadsheet'}
          <input
            type="file"
            // .xls can't be read, but choosing one gets an explanation
            accept=".xlsx,.xlsm,.xls,.csv,.tsv,.txt"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = '' // so the same file can be opened again after an edit
              if (file) onFile(file)
            }}
          />
        </label>
        <button
          type="button"
          className={secondary}
          aria-expanded={pasting}
          onClick={() => setPasting((p) => !p)}
        >
          <ClipboardPaste className="w-4 h-4" />
          Paste cells
        </button>
        {onExample && (
          <button type="button" className={secondary} onClick={onExample}>
            Show me an example
          </button>
        )}
      </div>

      {pasting && (
        <div className="mt-4">
          <label htmlFor="pasted-cells" className="block text-sm text-gray-600 mb-1">
            In Excel or Google Sheets, select the table, copy it, and paste it here.
          </label>
          <textarea
            id="pasted-cells"
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            onChange={(e) => {
              if (!e.target.value.trim()) return
              onPaste(e.target.value)
              setPasting(false)
            }}
          />
        </div>
      )}
    </div>
  )
}
