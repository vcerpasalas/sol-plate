// Pure calculations for SolPlate. No React, no storage: easy to test.

export const WEEKS_PER_MONTH = 4.33
export const VEG_PER_MEAL = 2
export const ONION_ID = 'v-cebolla'
export const LIMITS = { protein: 4, canned: 2, red: 1, legumes: 3 }
export const GOALS = { fish: 2, legumes: 2, colors: 3 }
export const GROUPS = ['veg', 'protein', 'carb']
export const ROLES = ['veg', 'veg2', 'protein', 'carb']
export const GROUP_OF = { veg: 'veg', veg2: 'veg', protein: 'protein', carb: 'carb' }

// What each food counts as for the weekly variety goals.
const FISH = new Set(['p-bonito', 'p-caballa'])
const CANNED = new Set(['p-caballa'])
const RED = new Set(['p-higado', 'p-carne'])
const LEGUMES = new Set(['p-lentejas', 'p-frijoles'])
export const isLegume = (id) => LEGUMES.has(id)
export const VEG_COLOR = {
  'v-zanahoria': 'orange', 'v-zapallo': 'orange', 'v-espinaca': 'green', 'v-brocoli': 'green',
  'v-vainita': 'green', 'v-tomate': 'red', 'v-cebolla': 'purple', 'v-repollo': 'white',
}

// Reads an amount typed by a person: "2200", "2,200", "2.200", "S/ 2,200.50" and "2200,50" all work.
export function parseMoney(text) {
  const t = String(text ?? '').replace(/[^\d.,]/g, '')
  if (!/\d/.test(t)) return NaN
  const dec = t.match(/[.,](\d{1,2})$/)
  const whole = (dec ? t.slice(0, -dec[0].length) : t).replace(/[.,]/g, '') || '0'
  return Number(whole + (dec ? '.' + dec[1] : ''))
}

// What the salary leaves for main meals. data.split holds percentages of the salary.
export function budgetTotals(data) {
  const salary = data.salary > 0 ? data.salary : 0
  const monthlyFood = (salary * data.split.food) / 100
  return { salary, monthlyFood, weeklyBudget: monthlyFood / WEEKS_PER_MONTH }
}

// How each food is sold: eggs by unit, mackerel by can, the rest by weight.
const DRY = new Set(['c-arroz', 'c-quinua', 'c-fideos', 'p-lentejas', 'p-frijoles'])
export const LB = 453.6
export function buyUnit(food, country) {
  if (food.id === 'p-huevo') return { kind: 'egg', grams: 60 }
  if (food.id === 'p-caballa') return { kind: 'can', grams: 170 }
  if (country === 'US') return { kind: 'lb', grams: DRY.has(food.id) ? LB : LB / 2 }
  return { kind: 'kg', grams: 250 }
}
// Units to buy. Up to a tenth of a unit short is fine: nobody buys another quarter kilo for 20 grams.
export const unitsToBuy = (grams, unit) => Math.max(1, Math.ceil(grams / unit.grams - 0.1))

// Plate share (%) one food takes. Two different vegetables share the vegetable share equally.
export function shareOf(data, group) {
  return group === 'veg' ? data.plate.veg / VEG_PER_MEAL : data.plate[group]
}

// Raw grams to buy for one person's meal, for a plate share (%).
export function gramsPerMeal(food, pct) {
  return (food.quarterG * (pct / 25)) / (1 - food.waste / 100)
}

// Quarter-plate grams x (plate % / 25) / (1 - waste) x price per kg / 1000
export function costPerMeal(food, pct) {
  return (gramsPerMeal(food, pct) * food.price) / 1000
}

export const foodCost = (data, food, role) => costPerMeal(food, shareOf(data, GROUP_OF[role]))

// A meal with its costs filled in.
export function priceSlot(data, s) {
  const cost = {
    veg: foodCost(data, s.veg, 'veg') + foodCost(data, s.veg2, 'veg2'),
    protein: foodCost(data, s.protein, 'protein'),
    carb: foodCost(data, s.carb, 'carb'),
  }
  return { ...s, cost, total: cost.veg + cost.protein + cost.carb }
}

export function countUses(slots) {
  const uses = {}
  for (const s of slots) for (const r of ROLES) uses[s[r].id] = (uses[s[r].id] || 0) + 1
  return uses
}

const countRole = (slots, role, test) => slots.filter((s) => test(s[role].id)).length
const legumeMeals = (slots) => slots.filter((s) => isLegume(s.carb.id) || isLegume(s.protein.id)).length

export function colorsOfDay(slots, day, mealsPerDay) {
  const set = new Set()
  for (const s of slots.slice(day * mealsPerDay, (day + 1) * mealsPerDay)) {
    for (const v of [s.veg, s.veg2]) if (VEG_COLOR[v.id]) set.add(VEG_COLOR[v.id])
  }
  return [...set]
}

// How many times a week breaks a limit. Zero means every limit holds.
export function violations(slots) {
  let n = 0
  const p = {}
  for (const s of slots) {
    if (s.veg.id === s.veg2.id) n++
    if (s.veg.id === ONION_ID) n++
    if (isLegume(s.protein.id) && isLegume(s.carb.id)) n++
    if (!isLegume(s.protein.id)) p[s.protein.id] = (p[s.protein.id] || 0) + 1
  }
  const over = (count, max) => Math.max(0, count - max)
  for (const c of Object.values(p)) n += over(c, LIMITS.protein)
  n += over(countRole(slots, 'protein', (id) => CANNED.has(id)), LIMITS.canned)
  n += over(countRole(slots, 'protein', (id) => RED.has(id)), LIMITS.red)
  n += over(countRole(slots, 'carb', isLegume), LIMITS.legumes)
  return n
}

// The weekly variety goals, with what this week reaches. The screens add the words.
export function weekGoals(slots, mealsPerDay) {
  const fish = countRole(slots, 'protein', (id) => FISH.has(id))
  const red = countRole(slots, 'protein', (id) => RED.has(id))
  const legumes = legumeMeals(slots)
  const target = Math.min(GOALS.colors, mealsPerDay * VEG_PER_MEAL)
  const days = [0, 1, 2, 3, 4, 5, 6].filter((d) => colorsOfDay(slots, d, mealsPerDay).length >= target).length
  return [
    { id: 'fish', value: fish, goal: GOALS.fish, met: fish >= GOALS.fish },
    { id: 'legumes', value: legumes, goal: GOALS.legumes, met: legumes >= GOALS.legumes },
    { id: 'red', value: red, goal: LIMITS.red, met: red <= LIMITS.red },
    { id: 'colors', value: days, goal: target, met: days === 7 },
  ]
}

// Small repeatable number between 0 and 1, so "Try another mix" gives a different but stable week.
const jitter = (id, seed, s) => {
  let h = seed * 7919 + s * 104729
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 1000003
  return (h % 1000) / 1000
}

function poolsFor(data) {
  const allowed = data.foods.filter((f) => !data.excluded.includes(f.id))
  return {
    veg: allowed.filter((f) => f.group === 'veg'),
    animal: allowed.filter((f) => f.group === 'protein'),
    legumes: allowed.filter((f) => isLegume(f.id)),
    carb: allowed.filter((f) => f.group === 'carb'),
  }
}

const pick = (list, score) => {
  let best = null
  let bestScore = Infinity
  for (const x of list) {
    const v = score(x)
    if (v < bestScore) { best = x; bestScore = v }
  }
  return best
}

// The most different foods to buy in a week, so the list stays short. Limits and goals can still add one.
const BASKET = { veg: 6, protein: 5, carb: 5 }

// Build one week, meal by meal. costWeight 0 looks only for variety; a very large one looks only for low cost.
export function buildPlan(data, costWeight = 0, seed = 0, useGoals = true) {
  const M = data.mealsPerDay
  const N = 7 * M
  const pool = poolsFor(data)
  const firsts = pool.veg.filter((f) => f.id !== ONION_ID)
  if (!firsts.length || pool.veg.length < VEG_PER_MEAL) {
    return { error: 'veg' }
  }
  if (!pool.animal.length && !pool.legumes.length) {
    return { error: 'protein' }
  }
  const plainCarbs = pool.carb.filter((f) => !isLegume(f.id))
  if (!pool.carb.length || (!plainCarbs.length && !pool.animal.length)) {
    return { error: 'carb' }
  }

  const fishSlots = useGoals ? [1 * M, 4 * M + (M - 1)] : []
  const legumeSlots = useGoals ? [M - 1, 3 * M] : []
  const uses = {}
  const last = {} // the last day each food was used
  let red = 0
  let canned = 0
  let legumeCarbs = 0
  const slots = []
  const basket = { veg: new Set(), protein: new Set(), carb: new Set() }
  const keepShort = (list, group) => {
    if (basket[group].size < BASKET[group]) return list
    const known = list.filter((f) => basket[group].has(f.id))
    return known.length ? known : list
  }

  for (let s = 0; s < N; s++) {
    const day = Math.floor(s / M)
    const repeat = (f) => {
      const gap = last[f.id] === undefined ? 9 : day - last[f.id]
      return (uses[f.id] || 0) * 3 + (gap === 0 ? 40 : gap === 1 ? 6 : 0) + jitter(f.id, seed, s) * 2
    }
    const score = (role) => (f) => repeat(f) + costWeight * foodCost(data, f, role)

    let proteins = pool.animal.filter((f) =>
      (uses[f.id] || 0) < LIMITS.protein && !(RED.has(f.id) && red >= LIMITS.red) && !(CANNED.has(f.id) && canned >= LIMITS.canned))
    if (fishSlots.includes(s)) {
      const fish = proteins.filter((f) => FISH.has(f.id))
      if (fish.length) proteins = fish
    }
    // Too few animal proteins allowed: beans and lentils step in. With none of those, a limit has to give.
    if (!proteins.length) proteins = pool.legumes.length && plainCarbs.length ? pool.legumes : pool.animal
    const protein = pick(keepShort(proteins, 'protein'), score('protein'))

    let carbs = isLegume(protein.id) || legumeCarbs >= LIMITS.legumes ? plainCarbs : pool.carb
    if (legumeSlots.includes(s) && carbs !== plainCarbs && pool.legumes.length) carbs = pool.legumes
    if (!carbs.length) carbs = pool.carb
    const carb = pick(keepShort(carbs, 'carb'), score('carb'))

    const today = new Set(colorsOfDay(slots, day, M))
    const colorBonus = (f) => (costWeight > 50 || today.has(VEG_COLOR[f.id]) ? 0 : -14)
    const veg = pick(keepShort(firsts, 'veg'), (f) => score('veg')(f) + colorBonus(f))
    today.add(VEG_COLOR[veg.id])
    basket.veg.add(veg.id)
    const veg2 = pick(keepShort(pool.veg.filter((f) => f.id !== veg.id), 'veg'), (f) => score('veg2')(f) + colorBonus(f))

    for (const f of [veg, veg2, protein, carb]) { uses[f.id] = (uses[f.id] || 0) + 1; last[f.id] = day }
    basket.veg.add(veg2.id)
    basket.protein.add(protein.id)
    basket.carb.add(carb.id)
    if (RED.has(protein.id)) red++
    if (CANNED.has(protein.id)) canned++
    if (isLegume(carb.id)) legumeCarbs++
    slots.push(priceSlot(data, { veg, veg2, protein, carb }))
  }
  return summarize(data, slots)
}

// Week totals from a list of meals. The weekly cost is what you pay at the market, in amounts that are really sold.
export function summarize(data, slots) {
  return { slots, weekly: shoppingList(data, slots).total }
}

// Adds everything the screens need: gap, uses, shopping list and goals.
export function finishPlan(data, plan, weeklyBudget) {
  return {
    ...plan,
    weeklyBudget,
    gap: plan.weekly - weeklyBudget, // positive = over budget
    covered: plan.weekly <= weeklyBudget,
    uses: countUses(plan.slots),
    shopping: shoppingList(data, plan.slots),
    goals: weekGoals(plan.slots, data.mealsPerDay),
  }
}

// The lowest-cost week lists the same meals in a row. Same meals and cost, spread across the days.
const spread = (p) => {
  const n = p.slots.length
  const step = [5, 4, 3].find((k) => n % k !== 0 && (k !== 4 || n % 2 !== 0)) || 1
  return { ...p, slots: p.slots.map((_, i) => p.slots[(i * step) % n]) }
}

// The most varied week that fits the budget; if none fits, the lowest-cost one.
// Each cost weight is tried with a few mixes, keeping the cheapest one that reaches the most goals.
export const COST_WEIGHTS = [0, 1, 2, 4, 8, 16, 40, 120, 600]
const LOWEST_COST = 1e6
const MIXES = [0, 101, 202, 303]
export function makePlan(data, seed = 0) {
  const { weeklyBudget } = budgetTotals(data)
  const first = buildPlan(data, 0, seed)
  if (first.error) return { ...first, weeklyBudget }
  const missed = (p) => weekGoals(p.slots, data.mealsPerDay).filter((g) => !g.met).length
  const unit = data.country === 'US' ? 3 : 1 // dollars weigh more than soles
  const steps = COST_WEIGHTS.map((w) =>
    MIXES.map((m) => buildPlan(data, w * unit, seed + m)).sort((a, b) => missed(a) - missed(b) || violations(a.slots) - violations(b.slots) || a.weekly - b.weekly))
  const all = [...steps.flat(), spread(buildPlan(data, LOWEST_COST, seed, false))]
  const cheapest = all.reduce((a, p) => (p.weekly < a.weekly ? p : a))
  const chosen = steps.flat().find((p) => p.weekly <= weeklyBudget)
  return finishPlan(data, { ...(chosen || cheapest), cheapestWeekly: cheapest.weekly, usingCheapest: !chosen }, weeklyBudget)
}

// Everything to buy for the week. grams is what the meals use; units and cost are what you pay for.
export function shoppingList(data, slots) {
  const acc = new Map()
  for (const s of slots) {
    for (const r of ROLES) {
      const f = s[r]
      const row = acc.get(f.id) || { food: f, uses: 0, grams: 0 }
      row.uses++
      row.grams += gramsPerMeal(f, shareOf(data, GROUP_OF[r])) * data.people
      acc.set(f.id, row)
    }
  }
  const rows = data.foods.filter((f) => acc.has(f.id)).map((f) => {
    const row = acc.get(f.id)
    const unit = buyUnit(row.food, data.country)
    const units = unitsToBuy(row.grams, unit)
    return { ...row, unit, units, cost: (units * unit.grams * row.food.price) / 1000 }
  })
  return { rows, total: rows.reduce((a, r) => a + r.cost, 0) }
}

// Where the food money goes, by part of the plate.
export function spendByGroup(shopping) {
  return GROUPS.map((group) => {
    const cost = shopping.rows.filter((r) => r.food.group === group).reduce((a, r) => a + r.cost, 0)
    return { group, cost, share: shopping.total > 0 ? cost / shopping.total : 0 }
  })
}

// Replace one food with another in every meal of the week.
const replaceFood = (data, slots, id, food) =>
  slots.map((s) => {
    const next = { ...s }
    for (const r of ROLES) if (s[r].id === id) next[r] = food
    return priceSlot(data, next)
  })

// Price shock: raise one food's price by pct% and see the new weekly total and the best swap within the limits.
export function priceShock(data, plan, foodId, pct) {
  const food = data.foods.find((f) => f.id === foodId)
  if (!food) return null
  const uses = plan.uses?.[foodId] || 0
  const shocked = replaceFood(data, plan.slots, foodId, { ...food, price: food.price * (1 + pct / 100) })
  const newWeekly = summarize(data, shocked).weekly
  let swap = null
  if (uses > 0 && pct > 0) {
    const limit = violations(plan.slots)
    for (const a of data.foods) {
      if (a.group !== food.group || a.id === foodId || data.excluded.includes(a.id)) continue
      const next = replaceFood(data, plan.slots, foodId, a)
      if (violations(next) > limit) continue
      const afterWeekly = summarize(data, next).weekly
      if (afterWeekly < newWeekly - 0.005 && (!swap || afterWeekly < swap.afterWeekly)) {
        swap = { to: a, saving: newWeekly - afterWeekly, afterWeekly }
      }
    }
  }
  return { food, uses, newWeekly, swap, extra: newWeekly - plan.weekly }
}
