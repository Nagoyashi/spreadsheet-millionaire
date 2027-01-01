import { BARISTA_FIRE_DEFAULTS, calculate as baristaFire } from '../calculators/core/baristaFire'
import { CASHFLOW_DEFAULTS, totals } from '../calculators/core/cashflow'
import { COAST_FIRE_DEFAULTS, calculate as coastFire } from '../calculators/core/coastFire'
import { COMPOUND_DEFAULTS, calculate as compound } from '../calculators/core/compoundInterest'
import { DEBT_DEFAULTS, calculate as debtPayoff } from '../calculators/core/debtPayoff'
import { DIVIDEND_DEFAULTS, calculate as dividend } from '../calculators/core/dividend'
import {
  EMERGENCY_FUND_DEFAULTS,
  calculate as emergencyFund,
} from '../calculators/core/emergencyFund'
import { FIRE_DEFAULTS, calculate as fire } from '../calculators/core/fire'
import { INFLATION_DEFAULTS, calculate as inflation } from '../calculators/core/inflation'
import {
  INVESTMENT_FEE_DEFAULTS,
  calculate as investmentFee,
} from '../calculators/core/investmentFee'
import { MORTGAGE_DEFAULTS, calculate as mortgage } from '../calculators/core/mortgage'
import {
  WITHDRAWAL_PLAN_DEFAULTS,
  calculate as withdrawalPlan,
} from '../calculators/core/withdrawalPlan'
import { baristaFirePhone } from '../calculators/phone/baristaFire'
import { coastFirePhone } from '../calculators/phone/coastFire'
import { compoundInterestPhone } from '../calculators/phone/compoundInterest'
import { dividendPhone } from '../calculators/phone/dividend'
import { emergencyFundPhone } from '../calculators/phone/emergencyFund'
import type { PhoneView } from '../calculators/phone/FieldsPhone'
import { firePhone } from '../calculators/phone/fire'
import { duration, money } from '../calculators/phone/format'
import { investmentFeePhone } from '../calculators/phone/investmentFee'
import { mortgagePhone } from '../calculators/phone/mortgage'
import { withdrawalPlanPhone } from '../calculators/phone/withdrawalPlan'

// What each calculator answers with the numbers it starts with. Calculated by the
// calculators themselves, so the homepage can't promise a different result.

export interface ExampleAnswer {
  lead: string
  value: string
}

function answerOf<Inputs, Results>(
  view: PhoneView<Inputs, Results>,
  calculate: (inputs: Inputs) => Results,
  inputs: Inputs
): ExampleAnswer {
  const { lead, value } = view.answer(calculate(inputs), inputs)
  return { lead, value }
}

const debtFreeMonths = debtPayoff(DEBT_DEFAULTS)?.avalanche.months ?? 0

/** By calculator type. A calculator without an entry is listed without an answer. */
export const EXAMPLE_ANSWERS: Record<string, ExampleAnswer> = {
  fire: answerOf(firePhone, fire, FIRE_DEFAULTS),
  compound: answerOf(compoundInterestPhone, compound, COMPOUND_DEFAULTS),
  sankey: { lead: 'You have left over', value: money(totals(CASHFLOW_DEFAULTS).surplus) },
  investment_fee: answerOf(investmentFeePhone, investmentFee, INVESTMENT_FEE_DEFAULTS),
  // The phone view leads with a future price, which doesn't say what it is a price of here.
  inflation: {
    lead: `${money(INFLATION_DEFAULTS.desired_future_amount)} in ${INFLATION_DEFAULTS.years} years buys what today costs`,
    value: money(inflation(INFLATION_DEFAULTS).todayNeeded),
  },
  dividend: answerOf(dividendPhone, dividend, DIVIDEND_DEFAULTS),
  withdrawal: answerOf(withdrawalPlanPhone, withdrawalPlan, WITHDRAWAL_PLAN_DEFAULTS),
  debt_payoff: { lead: 'Debt-free in', value: duration(debtFreeMonths) },
  mortgage: answerOf(mortgagePhone, mortgage, MORTGAGE_DEFAULTS),
  coast_fire: answerOf(coastFirePhone, coastFire, COAST_FIRE_DEFAULTS),
  emergency_fund: answerOf(emergencyFundPhone, emergencyFund, EMERGENCY_FUND_DEFAULTS),
  barista_fire: answerOf(baristaFirePhone, baristaFire, BARISTA_FIRE_DEFAULTS),
}
