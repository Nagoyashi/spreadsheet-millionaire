import { LAST_CALCULATOR_KEY } from '../constants'

// Only remembers which calculator was open, never the numbers in it.

export function getLastCalculator(): string | null {
  try {
    return localStorage.getItem(LAST_CALCULATOR_KEY)
  } catch {
    return null
  }
}

export function setLastCalculator(type: string) {
  try {
    localStorage.setItem(LAST_CALCULATOR_KEY, type)
  } catch {
    // Storage is blocked. The start screen then shows its default suggestion.
  }
}
