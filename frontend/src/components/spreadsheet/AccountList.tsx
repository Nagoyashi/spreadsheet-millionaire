import { CATEGORIES, CURRENCIES } from '../../spreadsheet/types'
import type { Category, CurrencyCode, Reading } from '../../spreadsheet/types'
import { fmt } from '../../utils/format'

interface Props {
  reading: Reading
  readOnly: boolean
  onCategory: (name: string, category: Category) => void
  onIncluded: (name: string, included: boolean) => void
  onCurrency: (currency: CurrencyCode) => void
}

const select =
  'min-h-[44px] px-3 border border-gray-300 rounded-lg bg-white text-base sm:text-sm disabled:opacity-60'

export default function AccountList({
  reading,
  readOnly,
  onCategory,
  onIncluded,
  onCurrency,
}: Props) {
  const currency = CURRENCIES[reading.currency]
  return (
    <section className="bg-white rounded-lg shadow-md p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Anything in the wrong place?</h2>
          <p className="text-sm text-gray-600 mt-1">
            {readOnly
              ? 'With your own file you can change a type here or untick a row.'
              : 'Change a type or untick a row. It also applies when you open a newer version of the file.'}
          </p>
        </div>
        <label className="text-sm text-gray-600 flex items-center gap-2">
          Currency
          <select
            className={select}
            value={reading.currency}
            disabled={readOnly}
            onChange={(e) => onCurrency(e.target.value as CurrencyCode)}
          >
            {Object.keys(CURRENCIES).map((code) => (
              <option key={code}>{code}</option>
            ))}
          </select>
        </label>
      </div>
      <ul className="divide-y divide-gray-100">
        {reading.accounts.map((account) => {
          const notes = [
            account.stale && 'last filled in earlier',
            !account.recognised && 'type is a guess',
          ].filter(Boolean)
          return (
            <li key={account.id} className="flex items-center gap-2 py-1.5">
              <label className="flex items-center gap-3 flex-1 min-w-0 min-h-[44px]">
                <input
                  type="checkbox"
                  className="w-5 h-5 shrink-0"
                  checked={account.included}
                  disabled={readOnly}
                  onChange={(e) => onIncluded(account.name, e.target.checked)}
                />
                <span className="min-w-0">
                  <span
                    className={`block break-words text-sm font-medium ${account.included ? 'text-gray-800' : 'text-gray-400 line-through'}`}
                  >
                    {account.name}
                  </span>
                  <span className="block text-sm text-gray-500">
                    {fmt(account.values[account.values.length - 1], { compact: false, currency })}
                    {notes.length > 0 && `, ${notes.join(', ')}`}
                  </span>
                </span>
              </label>
              <select
                className={select}
                aria-label={`Type of ${account.name}`}
                value={account.category}
                disabled={readOnly}
                onChange={(e) => onCategory(account.name, e.target.value as Category)}
              >
                {Object.entries(CATEGORIES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
