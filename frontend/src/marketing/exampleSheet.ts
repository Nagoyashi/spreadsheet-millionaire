import { EXAMPLE_SHEET } from '../spreadsheet/example'
import { CURRENCIES } from '../spreadsheet/types'
import { fmt } from '../utils/format'

// The example sheet that visitors can open in the app, prepared for the drawings
// on the homepage, so that every drawing shows a result they really get.

const TOTAL = 'Net worth'
const DEBTS = 'Debts'

export const toNumber = (cell = '') => Number(cell.replace(/,/g, ''))
export const euros = (n: number) => fmt(n, { compact: false, currency: CURRENCIES.EUR })

const rows = EXAMPLE_SHEET.split('\n').map((line) => line.split('\t'))
const debtsStart = rows.findIndex(([name]) => name === DEBTS)

export const months = rows[0]?.slice(1) ?? []

/** The accounts in the order of the sheet, with the text of their cells. */
export const accounts = rows.flatMap(([name = '', ...cells], row) =>
  name && name !== TOTAL && cells.length > 0
    ? [{ name, cells, latest: toNumber(cells.at(-1)), isDebt: row > debtsStart }]
    : []
)

/** The sheet's own total for every month. */
export const netWorth = (rows.find(([name]) => name === TOTAL)?.slice(1) ?? []).map(toNumber)

/** The newest month added up from the accounts, as the app does it. */
export const addedUp = accounts.reduce((sum, a) => sum + (a.isDebt ? -a.latest : a.latest), 0)
