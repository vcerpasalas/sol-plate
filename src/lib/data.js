// Foods, starting values for each country, and saved data.

// Quarter-plate grams are for one person. Carbohydrates are raw weight.
// PE and US are estimated prices per kilo, in soles and US dollars. They are starting points, not market data.
const FOODS = [
  ['v-zanahoria', 'veg', 100, 10, 3.5, 2.4],
  ['v-zapallo', 'veg', 100, 30, 3, 3.3],
  ['v-espinaca', 'veg', 80, 25, 7, 8.8],
  ['v-tomate', 'veg', 80, 5, 5, 4.4],
  ['v-cebolla', 'veg', 50, 10, 3.5, 2.6],
  ['v-brocoli', 'veg', 100, 30, 9, 5],
  ['v-vainita', 'veg', 100, 10, 6, 5.5],
  ['v-repollo', 'veg', 100, 15, 3, 2],
  ['p-huevo', 'protein', 100, 10, 12, 5.5],
  ['p-pollo', 'protein', 100, 10, 16, 8],
  ['p-caballa', 'protein', 100, 0, 24, 9.5],
  ['p-higado', 'protein', 100, 10, 12, 7],
  ['p-carne', 'protein', 100, 10, 28, 13],
  ['p-bonito', 'protein', 100, 15, 18, 15],
  ['p-cerdo', 'protein', 100, 10, 22, 9],
  ['p-pavita', 'protein', 100, 10, 20, 11],
  // Beans and lentils take the place of rice or potato on the plate.
  ['p-lentejas', 'carb', 60, 3, 7, 4],
  ['p-frijoles', 'carb', 60, 3, 8, 4],
  ['c-arroz', 'carb', 50, 0, 4.5, 2.2],
  ['c-papa', 'carb', 120, 15, 3, 2.2],
  ['c-camote', 'carb', 120, 20, 3.5, 2.8],
  ['c-quinua', 'carb', 45, 0, 12, 9],
  ['c-fideos', 'carb', 50, 0, 5.5, 3],
  ['c-choclo', 'carb', 120, 40, 6, 3.5],
  ['c-yuca', 'carb', 120, 30, 3, 4],
].map(([id, group, quarterG, waste, PE, US]) => ({ id, group, quarterG, waste, start: { PE, US } }))

export const COUNTRIES = {
  PE: { symbol: 'S/', space: '\u00a0', unit: 'kg', gramsPerUnit: 1000 },
  US: { symbol: '$', space: '', unit: 'lb', gramsPerUnit: 453.6 },
}
export const DEFAULT_PLATE = { veg: 50, protein: 25, carb: 25 }
export const SPLIT_KEYS = ['food', 'home', 'transport', 'savings']
export const MAX_FOOD_SHARE = 60

// Example amounts, so the first screen already shows an answer. salarySet turns true once the person types their own.
const startMoney = () => ({
  PE: { salary: 2000, salarySet: false, split: { food: 25, home: 35, transport: 20, savings: 20 } },
  US: { salary: 3000, salarySet: false, split: { food: 15, home: 45, transport: 20, savings: 20 } },
})

export function emptyData() {
  return {
    version: 2,
    lang: 'en',
    country: 'PE',
    money: startMoney(),
    prices: { PE: {}, US: {} }, // only the prices the person changed, per kilo
    portions: {}, // only the grams or waste the person changed
    people: 1,
    mealsPerDay: 2,
    plate: { ...DEFAULT_PLATE },
    excluded: [],
    swaps: {},
    ticks: {},
    planSeed: 0,
    setupDone: false,
    tourDone: false,
  }
}

// Saved data plus what the calculations need for the chosen country.
export function viewOf(d) {
  const { salary, salarySet, split } = d.money[d.country]
  const own = d.prices[d.country]
  const foods = FOODS.map(({ start, ...f }) => ({ ...f, ...d.portions[f.id], price: own[f.id] ?? start[d.country], sample: own[f.id] === undefined }))
  return { ...d, salary, salarySet, split, foods }
}

const KEY = 'solplate.v2'
const OLD_KEY = 'solplate.v1'

// Keeps what people saved in the first version.
function fromV1(old) {
  const d = emptyData()
  const num = (v) => Number(String(v ?? '').replace(',', '.')) || 0
  const income = (old.incomes || []).reduce((a, i) => a + num(i.amount), 0)
  const monthly = num(old.foodBudget) || num(old.weeklyBudget) * 4.33
  if (income >= 100) {
    d.money.PE.salary = income
    d.money.PE.salarySet = true
    if (monthly > 0) d.money.PE.split.food = Math.min(MAX_FOOD_SHARE, Math.max(5, Math.round((monthly / income) * 100)))
  }
  for (const f of old.foods || []) if (!f.sample && f.price > 0) d.prices.PE[f.id] = f.price
  for (const k of ['people', 'mealsPerDay', 'plate', 'excluded', 'planSeed']) if (old[k] != null) d[k] = old[k]
  return d
}

export function loadData() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw)
      if (d?.version === 2) return { ...emptyData(), ...d }
    }
    const old = JSON.parse(localStorage.getItem(OLD_KEY) || 'null')
    return old?.incomes ? fromV1(old) : null
  } catch {
    return null
  }
}

export function saveData(d) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d))
  } catch {
    /* private mode: the app still works, it just does not remember */
  }
}

export function clearData() {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(OLD_KEY)
  } catch {
    /* ignore */
  }
}
