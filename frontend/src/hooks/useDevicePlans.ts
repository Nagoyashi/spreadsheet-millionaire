import { useCallback, useState } from 'react'
import {
  createPlan,
  type DevicePlan,
  listPlans,
  removePlan,
  updatePlan,
} from '../storage/devicePlans'

// The on-device counterpart of useCalculatorData: same functions, same results,
// so useSave and the saved list work with either.

type SaveResult = { success: true; calculator: DevicePlan } | { success: false; error: string }

const BLOCKED = 'This browser does not allow saving on the device.'
const GONE = 'This saved calculation no longer exists.'

export function useDevicePlans(calcType: string | null = null) {
  const [plans, setPlans] = useState(listPlans)

  const attempt = useCallback((change: () => DevicePlan | null): SaveResult => {
    try {
      const calculator = change()
      setPlans(listPlans())
      return calculator ? { success: true, calculator } : { success: false, error: GONE }
    } catch {
      return { success: false, error: BLOCKED }
    }
  }, [])

  const saveCalc = useCallback(
    async (name: string, type: string, data: DevicePlan['data'], activeId: string | null) =>
      attempt(() => (activeId ? updatePlan(activeId, { data }) : createPlan(name, type, data))),
    [attempt]
  )

  const updateCalc = useCallback(
    async (id: string, fields: { name: string }) => attempt(() => updatePlan(id, fields)),
    [attempt]
  )

  const deleteCalc = useCallback(async (id: string) => {
    try {
      removePlan(id)
      setPlans(listPlans())
      return { success: true as const }
    } catch {
      return { success: false as const, error: BLOCKED }
    }
  }, [])

  return {
    savedCalcs: calcType ? plans.filter((p) => p.calc_type === calcType) : plans,
    loading: false,
    error: null,
    saveCalc,
    updateCalc,
    deleteCalc,
  }
}
