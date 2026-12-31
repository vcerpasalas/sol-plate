import assert from 'node:assert/strict'
import test from 'node:test'
import * as C from '../src/lib/calc.js'
import { emptyData, sampleData } from '../src/lib/data.js'
import { applySwaps, swapOptions, swapKey, mealTitle } from '../src/lib/meals.js'

const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: got ${a}, want ${b}`)
const animals = (d) => d.foods.filter((f) => f.group === 'protein').map((f) => f.id)

test('cost per meal follows the formula', () => {
  near(C.costPerMeal({ quarterG: 100, waste: 20, price: 16 }, 50), 4, '50%')
  near(C.costPerMeal({ quarterG: 40, waste: 0, price: 10 }, 25), 0.4, '25%')
})

test('weekly budget: first-screen amount, replaced by the monthly budget', () => {
  assert.equal(C.budgetTotals(emptyData()).weeklyBudget, 110)
  near(C.budgetTotals(sampleData()).weeklyBudget, 480 / 4.33, 'monthly')
})

test('every week respects limits, goals and totals for many settings', () => {
  for (const mealsPerDay of [1, 2, 3]) for (const people of [1, 3]) for (let seed = 0; seed < 25; seed++) {
    const d = { ...emptyData(), mealsPerDay, people, weeklyBudget: 1000 }
    const p = C.makePlan(d, seed)
    assert.equal(p.slots.length, 7 * mealsPerDay)
    assert.equal(C.violations(p.slots), 0, `limits ${mealsPerDay}/${seed}`)
    p.goals.forEach((g) => assert.ok(g.met, `${g.id} ${mealsPerDay}/${seed}: ${g.value}`))
    near(p.shopping.total, p.weekly, 'shopping total')
    const titles = p.slots.map(mealTitle)
    titles.forEach((t, i) => assert.ok(!titles.slice(i + 1, i + 1 + mealsPerDay * 2 - (i % mealsPerDay) - 1).includes(t), 'repeated meal'))
  }
})

test('the chosen week fits whenever a week can fit', () => {
  for (let w = 20; w <= 120; w += 2) {
    const p = C.makePlan({ ...emptyData(), weeklyBudget: w })
    assert.equal(p.covered, p.weekly <= w)
    if (!p.covered) { near(p.weekly, p.cheapestWeekly, 'shows cheapest'); assert.ok(p.cheapestWeekly > w - 6, `gap at ${w}`) }
    assert.ok(p.cheapestWeekly <= p.weekly + 1e-9)
  }
})

test('no animal protein: beans and lentils step in, never twice in a meal', () => {
  const d = emptyData()
  d.excluded = animals(d)
  const p = C.makePlan(d)
  assert.ok(!p.error)
  p.slots.forEach((s) => { assert.ok(C.isLegume(s.protein.id)); assert.ok(!C.isLegume(s.carb.id)) })
})

test('eggs only still gives a full week', () => {
  const d = emptyData()
  d.excluded = animals(d).filter((id) => id !== 'p-huevo')
  const p = C.makePlan(d)
  assert.equal(p.uses['p-huevo'], 4)
})

test('excluded foods never appear in the week, swaps or price check', () => {
  const d = { ...emptyData(), excluded: ['v-tomate', 'p-pollo', 'c-arroz', 'p-lentejas'] }
  const p = C.makePlan(d)
  d.excluded.forEach((id) => assert.ok(!p.uses[id], id))
  C.ROLES.forEach((r) => swapOptions(d, p, 0, r).forEach((o) => assert.ok(!d.excluded.includes(o.food.id))))
})

test('a swap changes the total by the amount shown, and no swap breaks a limit', () => {
  const d = emptyData()
  const p = C.makePlan(d)
  p.slots.forEach((_, i) => C.ROLES.forEach((r) => swapOptions(d, p, i, r).forEach((o) => {
    const q = applySwaps({ ...d, swaps: { [swapKey(i, r)]: o.food.id } }, p)
    assert.equal(C.violations(q.slots), 0)
    near(q.weekly, o.ok ? o.weekly : p.weekly, 'swap total')
  })))
})

test('price rise: zero changes nothing, and the best swap keeps the limits', () => {
  const d = emptyData()
  const p = C.makePlan(d)
  near(C.priceShock(d, p, 'p-pollo', 0).newWeekly, p.weekly, 'zero')
  for (const f of d.foods) {
    const s = C.priceShock(d, p, f.id, 50)
    assert.ok(s.newWeekly >= p.weekly - 1e-9)
    if (s.swap) near(s.newWeekly - s.swap.saving, s.swap.afterWeekly, 'saving')
  }
})

test('missing groups give a clear message', () => {
  const d = emptyData()
  d.excluded = d.foods.filter((f) => f.group === 'veg').map((f) => f.id)
  assert.match(C.makePlan(d).error, /vegetable/)
})
