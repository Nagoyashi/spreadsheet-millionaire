import SegmentedControl from '../../components/phone/SegmentedControl'
import type { CompoundInputs, CompoundResult } from '../core/compoundInterest'
import { toNumber } from '../core/types'
import { compoundInterestPhone } from './compoundInterest'
import FieldsPhone from './FieldsPhone'

const FREQUENCIES = [
  { value: 1, label: 'Yearly' },
  { value: 4, label: 'Quarterly' },
  { value: 12, label: 'Monthly' },
  { value: 365, label: 'Daily' },
]

interface Props {
  inputs: CompoundInputs
  set: (key: keyof CompoundInputs) => (value: string | number) => void
  results: CompoundResult
  gradient: string
}

export default function CompoundInterestPhone({ inputs, set, results, gradient }: Props) {
  return (
    <FieldsPhone
      view={compoundInterestPhone}
      inputs={inputs}
      set={set}
      results={results}
      gradient={gradient}
    >
      <div className="bg-white rounded-lg shadow-md p-4 space-y-2.5">
        <p className="text-base text-gray-600">Interest is added</p>
        <SegmentedControl
          label="Interest is added"
          options={FREQUENCIES}
          value={toNumber(inputs.compound_frequency)}
          onChange={set('compound_frequency')}
        />
      </div>
    </FieldsPhone>
  )
}
