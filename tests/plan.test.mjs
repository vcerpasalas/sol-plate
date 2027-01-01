import assert from 'node:assert/strict'
import test from 'node:test'
import * as C from '../src/lib/calc.js'
import { emptyData, viewOf } from '../src/lib/data.js'
import { applySwaps, swapOptions, swapKey } from '../src/lib/meals.js'
import { WORDS, texts } from '../src/lib/i18n.js'

const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: got ${a}, want ${b}`)
const make = (patch = {}, food) => {
  const d = viewOf({ ...emptyData(), ...patch })
  return food === undefined ? d : { ...d, split: { ...d.split, food } }
}
const animals = make().foods.filter((f) => f.group === 'protein').map((f) => f.id)

test('a salary can be typed in any common way', () => {
  for (const s of ['2200', '2,200', '2.200', 'S/ 2,200', '2,200.00', '2200,00', ' 2 200 ']) assert.equal(C.parseMoney(s), 2200, s)
  assert.equal(C.parseMoney('12,345.5'), 12345.5)
  assert.ok(Number.isNaN(C.parseMoney('')))
  assert.ok(Number.isNaN(C.parseMoney('abc')))
})

test('the weekly budget is a share of the salary', () => {
  const b = C.budgetTotals({ salary: 2200, split: { food: 25 } })
  assert.equal(b.monthlyFood, 550)
  near(b.weeklyBudget, 550 / 4.33, 'week')
})

test('cost per meal follows the formula', () => {
  near(C.costPerMeal({ quarterG: 100, waste: 20, price: 16 }, 50), 4, '50%')
})

test('weeks respect limits, goals and totals in both countries', () => {
  for (const country of ['PE', 'US']) for (const mealsPerDay of [1, 2, 3]) for (const people of [1, 3]) for (let seed = 0; seed < 12; seed++) {
    const p = C.makePlan(make({ country, mealsPerDay, people }, 100), seed)
    const at = `${country}/${mealsPerDay}/${people}/${seed}`
    assert.equal(p.slots.length, 7 * mealsPerDay)
    assert.equal(C.violations(p.slots), 0, at)
    p.goals.forEach((g) => assert.ok(g.met, `${g.id} ${at}: ${g.value}`))
    near(p.weekly, p.shopping.total, 'total')
    near(C.spendByGroup(p.shopping).reduce((a, g) => a + g.cost, 0), p.weekly, 'groups')
  }
})

test('the shopping list is short and buys enough', () => {
  const p = C.makePlan(make())
  assert.ok(p.shopping.rows.length <= 17, `${p.shopping.rows.length} items`)
  p.shopping.rows.forEach((r) => assert.ok(r.units * r.unit.grams >= r.grams - r.unit.grams * 0.1 - 1e-9, r.food.id))
})

test('the chosen week fits whenever one can fit', () => {
  for (let food = 2; food <= 40; food++) {
    const p = C.makePlan(make({}, food))
    assert.equal(p.covered, p.weekly <= p.weeklyBudget)
    if (!p.covered) { near(p.weekly, p.cheapestWeekly, 'cheapest'); assert.ok(p.weeklyBudget < p.cheapestWeekly) }
  }
})

test('without animal protein, beans and lentils step in and never repeat in a meal', () => {
  C.makePlan(make({ excluded: animals })).slots.forEach((s) => {
    assert.ok(C.isLegume(s.protein.id))
    assert.ok(!C.isLegume(s.carb.id))
  })
})

test('excluded foods never appear in the week or the swaps', () => {
  const d = make({ excluded: ['v-tomate', 'p-pollo', 'c-arroz', 'p-lentejas'] })
  const p = C.makePlan(d)
  d.excluded.forEach((id) => assert.ok(!p.uses[id], id))
  C.ROLES.forEach((r) => swapOptions(d, p, 0, r).forEach((o) => assert.ok(!d.excluded.includes(o.food.id))))
})

test('a swap changes the total by the amount shown and never breaks a limit', () => {
  const d = make()
  const p = C.makePlan(d)
  p.slots.forEach((_, i) => C.ROLES.forEach((r) => swapOptions(d, p, i, r).forEach((o) => {
    const q = applySwaps({ ...d, swaps: { [swapKey(i, r)]: o.food.id } }, p)
    assert.equal(C.violations(q.slots), 0)
    near(q.weekly, o.ok ? o.weekly : p.weekly, 'swap total')
  })))
})

test('a price rise suggests a swap only when there is a rise', () => {
  const d = make()
  const p = C.makePlan(d)
  for (const f of d.foods) {
    const none = C.priceShock(d, p, f.id, 0)
    near(none.newWeekly, p.weekly, 'zero')
    assert.equal(none.swap, null)
    const s = C.priceShock(d, p, f.id, 50)
    if (s.swap) near(s.newWeekly - s.swap.saving, s.swap.afterWeekly, 'saving')
  }
})

test('English and Spanish have the same texts, and every food has a name', () => {
  const keys = (o, at = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${at}${k}.`) : [`${at}${k}:${typeof v}`]))
  assert.deepEqual(keys(WORDS.es), keys(WORDS.en))
  for (const lang of ['en', 'es']) for (const country of ['PE', 'US']) make().foods.forEach((f) => assert.ok(texts(lang, country).name(f)))
})

test('amounts read the way food is sold', () => {
  const pe = texts('es', 'PE')
  const us = texts('en', 'US')
  const kg = (units) => pe.amount({ units, unit: { kind: 'kg', grams: 250 } })
  assert.deepEqual([kg(1), kg(3), kg(4), kg(6)], ['¼ kg', '¾ kg', '1 kg', '1 ½ kg'])
  assert.equal(us.amount({ units: 3, unit: { kind: 'lb', grams: 226.8 } }), '1 ½ lb')
  assert.equal(pe.amount({ units: 1, unit: { kind: 'egg', grams: 60 } }), '1 huevo')
  assert.equal(pe.money(1234.5), 'S/\u00a01,234.50')
  assert.equal(us.money(1234.5), '$1,234.50')
})
