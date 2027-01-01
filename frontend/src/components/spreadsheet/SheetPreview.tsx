import { cellKey } from '../../spreadsheet/layouts'
import type { Account, Source } from '../../spreadsheet/types'

const MAX_ROWS = 40
const MAX_COLUMNS = 30

const columnLetter = (c: number): string =>
  (c > 25 ? columnLetter(Math.floor(c / 26) - 1) : '') + String.fromCharCode(65 + (c % 26))

interface Props {
  source: Source
  accounts: Account[]
  onChooseSheet: (name: string) => void
}

/** The person's own sheet, marked up, so they can see how it was understood. */
export default function SheetPreview({ source, accounts, onChooseSheet }: Props) {
  const { sheet, accountLines, skippedLines, dateCells, accountsIn, joinedSheets } = source
  const rows = sheet.rows.slice(0, MAX_ROWS)
  const fullWidth = Math.max(...sheet.rows.map((r) => r.length))
  const columns = Array.from({ length: Math.min(MAX_COLUMNS, fullWidth) }, (_, c) => c)
  const included = new Map(accounts.map((a) => [a.id, a.included]))
  const isPartial = sheet.rows.length > MAX_ROWS || fullWidth > MAX_COLUMNS

  const look = (r: number, c: number, isText: boolean) => {
    if (dateCells.has(cellKey(r, c))) return 'bg-blue-100'
    const line = accountsIn === 'rows' ? r : c
    const account = accountLines.get(line)
    if (skippedLines.has(line) || (account !== undefined && included.get(account) === false)) {
      return 'text-gray-400 line-through'
    }
    return account !== undefined && isText ? 'bg-amber-100' : ''
  }

  return (
    <section className="bg-white rounded-lg shadow-md p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h2 className="text-lg font-bold text-gray-800">How your sheet was read</h2>
        {source.readableSheets.length > 1 && (
          <label className="text-sm text-gray-600 flex items-center gap-2">
            Sheet
            <select
              value={sheet.name}
              onChange={(e) => onChooseSheet(e.target.value)}
              className="min-h-[44px] px-3 border border-gray-300 rounded-lg bg-white text-base sm:text-sm"
            >
              {source.readableSheets.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-700 mb-3">
        <span className="bg-blue-100 px-2 rounded-sm">Dates</span>
        <span className="bg-amber-100 px-2 rounded-sm">Accounts</span>
        <span>
          <span className="line-through text-gray-500">Skipped</span>, so nothing counts twice
        </span>
      </p>
      <div
        className="overflow-auto max-h-96 border border-gray-200 rounded-lg"
        tabIndex={0}
        role="region"
        aria-label="Your sheet"
      >
        <table className="text-sm border-collapse">
          <thead>
            <tr>
              <td />
              {columns.map((c) => (
                <th key={c} className="px-2 py-1 font-normal text-xs text-gray-500">
                  {columnLetter(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                <th className="px-2 font-normal text-xs text-gray-500">{r + 1}</th>
                {columns.map((c) => {
                  const cell = row[c]
                  const isText = cell?.number === undefined
                  return (
                    <td
                      key={c}
                      className={`border border-gray-200 px-2 py-1 whitespace-nowrap max-w-[14rem] truncate ${isText ? '' : 'text-right'} ${cell ? look(r, c, isText) : ''}`}
                    >
                      {cell?.text}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(isPartial || joinedSheets.length > 1) && (
        <p className="mt-2 text-sm text-gray-500">
          {joinedSheets.length > 1 && `Joined into one history: ${joinedSheets.join(', ')}. `}
          {isPartial && 'This shows the first part of the sheet. All of it was read.'}
        </p>
      )}
    </section>
  )
}
