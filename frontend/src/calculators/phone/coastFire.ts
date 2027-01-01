import type { CoastFireInputs, CoastFireResult } from '../core/coastFire'
import type { PhoneView } from './FieldsPhone'
import { amount, percent, span } from './fields'
import { money } from './format'

export const coastFirePhone: PhoneView<CoastFireInputs, CoastFireResult> = {
  fields: {
    current_savings: amount('Saved so far', 1_000_000, 5000),
    annual_contribution: amount('Added each year', 100_000, 500),
    annual_expenses: amount('Yearly expenses in retirement', 200_000, 1000),
    current_age: span('Your age', 80, { min: 18, suffix: '' }),
    retirement_age: span('Retirement age', 80, { min: 30, suffix: '' }),
    expected_return: percent('Yearly return', 20, 15),
    withdrawal_rate: percent('Taken out each year later', 10, 10),
  },
  chart: ({ chartData, yearsToCoast }) => ({
    series: chartData.map((p) => p.withContributions),
    baseline: chartData.map((p) => p.coastTarget),
    note: 'Dashed: enough to stop',
    start: `Age ${chartData[0]?.year}`,
    end: `Age ${chartData.at(-1)?.year}`,
    answerAt: yearsToCoast ?? undefined,
  }),
  answer: ({ hasCoasted, coastAge, fireNumber, coastNumber, chartData }) => {
    const retirement = chartData.at(-1)?.year
    if (hasCoasted) {
      return {
        lead: 'You could stop saving',
        value: 'Now',
        detail: `Growth alone reaches ${money(fireNumber)} by ${retirement}`,
      }
    }
    if (coastAge === null) {
      return {
        lead: 'At this pace you could stop saving',
        value: `Not before ${retirement}`,
        detail: `Stopping today takes ${money(coastNumber)}`,
      }
    }
    return {
      lead: 'You could stop saving at',
      value: `Age ${coastAge}`,
      detail: `Growth then reaches ${money(fireNumber)} by ${retirement}`,
    }
  },
  at: (i, { chartData }) => ({
    lead: `At ${chartData[i]?.year} you could have`,
    value: money(chartData[i]?.withContributions ?? 0),
    detail: `Enough to stop saving: ${money(chartData[i]?.coastTarget ?? 0)}`,
  }),
  extra: ({ hasCoasted, coastNumber, coastGap }) =>
    hasCoasted
      ? null
      : `To stop saving today you would need ${money(coastNumber)}. That is ${money(coastGap)} more than you have.`,
}
