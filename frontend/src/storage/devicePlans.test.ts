import { beforeEach, describe, expect, it } from 'vitest'
import { DEVICE_PLANS_KEY } from '../constants'
import { createPlan, listPlans, removePlan, updatePlan } from './devicePlans'

describe('device plans', () => {
  beforeEach(() => localStorage.clear())

  it('creates, updates and removes', () => {
    const plan = createPlan('My plan', 'compound', { years: 10 })
    expect(listPlans()).toEqual([plan])
    updatePlan(plan.id, { data: { years: 12 } })
    expect(listPlans()[0]).toMatchObject({ name: 'My plan', data: { years: 12 } })
    removePlan(plan.id)
    expect(listPlans()).toEqual([])
    expect(updatePlan(plan.id, { name: 'x' })).toBeNull()
  })

  it('stores a version first', () => {
    createPlan('My plan', 'compound', {})
    expect(localStorage.getItem(DEVICE_PLANS_KEY)).toMatch(/^\{"version":1,/)
  })

  it('survives broken or foreign content', () => {
    localStorage.setItem(DEVICE_PLANS_KEY, '{oops')
    expect(listPlans()).toEqual([])
    localStorage.setItem(DEVICE_PLANS_KEY, '{"version":1,"plans":[null,{"id":3}]}')
    expect(listPlans()).toEqual([])
  })
})
