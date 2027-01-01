import type { BaristaFireInputs, BaristaFireResult } from '../core/baristaFire'
import type { PhoneView } from './FieldsPhone'
import { amount, percent, span } from './fields'
import { money } from './format'

export const baristaFirePhone: PhoneView<BaristaFireInputs, BaristaFireResult> = {
  fields: {
    annual_expenses: amount('Yearly expenses', 200_000, 1000),
    part_time_income: amount('Part-time income a year', 100_000, 500),
    current_savings: amount('Saved so far', 1_000_000, 5000),
    annual_contribution: amount('Added each year', 100_000, 500),
    current_age: span('Your age', 70, { min: 18, suffix: '' }),
    expected_return: percent('Yearly return', 20, 15),
    withdrawal_rate: percent('Taken out each year later', 10, 10),
  },
  chart: ({ chartData, yearsToBarista }) => ({
    series: chartData.map((p) => p.portfolio),
    baseline: chartData.map((p) => p.baristaTarget),
    note: 'Dashed: what you need',
    start: `Age ${chartData[0]?.year}`,
    end: `Age ${chartData.at(-1)?.year}`,
    answerAt: yearsToBarista ?? undefined,
  }),
  answer: ({ yearsToBarista, baristaAge, baristaFIRENumber }) => {
    const detail = `You need ${money(baristaFIRENumber)}`
    if (yearsToBarista === null) {
      return { lead: 'At this pace you could go part-time in', value: '100+ years', detail }
    }
    return yearsToBarista === 0
      ? { lead: 'You could go part-time', value: 'Now', detail }
      : { lead: 'You could go part-time at', value: `Age ${baristaAge}`, detail }
  },
  at: (i, { chartData, baristaFIRENumber }) => ({
    lead: `At ${chartData[i]?.year} you could have`,
    value: money(chartData[i]?.portfolio ?? 0),
    detail: `You need ${money(baristaFIRENumber)}`,
  }),
  extra: ({ fullFIRENumber, baristaFIRENumber }) =>
    `Without working at all you would need ${money(fullFIRENumber)}. Part-time income lowers that by ${money(fullFIRENumber - baristaFIRENumber)}.`,
}
