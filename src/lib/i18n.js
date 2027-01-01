// Every word the app shows, in English and Spanish, plus money and amounts for each country.
import { COUNTRIES } from './data.js'

// [list name, short name for meal titles]
const NAMES = {
  en: {
    'v-zanahoria': ['Carrot'], 'v-zapallo': ['Pumpkin'], 'v-espinaca': ['Spinach'], 'v-tomate': ['Tomato'],
    'v-cebolla': ['Onion'], 'v-brocoli': ['Broccoli'], 'v-vainita': ['Green beans'], 'v-repollo': ['Cabbage'],
    'p-huevo': ['Eggs'], 'p-pollo': ['Chicken breast', 'Chicken'], 'p-caballa': ['Canned mackerel', 'Mackerel'],
    'p-higado': ['Beef liver'], 'p-carne': ['Ground beef'], 'p-bonito': ['Fresh bonito', 'Bonito'],
    'p-cerdo': ['Lean pork', 'Pork'], 'p-pavita': ['Turkey'], 'p-lentejas': ['Lentils (dried)', 'Lentils'],
    'p-frijoles': ['Beans (dried)', 'Beans'], 'c-arroz': ['Rice'], 'c-papa': ['Potato'], 'c-camote': ['Sweet potato'],
    'c-quinua': ['Quinoa'], 'c-fideos': ['Noodles'], 'c-choclo': ['Corn on the cob', 'Corn'], 'c-yuca': ['Cassava'],
  },
  es: {
    'v-zanahoria': ['Zanahoria'], 'v-zapallo': ['Zapallo'], 'v-espinaca': ['Espinaca'], 'v-tomate': ['Tomate'],
    'v-cebolla': ['Cebolla'], 'v-brocoli': ['Brócoli'], 'v-vainita': ['Vainita'], 'v-repollo': ['Repollo'],
    'p-huevo': ['Huevos'], 'p-pollo': ['Pechuga de pollo', 'Pollo'], 'p-caballa': ['Caballa en lata', 'Caballa'],
    'p-higado': ['Hígado de res'], 'p-carne': ['Carne molida'], 'p-bonito': ['Bonito fresco', 'Bonito'],
    'p-cerdo': ['Cerdo magro', 'Cerdo'], 'p-pavita': ['Pavita'], 'p-lentejas': ['Lentejas (secas)', 'Lentejas'],
    'p-frijoles': ['Frijoles (secos)', 'Frijoles'], 'c-arroz': ['Arroz'], 'c-papa': ['Papa'], 'c-camote': ['Camote'],
    'c-quinua': ['Quinua'], 'c-fideos': ['Fideos'], 'c-choclo': ['Choclo'], 'c-yuca': ['Yuca'],
  },
}
// Bonito is not a common fish in US shops.
const US_FISH = { en: ['Fresh fish', 'Fish'], es: ['Pescado fresco', 'Pescado'] }

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

const en = {
  tagline: 'Eat well on the salary you have.',
  intro: 'Type your salary, choose how much goes to food and see if a balanced week fits.',
  language: 'Language', country: 'Country', countries: { PE: 'Peru', US: 'USA' },
  salary: 'Your monthly salary', salaryHint: 'After taxes.', example: 'This is an example. Type your own.',
  salaryError: 'Type an amount, for example 2,200.',
  share: 'How much goes to main meals?', shareHint: 'Lunch and dinner ingredients.',
  aMonth: (m) => `${m} a month`, aWeek: (m) => `${m} a week`,
  weekCosts: 'A balanced week costs about', yes: 'Yes, it fits.', no: 'Not yet.',
  spare: (m) => `You have ${m} to spare each week.`, short: (m) => `You are ${m} short each week.`,
  useShare: (p) => `Use ${p}% of my salary`, tooHigh: (p) => `It would take ${p}% of this salary. Try adding the prices you really pay. SolPlate never suggests smaller portions or skipped meals.`,
  neverLess: 'SolPlate never suggests smaller portions or skipped meals.',
  planWeek: 'Plan my week', allergies: 'Any allergies?',
  estimates: 'Prices are estimates. You can change them in Prices. Oil, seasoning and cooking gas are not included.',
  disclaimer: "General guidance, not medical or financial advice. Follow your nutrition professional's plan.",
  nav: { home: 'Summary', salary: 'Salary', plan: 'My week', shopping: 'Shopping', prices: 'Prices' },
  groups: { veg: 'Vegetables', protein: 'Protein', carb: 'Carbohydrates' },
  doesItFit: 'Does my salary cover a balanced week?',
  today: 'Today', where: 'Where your food money goes',
  monthlyUse: (m, p) => `Your main meals cost about ${m} a month, ${p}% of your salary.`,
  ofMoney: 'of the money', ofPlate: 'of the plate',
  insight: (g, a, b) => `${g} ${g === 'Vegetables' || g === 'Carbohydrates' ? 'take' : 'takes'} the most money: ${a}% of what you spend for ${b}% of the plate.`,
  insightTip: 'To spend less, start with a swap there.',
  seeWeek: 'See my week', seeList: 'See shopping list',
  salaryTitle: 'My salary', salaryLead: 'Decide where each part goes. Only main meals change your food plan.',
  split: { food: 'Main meals', home: 'Housing and bills', transport: 'Transport and other', savings: 'Savings' },
  splitLeft: (p, m) => `${p}% left to assign (${m})`, splitOver: (p) => `You assigned ${p}% too much. Lower one of them.`, splitDone: 'Your whole salary has a place.',
  splitNote: 'The starting split is an example, not a recommendation.',
  yourData: 'Your data', privacy: 'Everything stays on this device. There is no login or server.',
  wipe: 'Delete all my data', wipeAsk: 'Delete your salary, prices and plan from this device and start again?',
  basedOn: (m) => `Salary: ${m}`, startOver: 'Start over',
  weekLead: 'Tap a food to swap it.', chooseDay: 'Choose a day',
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], todayTag: 'today',
  colors: { orange: 'orange', green: 'green', red: 'red', purple: 'purple', white: 'white' },
  colorCount: (n) => plural(n, 'vegetable color', 'vegetable colors'),
  meal: (n) => `Meal ${n}`, title: (p, c, a, b) => `${p} with ${c}, ${a} and ${b}`,
  swap: 'Swap', swapped: 'swapped', close: 'Close', back: 'Back to the planned food',
  swapLead: 'See the new weekly cost before you choose.',
  week: (m) => `Week ${m}`, saves: (m) => `saves ${m}`, adds: (m) => `adds ${m}`, sameCost: 'same cost',
  reasons: { onion: 'Onion only as the second vegetable', same: 'Already on this plate', legume: 'This meal already has beans or lentils', limit: 'Weekly limit reached' },
  otherMix: 'Try another mix', customize: 'People, meals and allergies',
  people: 'People eating', meals: 'Main meals per day', fewer: 'Fewer', more: 'More',
  exclude: "Foods I can't eat or don't want", excludeHint: 'Tap a food to leave it out of the plan and the swaps.', excluded: 'left out',
  variety: 'Variety this week', goalsMet: (a, b) => `${a} of ${b} goals`,
  goal: {
    fish: (v, g) => [`Fish: ${plural(v, 'meal', 'meals')}`, `Goal: at least ${g}`],
    legumes: (v, g) => [`Beans or lentils: ${plural(v, 'meal', 'meals')}`, `Goal: at least ${g}`],
    red: (v, g) => [`Red meat: ${plural(v, 'meal', 'meals')}`, `Goal: ${g} at most`],
    colors: (v, g) => [`${g} vegetable colors a day: ${v} of 7 days`, 'Goal: every day'],
  },
  goalsNote: "General variety goals. Your nutrition professional's advice comes first.",
  cheapest: 'This is the lowest-cost week, so it repeats more meals.',
  shopTitle: 'Shopping list', shopLead: (n) => `For ${plural(n, 'person', 'people')}, for one week. Amounts are rounded to what shops sell, so some food will be left for next week.`,
  bought: 'Bought', inMeals: (n) => `in ${plural(n, 'meal', 'meals')}`, total: 'Total this week', budget: 'Weekly budget', left: (m) => `${m} left after shopping.`,
  egg: (n) => plural(n, 'egg', 'eggs'), can: (n) => plural(n, 'can', 'cans'),
  pricesTitle: 'Prices', pricesLead: (u) => `Change any price to what you pay per ${u}. Your week updates by itself.`,
  estimateTag: 'estimate', yoursTag: 'yours', resetPrices: 'Go back to the estimated prices', priceError: 'Type a price, for example 3.50.',
  rise: 'What if a price goes up?', food: 'Food', riseBy: (p) => `Price rise: ${p}%`, newTotal: 'New weekly total', moreThan: (a, b) => `${a} more than ${b}`,
  notInWeek: 'This food is not in your week, so nothing changes.', bestSwap: (f, m) => `Cheapest swap: ${f}. It saves ${m} a week.`, noSwap: 'No single cheaper swap keeps the week within its limits.',
  stillFits: 'It still fits your budget.', noLongerFits: (m) => `It goes over your budget by ${m}.`,
  advanced: 'Advanced: plate and portions', plateTitle: 'My plate', plateHint: "Half vegetables, a quarter protein and a quarter carbohydrates is the guidance of Peru's Ministry of Health. These are shares of the plate, not of money.",
  plateSum: (n) => `The plate adds up to ${n}%. It must be 100%.`, plateReset: 'Back to 50 / 25 / 25',
  portions: 'Portions', portionsHint: 'Grams for a quarter of a plate, and the part you throw away.', grams: 'Grams', waste: 'Waste %',
  cantPlan: "We can't plan your week yet", fix: 'Change allergies and dislikes',
  errors: { veg: 'Each meal needs two different vegetables, and onion can only be the second one. Put one vegetable back.', protein: 'There is no protein left to plan with. Put one back.', carb: 'There is no carbohydrate left to plan with. Put one back.' },
  numberError: (a, b) => `Type a number from ${a} to ${b}.`,
  backToSummary: (p) => `Food takes ${p}% of your salary`, seeSummary: 'See summary',
  tourAgain: 'How does it work?', tourStep: (a, b) => `${a} of ${b}`, tourNext: 'Next', tourBack: 'Back', tourSkip: 'Skip', tourDone: 'Got it',
  tour: [
    ['Your week is ready', 'Pick a day to see its meals.'],
    ['Change what you do not like', 'Tap a food. You see the new cost before you choose.'],
    ['Take the list with you', 'Check off each food as you buy it.'],
    ['Use your own prices', 'Type what you really pay. The week updates by itself.'],
    ['Split your salary', 'Move the sliders to decide how much goes to food.'],
    ['Come back to the summary', 'Here you see how much of your salary goes to food.'],
  ],
}

const es = {
  tagline: 'Come bien con el sueldo que tienes.',
  intro: 'Escribe tu sueldo, elige cuánto va a comida y mira si te alcanza para una semana balanceada.',
  language: 'Idioma', country: 'País', countries: { PE: 'Perú', US: 'EE. UU.' },
  salary: 'Tu sueldo mensual', salaryHint: 'Después de descuentos.', example: 'Es un ejemplo. Escribe el tuyo.',
  salaryError: 'Escribe un monto, por ejemplo 2,200.',
  share: '¿Cuánto va a tus comidas principales?', shareHint: 'Ingredientes para almuerzo y cena.',
  aMonth: (m) => `${m} al mes`, aWeek: (m) => `${m} a la semana`,
  weekCosts: 'Una semana balanceada cuesta cerca de', yes: 'Sí, te alcanza.', no: 'Todavía no.',
  spare: (m) => `Te sobran ${m} cada semana.`, short: (m) => `Te faltan ${m} cada semana.`,
  useShare: (p) => `Usar el ${p}% de mi sueldo`, tooHigh: (p) => `Haría falta el ${p}% de este sueldo. Prueba con los precios que pagas de verdad. SolPlate nunca sugiere porciones más chicas ni saltarte comidas.`,
  neverLess: 'SolPlate nunca sugiere porciones más chicas ni saltarte comidas.',
  planWeek: 'Planear mi semana', allergies: '¿Tienes alergias?',
  estimates: 'Los precios son estimados. Puedes cambiarlos en Precios. No incluye aceite, condimentos ni gas.',
  disclaimer: 'Orientación general, no es consejo médico ni financiero. Sigue el plan de tu nutricionista.',
  nav: { home: 'Resumen', salary: 'Sueldo', plan: 'Mi semana', shopping: 'Compras', prices: 'Precios' },
  groups: { veg: 'Verduras', protein: 'Proteína', carb: 'Carbohidratos' },
  doesItFit: '¿Mi sueldo alcanza para una semana balanceada?',
  today: 'Hoy', where: 'En qué se va tu dinero de comida',
  monthlyUse: (m, p) => `Tus comidas principales cuestan cerca de ${m} al mes, el ${p}% de tu sueldo.`,
  ofMoney: 'del dinero', ofPlate: 'del plato',
  insight: (g, a, b) => `En ${g.toLowerCase()} se va la mayor parte: el ${a}% de lo que gastas para el ${b}% del plato.`,
  insightTip: 'Si quieres gastar menos, empieza cambiando algo ahí.',
  seeWeek: 'Ver mi semana', seeList: 'Ver lista de compras',
  salaryTitle: 'Mi sueldo', salaryLead: 'Decide a dónde va cada parte. Solo las comidas principales cambian tu plan.',
  split: { food: 'Comidas principales', home: 'Vivienda y servicios', transport: 'Transporte y otros', savings: 'Ahorro' },
  splitLeft: (p, m) => `Te falta asignar ${p}% (${m})`, splitOver: (p) => `Asignaste ${p}% de más. Baja alguna parte.`, splitDone: 'Todo tu sueldo tiene destino.',
  splitNote: 'El reparto inicial es un ejemplo, no una recomendación.',
  yourData: 'Tus datos', privacy: 'Todo se queda en este dispositivo. No hay cuenta ni servidor.',
  wipe: 'Borrar todos mis datos', wipeAsk: '¿Borrar tu sueldo, precios y plan de este dispositivo y empezar otra vez?',
  basedOn: (m) => `Sueldo: ${m}`, startOver: 'Empezar de nuevo',
  weekLead: 'Toca un alimento para cambiarlo.', chooseDay: 'Elige un día',
  days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], todayTag: 'hoy',
  colors: { orange: 'naranja', green: 'verde', red: 'rojo', purple: 'morado', white: 'blanco' },
  colorCount: (n) => plural(n, 'color de verdura', 'colores de verduras'),
  meal: (n) => `Comida ${n}`, title: (p, c, a, b) => `${p} con ${c}, ${a} y ${b}`,
  swap: 'Cambiar', swapped: 'cambiado', close: 'Cerrar', back: 'Volver al alimento del plan',
  swapLead: 'Mira el nuevo costo semanal antes de elegir.',
  week: (m) => `Semana ${m}`, saves: (m) => `ahorras ${m}`, adds: (m) => `${m} más`, sameCost: 'mismo costo',
  reasons: { onion: 'La cebolla solo va como segunda verdura', same: 'Ya está en este plato', legume: 'Esta comida ya tiene menestras', limit: 'Llegó al límite semanal' },
  otherMix: 'Probar otra combinación', customize: 'Personas, comidas y alergias',
  people: 'Personas que comen', meals: 'Comidas principales al día', fewer: 'Menos', more: 'Más',
  exclude: 'Lo que no puedo o no quiero comer', excludeHint: 'Toca un alimento para sacarlo del plan y de los cambios.', excluded: 'fuera',
  variety: 'Variedad de la semana', goalsMet: (a, b) => `${a} de ${b} metas`,
  goal: {
    fish: (v, g) => [`Pescado: ${plural(v, 'comida', 'comidas')}`, `Meta: al menos ${g}`],
    legumes: (v, g) => [`Menestras: ${plural(v, 'comida', 'comidas')}`, `Meta: al menos ${g}`],
    red: (v, g) => [`Carne roja: ${plural(v, 'comida', 'comidas')}`, `Meta: máximo ${g}`],
    colors: (v, g) => [`${g} colores de verduras al día: ${v} de 7 días`, 'Meta: todos los días'],
  },
  goalsNote: 'Metas generales de variedad. Primero va lo que diga tu nutricionista.',
  cheapest: 'Esta es la semana de menor costo, por eso repite más comidas.',
  shopTitle: 'Lista de compras', shopLead: (n) => `Para ${plural(n, 'persona', 'personas')}, por una semana. Las cantidades están redondeadas a lo que se vende, así que algo te quedará para la próxima.`,
  bought: 'Comprado', inMeals: (n) => `en ${plural(n, 'comida', 'comidas')}`, total: 'Total de la semana', budget: 'Presupuesto semanal', left: (m) => `Te quedan ${m} después de comprar.`,
  egg: (n) => plural(n, 'huevo', 'huevos'), can: (n) => plural(n, 'lata', 'latas'),
  pricesTitle: 'Precios', pricesLead: (u) => `Cambia el precio por ${u === 'kg' ? 'kilo' : 'libra'} a lo que pagas tú. Tu semana se actualiza sola.`,
  estimateTag: 'estimado', yoursTag: 'tuyo', resetPrices: 'Volver a los precios estimados', priceError: 'Escribe un precio, por ejemplo 3.50.',
  rise: '¿Y si sube un precio?', food: 'Alimento', riseBy: (p) => `Subida: ${p}%`, newTotal: 'Nuevo total semanal', moreThan: (a, b) => `${a} más que ${b}`,
  notInWeek: 'Este alimento no está en tu semana, así que nada cambia.', bestSwap: (f, m) => `Cambio más barato: ${f}. Ahorras ${m} a la semana.`, noSwap: 'Ningún cambio más barato respeta los límites de la semana.',
  stillFits: 'Todavía entra en tu presupuesto.', noLongerFits: (m) => `Se pasa de tu presupuesto por ${m}.`,
  advanced: 'Avanzado: plato y porciones', plateTitle: 'Mi plato', plateHint: 'Medio plato de verduras, un cuarto de proteína y un cuarto de carbohidratos es la guía del Ministerio de Salud del Perú. Son partes del plato, no del dinero.',
  plateSum: (n) => `El plato suma ${n}%. Debe sumar 100%.`, plateReset: 'Volver a 50 / 25 / 25',
  portions: 'Porciones', portionsHint: 'Gramos para un cuarto de plato y la parte que se bota.', grams: 'Gramos', waste: 'Merma %',
  cantPlan: 'Todavía no podemos planear tu semana', fix: 'Cambiar alergias y gustos',
  errors: { veg: 'Cada comida necesita dos verduras distintas y la cebolla solo puede ser la segunda. Vuelve a incluir una verdura.', protein: 'No queda ninguna proteína para planear. Vuelve a incluir una.', carb: 'No queda ningún carbohidrato para planear. Vuelve a incluir uno.' },
  numberError: (a, b) => `Escribe un número de ${a} a ${b}.`,
  backToSummary: (p) => `Tu comida usa el ${p}% de tu sueldo`, seeSummary: 'Ver resumen',
  tourAgain: '¿Cómo funciona?', tourStep: (a, b) => `${a} de ${b}`, tourNext: 'Siguiente', tourBack: 'Atrás', tourSkip: 'Saltar', tourDone: 'Entendido',
  tour: [
    ['Tu semana está lista', 'Elige un día para ver sus comidas.'],
    ['Cambia lo que no te gusta', 'Toca un alimento. Ves el nuevo costo antes de elegir.'],
    ['Lleva tu lista', 'Marca cada alimento cuando lo compres.'],
    ['Pon tus precios', 'Escribe lo que pagas de verdad. La semana se actualiza sola.'],
    ['Reparte tu sueldo', 'Mueve las barras para decidir cuánto va a comida.'],
    ['Vuelve al resumen', 'Aquí ves cuánto de tu sueldo se va en comida.'],
  ],
}

export const WORDS = { en, es }

// Words, names and formats for the language and country in use.
export function texts(lang, country) {
  const t = WORDS[lang]
  const c = COUNTRIES[country]
  const number = (n, digits) => n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
  const names = (f) => (f.id === 'p-bonito' && country === 'US' ? US_FISH[lang] : NAMES[lang][f.id])
  const name = (f) => names(f)[0]
  const short = (f) => names(f)[1] || names(f)[0]
  return {
    ...t,
    symbol: c.symbol,
    unit: c.unit,
    money: (n) => c.symbol + c.space + number(n, 2),
    round: (n) => c.symbol + c.space + number(n, 0),
    name,
    mealTitle: (s) => t.title(short(s.protein), short(s.carb).toLowerCase(), short(s.veg).toLowerCase(), short(s.veg2).toLowerCase()),
    // What to ask for at the shop, e.g. "¾ kg", "1 ½ lb" or "6 eggs".
    amount: ({ units, unit }) => {
      if (unit.kind === 'egg') return t.egg(units)
      if (unit.kind === 'can') return t.can(units)
      const quarters = Math.round((units * unit.grams * 4) / c.gramsPerUnit)
      const whole = Math.floor(quarters / 4)
      return [whole || '', ['', '¼', '½', '¾'][quarters % 4]].filter(Boolean).join(' ') + ' ' + c.unit
    },
    perUnit: (perKilo) => (perKilo * c.gramsPerUnit) / 1000,
    perKilo: (perUnit) => (perUnit * 1000) / c.gramsPerUnit,
  }
}
