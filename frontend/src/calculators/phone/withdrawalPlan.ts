import { toNumber } from '../core/types'
import type { WithdrawalPlanInputs, WithdrawalPlanResult } from '../core/withdrawalPlan'
import type { PhoneView } from './FieldsPhone'
import { amount, percent, span } from './fields'
import { money, years } from './format'

export const withdrawalPlanPhone: PhoneView<WithdrawalPlanInputs, WithdrawalPlanResult> = {
  fields: {
    portfolio_value: amount('Savings at the start', 3_000_000, 10_000),
    annual_withdrawal: amount('Taken out each year', 200_000, 1000),
    years: span('How long it should last', 60),
    expected_return: percent('Yearly return', 20, 15),
    inflation_rate: percent('Yearly inflation', 15, 10),
  },
  chart: ({ chartData }) => ({
    series: chartData.map((p) => p.balance),
    note: 'What is left',
    end: `Year ${chartData.length - 1}`,
  }),
  answer: ({ depletionYear, horizon, survivesHorizon, balanceAtHorizon }, inputs) => {
    const wanted = years(toNumber(inputs.years))
    return {
      lead: 'Your money lasts',
      value: depletionYear === null ? `${horizon}+ years` : years(depletionYear),
      detail: survivesHorizon
        ? `${money(balanceAtHorizon)} left after ${wanted}`
        : `Not enough for ${wanted}`,
    }
  },
  at: (i, { chartData }) => ({
    lead: i === 0 ? 'You start with' : `After ${years(i)} you still have`,
    value: money(chartData[i]?.balance ?? 0),
    detail: '',
  }),
  extra: ({ withdrawalRate }) =>
    `In the first year you take out ${withdrawalRate.toFixed(1)}% of your savings. After that the amount rises with inflation.`,
}
