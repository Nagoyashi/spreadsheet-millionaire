import { expect, it } from 'vitest'
import { VALID_TYPES } from '../calculators/registry'
import { EXAMPLE_ANSWERS } from './exampleAnswers'
import { addedUp, netWorth } from './exampleSheet'

it('has a readable example answer for every calculator', () => {
  expect(Object.keys(EXAMPLE_ANSWERS).sort()).toEqual([...VALID_TYPES].sort())
  for (const { lead, value } of Object.values(EXAMPLE_ANSWERS)) {
    expect(`${lead} ${value}`).toMatch(/^[A-Z$].* \S/)
    expect(`${lead} ${value}`).not.toMatch(/NaN|Infinity|undefined|null/)
  }
})

it('adds the example accounts up to the total in the example sheet', () => {
  expect(addedUp).toBe(netWorth.at(-1))
})
