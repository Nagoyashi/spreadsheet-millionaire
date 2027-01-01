import { describe, expect, it } from 'vitest'
import { calculate as baristaFire, BARISTA_FIRE_DEFAULTS } from '../core/baristaFire'
import { calculate as coastFire, COAST_FIRE_DEFAULTS } from '../core/coastFire'
import { calculate as compoundInterest, COMPOUND_DEFAULTS } from '../core/compoundInterest'
import { calculate as dividend, DIVIDEND_DEFAULTS } from '../core/dividend'
import { calculate as emergencyFund, EMERGENCY_FUND_DEFAULTS } from '../core/emergencyFund'
import { calculate as fire, FIRE_DEFAULTS } from '../core/fire'
import { calculate as inflation, INFLATION_DEFAULTS } from '../core/inflation'
import { calculate as investmentFee, INVESTMENT_FEE_DEFAULTS } from '../core/investmentFee'
import { calculate as mortgage, MORTGAGE_DEFAULTS } from '../core/mortgage'
import { calculate as withdrawalPlan, WITHDRAWAL_PLAN_DEFAULTS } from '../core/withdrawalPlan'
import { baristaFirePhone } from './baristaFire'
import { coastFirePhone } from './coastFire'
import { compoundInterestPhone } from './compoundInterest'
import { dividendPhone } from './dividend'
import { emergencyFundPhone } from './emergencyFund'
import type { PhoneView } from './FieldsPhone'
import { firePhone } from './fire'
import { inflationPhone } from './inflation'
import { investmentFeePhone } from './investmentFee'
import { mortgagePhone } from './mortgage'
import { withdrawalPlanPhone } from './withdrawalPlan'

// Every sentence a phone view can show, for one set of inputs.
function check<I extends object, R>(
  view: PhoneView<I, R>,
  calculate: (inputs: I) => R,
  defaults: I & { version?: number },
  /** Inputs the calculator edits with its own control, not a number field. */
  ownControl: string[] = []
) {
  const { version: _version, ...fields } = defaults
  const names = Object.keys(fields)
  const limit = (key: 'min' | 'max') =>
    Object.fromEntries(
      names.map((n) => [n, (view.fields as Record<string, { min: number; max: number }>)[n]?.[key]])
    )
  const cases: Record<string, unknown> = {
    defaults: fields,
    empty: Object.fromEntries(names.map((n) => [n, ''])),
    smallest: limit('min'),
    largest: limit('max'),
  }

  it('has a field for every input', () => {
    expect(Object.keys(view.fields).sort()).toEqual(
      names.filter((n) => !ownControl.includes(n)).sort()
    )
  })

  it.each(Object.keys(cases))('shows readable text and a drawable chart: %s', (name) => {
    const inputs = cases[name] as I
    const result = calculate(inputs)
    const chart = view.chart(result, inputs)
    expect(chart.series.length).toBeGreaterThan(0)
    expect([...chart.series, ...(chart.baseline ?? [])].every(Number.isFinite)).toBe(true)
    const texts = [
      view.answer(result, inputs),
      view.at(0, result, inputs),
      view.at(chart.series.length - 1, result, inputs),
    ].flatMap((text) => Object.values(text))
    texts.push(chart.end, view.extra?.(result, inputs) ?? '')
    expect(texts.join(' | ')).not.toMatch(/NaN|Infinity|undefined|null/)
  })
}

describe('FIRE', () => check(firePhone, fire, FIRE_DEFAULTS))
describe('Coast FIRE', () => check(coastFirePhone, coastFire, COAST_FIRE_DEFAULTS))
describe('Barista FIRE', () => check(baristaFirePhone, baristaFire, BARISTA_FIRE_DEFAULTS))
describe('Investment fees', () => check(investmentFeePhone, investmentFee, INVESTMENT_FEE_DEFAULTS))
describe('Inflation', () => check(inflationPhone, inflation, INFLATION_DEFAULTS))
describe('Dividend', () => check(dividendPhone, dividend, DIVIDEND_DEFAULTS))
describe('Withdrawal plan', () =>
  check(withdrawalPlanPhone, withdrawalPlan, WITHDRAWAL_PLAN_DEFAULTS))
describe('Mortgage', () => check(mortgagePhone, mortgage, MORTGAGE_DEFAULTS))
describe('Emergency fund', () => check(emergencyFundPhone, emergencyFund, EMERGENCY_FUND_DEFAULTS))
describe('Compound interest', () =>
  check(compoundInterestPhone, compoundInterest, COMPOUND_DEFAULTS, ['compound_frequency']))
