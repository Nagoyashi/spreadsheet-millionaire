import { Ellipsis } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import CalculatorArt from '../../calculators/CalculatorArt'
import { CALC_MAP } from '../../calculators/registry'
import Sheet from './Sheet'

export interface Plan {
  id: string | number
  name: string
  calc_type: string
  updated_at: string
}

type Result = Promise<{ success: boolean; error?: string }>

interface Props {
  plans: Plan[]
  onRename: (id: Plan['id'], name: string) => Result
  onDelete: (id: Plan['id']) => Result
}

const savedOn = (iso: string) => {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function PlanList({ plans, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState<Plan | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const edit = (plan: Plan) => {
    setEditing(plan)
    setName(plan.name)
    setError(null)
  }
  const finish = async (result: Result) => {
    const { success, error: reason } = await result
    if (success) setEditing(null)
    else setError(reason ?? 'Something went wrong. Please try again.')
  }

  return (
    <>
      <ul className="bg-white rounded-2xl divide-y divide-gray-100">
        {plans.map((plan) => {
          const calc = CALC_MAP[plan.calc_type]
          return (
            <li key={plan.id} className="flex items-center">
              <Link
                to={`/app/calculator/${plan.calc_type}`}
                state={{ planId: plan.id }}
                className="flex-1 min-w-0 min-h-16 pl-4 py-2.5 flex items-center gap-3"
              >
                {calc && (
                  <span
                    className={`w-12 h-12 shrink-0 rounded-xl p-1 bg-linear-to-br ${calc.gradient}`}
                  >
                    <CalculatorArt type={calc.type} className="w-full h-full" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-base font-semibold text-gray-800">
                    {plan.name}
                  </span>
                  <span className="block truncate text-sm text-gray-500">
                    {[calc?.label, savedOn(plan.updated_at)].filter(Boolean).join(', ')}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => edit(plan)}
                aria-label={`Rename or delete ${plan.name}`}
                className="w-13 h-16 shrink-0 flex items-center justify-center text-gray-500"
              >
                <Ellipsis className="w-5 h-5" />
              </button>
            </li>
          )
        })}
      </ul>

      {editing && (
        <Sheet label="Rename or delete" onClose={() => setEditing(null)}>
          <form
            className="flex flex-col gap-2.5"
            onSubmit={(e) => {
              e.preventDefault()
              if (name.trim()) finish(onRename(editing.id, name.trim()))
            }}
          >
            <label className="text-base text-gray-600">
              Name
              <input
                type="text"
                value={name}
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full h-12 px-3 border border-gray-300 rounded-lg text-base text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </label>
            {error && (
              <p role="alert" className="text-base text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              data-initial-focus
              className="h-12 rounded-lg bg-blue-600 text-white font-semibold"
            >
              Save name
            </button>
            <button
              type="button"
              onClick={() => finish(onDelete(editing.id))}
              className="h-12 rounded-lg border border-gray-300 text-red-600 font-semibold"
            >
              Delete
            </button>
          </form>
        </Sheet>
      )}
    </>
  )
}
