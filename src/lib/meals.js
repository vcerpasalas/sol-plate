// Meal-level changes on top of the calculated plan: tap-to-swap and the price of each swap.
import * as C from './calc.js'
import { foodParts } from './data.js'

// Index of today in a Monday-first week (Mon = 0 ... Sun = 6).
export const todayIndex = () => (new Date().getDay() + 6) % 7
export const swapKey = (i, role) => `${i}:${role}`

const fitsRole = (f, role, slot) => {
  if (role === 'protein') return f.group === 'protein' || (C.isLegume(f.id) && C.isLegume(slot.protein.id))
  return f.group === C.GROUP_OF[role]
}
const replaceAt = (data, slots, i, role, f) => slots.map((s, k) => (k === i ? C.priceSlot(data, { ...s, [role]: f }) : s))

// Apply saved swaps in order. A swap that would break a weekly limit is skipped.
export function applySwaps(data, base) {
  if (!base || base.error || !base.slots) return base
  const foods = new Map(data.foods.map((f) => [f.id, f]))
  let slots = base.slots
  for (const [key, id] of Object.entries(data.swaps || {})) {
    const [n, role] = key.split(':')
    const i = Number(n)
    const f = foods.get(id)
    if (!slots[i] || !f || !C.ROLES.includes(role) || !fitsRole(f, role, slots[i]) || data.excluded.includes(id)) continue
    const next = replaceAt(data, slots, i, role, f)
    if (C.violations(next) <= C.violations(slots)) slots = next
  }
  return C.finishPlan(data, { ...base, ...C.summarize(data, slots) }, base.weeklyBudget)
}

function reasonFor(role, f, slot) {
  if (role === 'veg' && f.id === C.ONION_ID) return 'Onion only as the second vegetable'
  if (C.GROUP_OF[role] === 'veg') return 'Already on this plate'
  if (role === 'carb' && C.isLegume(slot.protein.id)) return 'This meal already has beans or lentils'
  return 'Weekly limit reached'
}

// Every food that could take this place, with the new week total. Allowed foods first, then cheapest first.
export function swapOptions(data, plan, i, role) {
  const slot = plan.slots[i]
  const limit = C.violations(plan.slots)
  return data.foods
    .filter((f) => fitsRole(f, role, slot) && f.id !== slot[role].id && !data.excluded.includes(f.id))
    .map((f) => {
      const next = replaceAt(data, plan.slots, i, role, f)
      const ok = C.violations(next) <= limit
      const weekly = C.summarize(data, next).weekly
      return { food: f, ok, reason: ok ? '' : reasonFor(role, f, slot), weekly, delta: weekly - plan.weekly, cost: C.foodCost(data, f, role) }
    })
    .sort((a, b) => b.ok - a.ok || a.cost - b.cost)
}

// Natural meal title, e.g. "Chicken with lentils, carrot and spinach".
const short = (f) => foodParts(f).en.replace(/\s*\(.*?\)/g, '').replace(/ (breast|on the cob)$/, '').toLowerCase()
export function mealTitle(s) {
  const p = short(s.protein)
  return `${p.charAt(0).toUpperCase()}${p.slice(1)} with ${short(s.carb)}, ${short(s.veg)} and ${short(s.veg2)}`
}
