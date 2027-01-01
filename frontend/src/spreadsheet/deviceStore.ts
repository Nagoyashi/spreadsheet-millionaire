import { SPREADSHEET_NET_WORTH_KEY } from '../constants'
import { injectVersion, migrate, stripVersion } from '../utils/migrateCalcData'
import type { Corrections } from './corrections'
import { CATEGORIES, CURRENCIES } from './types'
import type { Reading } from './types'

// The optional copy kept in this browser. Off unless the person ticks the box,
// holds the recognised balances and not the file, and never leaves the device.
// Browsers may clear it after a while, so the spreadsheet stays the real record.

const CURRENT_VERSION = 1
const MIGRATION_TYPE = 'spreadsheet-net-worth'

export interface SavedNetWorth {
  savedOn: string
  reading: Reading
  corrections: Corrections
}

export function loadFromDevice(): SavedNetWorth | null {
  try {
    const raw = localStorage.getItem(SPREADSHEET_NET_WORTH_KEY)
    if (!raw) return null
    const { version, ...data } = JSON.parse(raw)
    const saved = stripVersion(
      migrate(MIGRATION_TYPE, injectVersion(data, version), CURRENT_VERSION)
    )
    return isSavedNetWorth(saved) ? saved : null
  } catch {
    return null // storage blocked or the copy is corrupt: start fresh
  }
}

/** False when the browser refuses to store it, so the page can say so. */
export function saveToDevice(saved: SavedNetWorth): boolean {
  try {
    const blob = JSON.stringify({ version: CURRENT_VERSION, ...saved })
    localStorage.setItem(SPREADSHEET_NET_WORTH_KEY, blob)
    return true
  } catch {
    return false
  }
}

export function removeFromDevice(): void {
  try {
    localStorage.removeItem(SPREADSHEET_NET_WORTH_KEY)
  } catch {
    // storage blocked, so there is nothing stored either
  }
}

function isSavedNetWorth(value: unknown): value is SavedNetWorth {
  const { savedOn, reading, corrections } = (value ?? {}) as Partial<SavedNetWorth>
  return (
    typeof savedOn === 'string' &&
    !!corrections &&
    typeof corrections.accounts === 'object' &&
    !!reading &&
    Array.isArray(reading.dates) &&
    reading.dates.length > 0 &&
    Array.isArray(reading.skipped) &&
    reading.currency in CURRENCIES &&
    Array.isArray(reading.accounts) &&
    reading.accounts.every(
      (a) =>
        typeof a.name === 'string' &&
        a.category in CATEGORIES &&
        Array.isArray(a.values) &&
        a.values.length === reading.dates.length
    )
  )
}
