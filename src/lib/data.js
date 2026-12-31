// Starting values, sample user, and localStorage helpers.

// English names for the Peruvian foods above. Shown first, with the Spanish name smaller.
export const EN_NAME = {
  'v-zanahoria': 'Carrot', 'v-zapallo': 'Pumpkin', 'v-espinaca': 'Spinach', 'v-tomate': 'Tomato',
  'v-cebolla': 'Onion', 'v-brocoli': 'Broccoli', 'v-vainita': 'Green beans', 'v-repollo': 'Cabbage',
  'p-huevo': 'Egg', 'p-pollo': 'Chicken breast', 'p-caballa': 'Canned mackerel', 'p-lentejas': 'Lentils (dried)',
  'p-frijoles': 'Beans (dried)', 'p-higado': 'Beef liver', 'p-carne': 'Ground beef',
  'p-bonito': 'Fresh bonito', 'p-cerdo': 'Lean pork', 'p-pavita': 'Turkey',
  'c-arroz': 'Rice', 'c-papa': 'Potato', 'c-camote': 'Sweet potato', 'c-quinua': 'Quinoa',
  'c-fideos': 'Noodles', 'c-choclo': 'Corn on the cob', 'c-yuca': 'Cassava',
}

// Plain-text label, e.g. "Carrot · zanahoria", for dropdowns and chips. Falls back to the saved name.
export const foodLabel = (f) => {
  const { en, es } = foodParts(f)
  return es ? `${en} · ${es}` : en
}

// English first, Peruvian name second. The app shows the second one smaller.
export const foodParts = (f) => {
  const en = EN_NAME[f.id]
  if (!en) return { en: f.name, es: '' }
  return { en, es: f.name.charAt(0).toLowerCase() + f.name.slice(1) }
}

export const STORAGE_KEY = 'solplate.v1'

// Sample values, replace with your own. Quarter-plate grams are per person; carbs are raw weight.
export const DEFAULT_FOODS = [
  // Vegetables
  { id: 'v-zanahoria', group: 'veg', name: 'Zanahoria', price: 3.5, quarterG: 100, waste: 10 },
  { id: 'v-zapallo', group: 'veg', name: 'Zapallo', price: 3.0, quarterG: 100, waste: 30 },
  { id: 'v-espinaca', group: 'veg', name: 'Espinaca', price: 7.0, quarterG: 80, waste: 25 },
  { id: 'v-tomate', group: 'veg', name: 'Tomate', price: 5.0, quarterG: 80, waste: 5 },
  { id: 'v-cebolla', group: 'veg', name: 'Cebolla', price: 3.5, quarterG: 50, waste: 10 },
  { id: 'v-brocoli', group: 'veg', name: 'Brócoli', price: 9.0, quarterG: 100, waste: 30 },
  { id: 'v-vainita', group: 'veg', name: 'Vainita', price: 6.0, quarterG: 100, waste: 10 },
  { id: 'v-repollo', group: 'veg', name: 'Repollo', price: 3.0, quarterG: 100, waste: 15 },
  // Proteins
  { id: 'p-huevo', group: 'protein', name: 'Huevo', price: 12.0, quarterG: 100, waste: 10 },
  { id: 'p-pollo', group: 'protein', name: 'Pollo (pechuga)', price: 16.0, quarterG: 100, waste: 10 },
  { id: 'p-caballa', group: 'protein', name: 'Caballa en lata', price: 24.0, quarterG: 100, waste: 0 },
  { id: 'p-higado', group: 'protein', name: 'Hígado de res', price: 12.0, quarterG: 100, waste: 10 },
  { id: 'p-carne', group: 'protein', name: 'Carne molida de res', price: 28.0, quarterG: 100, waste: 10 },
  { id: 'p-bonito', group: 'protein', name: 'Bonito fresco', price: 18.0, quarterG: 100, waste: 15 },
  { id: 'p-cerdo', group: 'protein', name: 'Cerdo magro', price: 22.0, quarterG: 100, waste: 10 },
  { id: 'p-pavita', group: 'protein', name: 'Pavita', price: 20.0, quarterG: 100, waste: 10 },
  // Carbohydrates (raw weight). Beans and lentils take this place on the plate, instead of rice or potato.
  { id: 'p-lentejas', group: 'carb', name: 'Lentejas (secas)', price: 7.0, quarterG: 60, waste: 3 },
  { id: 'p-frijoles', group: 'carb', name: 'Frijoles (secos)', price: 8.0, quarterG: 60, waste: 3 },
  { id: 'c-arroz', group: 'carb', name: 'Arroz', price: 4.5, quarterG: 50, waste: 0 },
  { id: 'c-papa', group: 'carb', name: 'Papa', price: 3.0, quarterG: 120, waste: 15 },
  { id: 'c-camote', group: 'carb', name: 'Camote', price: 3.5, quarterG: 120, waste: 20 },
  { id: 'c-quinua', group: 'carb', name: 'Quinua', price: 12.0, quarterG: 45, waste: 0 },
  { id: 'c-fideos', group: 'carb', name: 'Fideos', price: 5.5, quarterG: 50, waste: 0 },
  { id: 'c-choclo', group: 'carb', name: 'Choclo', price: 6.0, quarterG: 120, waste: 40 },
  { id: 'c-yuca', group: 'carb', name: 'Yuca', price: 3.0, quarterG: 120, waste: 30 },
]

// Weekly main-meal budget shown on the first screen until the user changes it.
export const DEFAULT_WEEKLY = 110

export const DEFAULT_PLATE = { veg: 50, protein: 25, carb: 25 }

export function emptyData() {
  return {
    incomes: [{ id: 'i1', label: 'Salary', amount: '' }],
    fixed: [],
    foodBudget: '',
    weeklyBudget: DEFAULT_WEEKLY,
    breakfastSnacks: '',
    people: 1,
    mealsPerDay: 2,
    plate: { ...DEFAULT_PLATE },
    foods: DEFAULT_FOODS.map((f) => ({ ...f, sample: true })),
    excluded: [],
    swaps: {},
    ticks: {},
    planSeed: 0,
    isSample: false,
  }
}

export function sampleData() {
  return {
    ...emptyData(),
    incomes: [
      { id: 'i1', label: 'Salary (planilla)', amount: 2400 },
      { id: 'i2', label: 'Freelance (monthly average)', amount: 900 },
    ],
    fixed: [
      { id: 'f1', label: 'Room rent', amount: 900 },
      { id: 'f2', label: 'Transport', amount: 180 },
      { id: 'f3', label: 'Internet and phone', amount: 120 },
    ],
    foodBudget: 700,
    breakfastSnacks: 220,
    people: 1,
    mealsPerDay: 2,
    isSample: true,
  }
}

// Keeps data saved by earlier versions working: adds new foods and moves beans and lentils to their new group.
function upgrade(d) {
  const saved = new Map((d.foods || []).map((f) => [f.id, f]))
  const foods = DEFAULT_FOODS.map((f) => {
    const old = saved.get(f.id)
    if (!old) return { ...f, sample: true }
    return old.sample || old.group !== f.group ? { ...f, price: old.price, sample: !!old.sample } : { ...f, ...old }
  })
  return { ...emptyData(), ...d, foods, weeklyBudget: d.weeklyBudget ?? DEFAULT_WEEKLY }
}

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const d = JSON.parse(raw)
    return d && d.incomes ? upgrade(d) : null
  } catch {
    return null
  }
}

export function saveData(d) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d))
    return true
  } catch {
    return false
  }
}

export function clearData() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}
