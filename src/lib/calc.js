// Pure calculations for SolPlate. No React, no storage: easy to test.

export const WEEKS_PER_MONTH = 4.33
export const VEG_PER_MEAL = 2
export const ONION_ID = 'v-cebolla'
export const LIMITS = { protein: 4, canned: 2, red: 1, legumes: 3 }
export const GOALS = { fish: 2, legumes: 2, colors: 3 }
export const GROUPS = ['veg', 'protein', 'carb']
export const GROUP_LABEL = { veg: 'Vegetables', protein: 'Protein', carb: 'Carbohydrates' }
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

export const toNum = (v) => {
  if (typeof v === 'number') return v
  if (v === '' || v == null) return NaN
  return parseFloat(String(v).replace(',', '.'))
}

// The weekly main-meal budget comes from the monthly food budget when there is one,
// and from the weekly amount chosen on the first screen when there is not.
export function budgetTotals(data) {
  const income = data.incomes.reduce((a, i) => a + (toNum(i.amount) || 0), 0)
  const fixed = data.fixed.reduce((a, i) => a + (toNum(i.amount) || 0), 0)
  const foodBudget = toNum(data.foodBudget) || 0
  const breakfastSnacks = toNum(data.breakfastSnacks) || 0
  const fromMonthly = foodBudget > 0
  const weeklyBudget = fromMonthly ? (foodBudget - breakfastSnacks) / WEEKS_PER_MONTH : toNum(data.weeklyBudget) || 0
  const mainMonthly = weeklyBudget * WEEKS_PER_MONTH
  const spend = fromMonthly ? foodBudget : mainMonthly
  return {
    income, fixed, leftover: income - fixed, foodBudget, breakfastSnacks, fromMonthly,
    mainMonthly, weeklyBudget, foodShare: income > 0 ? spend / income : 0,
  }
}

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

// The weekly variety goals, with what this week reaches.
export function weekGoals(slots, mealsPerDay) {
  const fish = countRole(slots, 'protein', (id) => FISH.has(id))
  const red = countRole(slots, 'protein', (id) => RED.has(id))
  const legumes = legumeMeals(slots)
  const target = Math.min(GOALS.colors, mealsPerDay * VEG_PER_MEAL)
  const days = [0, 1, 2, 3, 4, 5, 6].filter((d) => colorsOfDay(slots, d, mealsPerDay).length >= target).length
  return [
    { id: 'fish', label: 'Fish', goal: `at least ${GOALS.fish} meals`, value: `${fish}`, met: fish >= GOALS.fish },
    { id: 'legumes', label: 'Beans or lentils', goal: `at least ${GOALS.legumes} meals`, value: `${legumes}`, met: legumes >= GOALS.legumes },
    { id: 'red', label: 'Red meat', goal: `${LIMITS.red} meal at most`, value: `${red}`, met: red <= LIMITS.red },
    { id: 'colors', label: `${target} vegetable colors a day`, goal: 'every day', value: `${days} of 7 days`, met: days === 7 },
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

// Build one week, meal by meal. costWeight 0 looks only for variety; a very large one looks only for low cost.
export function buildPlan(data, costWeight = 0, seed = 0, useGoals = true) {
  const M = data.mealsPerDay
  const N = 7 * M
  const pool = poolsFor(data)
  const firsts = pool.veg.filter((f) => f.id !== ONION_ID)
  if (!firsts.length || pool.veg.length < VEG_PER_MEAL) {
    return { error: 'Each meal needs two different vegetables, and onion can only be the second one. Remove an exclusion to add a vegetable.' }
  }
  if (!pool.animal.length && !pool.legumes.length) {
    return { error: 'There is no protein left to plan with. Remove an exclusion or check your food list.' }
  }
  const plainCarbs = pool.carb.filter((f) => !isLegume(f.id))
  if (!pool.carb.length || (!plainCarbs.length && !pool.animal.length)) {
    return { error: 'There is no carbohydrate left to plan with. Remove an exclusion or check your food list.' }
  }

  const fishSlots = useGoals ? [1 * M, 4 * M + (M - 1)] : []
  const legumeSlots = useGoals ? [M - 1, 3 * M] : []
  const uses = {}
  const last = {} // the last day each food was used
  let red = 0
  let canned = 0
  let legumeCarbs = 0
  const slots = []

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
    const protein = pick(proteins, score('protein'))

    let carbs = isLegume(protein.id) || legumeCarbs >= LIMITS.legumes ? plainCarbs : pool.carb
    if (legumeSlots.includes(s) && carbs !== plainCarbs && pool.legumes.length) carbs = pool.legumes
    if (!carbs.length) carbs = pool.carb
    const carb = pick(carbs, score('carb'))

    const today = new Set(colorsOfDay(slots, day, M))
    const colorBonus = (f) => (costWeight > 50 || today.has(VEG_COLOR[f.id]) ? 0 : -14)
    const veg = pick(firsts, (f) => score('veg')(f) + colorBonus(f))
    today.add(VEG_COLOR[veg.id])
    const veg2 = pick(pool.veg.filter((f) => f.id !== veg.id), (f) => score('veg2')(f) + colorBonus(f))

    for (const f of [veg, veg2, protein, carb]) { uses[f.id] = (uses[f.id] || 0) + 1; last[f.id] = day }
    if (RED.has(protein.id)) red++
    if (CANNED.has(protein.id)) canned++
    if (isLegume(carb.id)) legumeCarbs++
    slots.push(priceSlot(data, { veg, veg2, protein, carb }))
  }
  return summarize(data, slots)
}

// Week totals from a list of meals.
export function summarize(data, slots) {
  const perPerson = slots.reduce((a, s) => a + s.total, 0)
  return { slots, perPerson, weekly: perPerson * data.people }
}

// Adds everything the screens need: gap, uses, shopping list and goals.
export function finishPlan(data, plan, weeklyBudget) {
  return {
    ...plan,
    weeklyBudget,
    gap: plan.weekly - weeklyBudget, // positive = over budget
    covered: plan.weekly <= weeklyBudget,
    uses: countUses(plan.slots),
    shopping: shoppingList(plan, data),
    goals: weekGoals(plan.slots, data.mealsPerDay),
  }
}

// The most varied week that fits the budget; if none fits, the lowest-cost one.
export const COST_WEIGHTS = [0, 1, 2, 4, 8, 16, 40, 120, 600]
const LOWEST_COST = 1e6
// The lowest-cost week lists the same meals in a row. Same meals and cost, spread across the days.
const spread = (p) => {
  const n = p.slots.length
  const step = [5, 4, 3].find((k) => n % k !== 0 && (k !== 4 || n % 2 !== 0)) || 1
  return { ...p, slots: p.slots.map((_, i) => p.slots[(i * step) % n]) }
}
export function makePlan(data, seed = 0) {
  const { weeklyBudget } = budgetTotals(data)
  const varied = buildPlan(data, 0, seed)
  if (varied.error) return { ...varied, weeklyBudget }
  const cheapest = spread(buildPlan(data, LOWEST_COST, seed, false))
  let chosen = null
  for (const w of COST_WEIGHTS) {
    const p = w === 0 ? varied : buildPlan(data, w, seed)
    if (p.weekly <= weeklyBudget) { chosen = p; break }
  }
  const usingCheapest = !chosen
  return finishPlan(data, { ...(chosen || cheapest), cheapestWeekly: cheapest.weekly, variedWeekly: varied.weekly, usingCheapest }, weeklyBudget)
}

export function shoppingList(plan, data) {
  const acc = new Map()
  for (const s of plan.slots) {
    for (const r of ROLES) {
      const f = s[r]
      const row = acc.get(f.id) || { food: f, uses: 0, grams: 0, cost: 0 }
      const grams = gramsPerMeal(f, shareOf(data, GROUP_OF[r])) * data.people
      row.uses++
      row.grams += grams
      row.cost += (grams * f.price) / 1000
      acc.set(f.id, row)
    }
  }
  const rows = data.foods.filter((f) => acc.has(f.id)).map((f) => acc.get(f.id))
  return { rows, total: rows.reduce((a, r) => a + r.cost, 0) }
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
  if (uses > 0) {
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

export const fmtS = (n) => {
  if (!Number.isFinite(n)) return 'S/ –'
  return 'S/ ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
export const fmtG = (g) => (g >= 1000 ? (g / 1000).toFixed(2).replace(/\.?0+$/, '') + ' kg' : Math.round(g) + ' g')
export const fmtPct = (x) => Math.round(x * 100) + '%'
