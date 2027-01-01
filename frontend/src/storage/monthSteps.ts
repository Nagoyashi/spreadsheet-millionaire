import { MONTH_STEPS_KEY } from '../constants'

// Which steps of the "This month" page are ticked, per month ("2027-01").

const CURRENT_VERSION = 1

export type DoneByMonth = Record<string, string[]>

export function loadSteps(): DoneByMonth {
  try {
    const months = JSON.parse(localStorage.getItem(MONTH_STEPS_KEY) ?? 'null')?.months
    if (!months || typeof months !== 'object') return {}
    return Object.fromEntries(
      Object.entries(months).filter((entry): entry is [string, string[]] => Array.isArray(entry[1]))
    )
  } catch {
    return {}
  }
}

export function storeSteps(months: DoneByMonth) {
  try {
    localStorage.setItem(MONTH_STEPS_KEY, JSON.stringify({ version: CURRENT_VERSION, months }))
  } catch {
    // Storage is blocked. The ticks then last until the page is closed.
  }
}
