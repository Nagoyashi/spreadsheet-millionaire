import { DEVICE_PLANS_KEY } from '../constants'

// Calculations a guest saves without an account. They stay in this browser.
// A plan has the same shape as a record from /api/calculators, so pages handle
// both the same way.

const CURRENT_VERSION = 1

export interface DevicePlan {
  id: string
  name: string
  calc_type: string
  data: Record<string, unknown>
  updated_at: string
}

export function listPlans(): DevicePlan[] {
  try {
    const stored = JSON.parse(localStorage.getItem(DEVICE_PLANS_KEY) ?? 'null')
    return Array.isArray(stored?.plans) ? stored.plans.filter(isPlan) : []
  } catch {
    return [] // storage blocked or the entry is corrupt
  }
}

/** Throws when the browser refuses to store it, so the caller can say so. */
function write(plans: DevicePlan[]) {
  localStorage.setItem(DEVICE_PLANS_KEY, JSON.stringify({ version: CURRENT_VERSION, plans }))
}

export function createPlan(name: string, calcType: string, data: DevicePlan['data']): DevicePlan {
  const plan: DevicePlan = {
    // randomUUID needs https; the fallback keeps a plain-http dev address working
    id: `device-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`}`,
    name,
    calc_type: calcType,
    data,
    updated_at: new Date().toISOString(),
  }
  write([plan, ...listPlans()])
  return plan
}

/** Null when the plan is gone, for example deleted in another tab. */
export function updatePlan(
  id: string,
  fields: Partial<Pick<DevicePlan, 'name' | 'data'>>
): DevicePlan | null {
  const plans = listPlans()
  const existing = plans.find((p) => p.id === id)
  if (!existing) return null
  const updated = { ...existing, ...fields, updated_at: new Date().toISOString() }
  write(plans.map((p) => (p.id === id ? updated : p)))
  return updated
}

export function removePlan(id: string) {
  write(listPlans().filter((p) => p.id !== id))
}

function isPlan(value: unknown): value is DevicePlan {
  const plan = (value ?? {}) as Partial<DevicePlan>
  return (
    typeof plan.id === 'string' &&
    typeof plan.name === 'string' &&
    typeof plan.calc_type === 'string' &&
    typeof plan.updated_at === 'string' &&
    !!plan.data &&
    typeof plan.data === 'object'
  )
}
