import { useEffect, useMemo, useState } from 'react'
import PlateSun from './components/PlateSun.jsx'
import MealPlate from './components/MealPlate.jsx'
import { applySwaps, swapOptions, swapKey, mealTitle, todayIndex } from './lib/meals.js'
import { CommitNumber, TextField, Stepper } from './components/Fields.jsx'
import * as C from './lib/calc.js'
import { loadData, saveData, clearData, sampleData, emptyData, DEFAULT_FOODS, foodLabel, foodParts } from './lib/data.js'

const { fmtS, fmtG, fmtPct, GROUP_LABEL } = C
const uid = () => Math.random().toString(36).slice(2, 9)
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const GROUPS = ['veg', 'protein', 'carb']
const SAMPLE_NOTE = 'Sample values, replace with your own'
const INGREDIENTS_NOTE = 'Ingredients only. Oil, seasoning and cooking gas are not included.'
const DISCLAIMER = "General guidance, not medical or financial advice. Follow your nutrition professional's plan."

const NAV = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'budget', label: 'Budget', icon: 'budget' },
  { id: 'plan', label: 'Plan', icon: 'plan' },
  { id: 'shopping', label: 'Shopping', icon: 'shop' },
  { id: 'prices', label: 'Prices', icon: 'prices' },
]

const ICONS = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  budget: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18M16 14.5h2" />
    </>
  ),
  plan: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M3 9h18M8 3v4M16 3v4" />
    </>
  ),
  shop: (
    <>
      <path d="M4 5h2l2.2 10.2a1 1 0 0 0 1 .8h7.9a1 1 0 0 0 1-.8L20 8H7" />
      <circle cx="10" cy="19.5" r="1" />
      <circle cx="17" cy="19.5" r="1" />
    </>
  ),
  prices: (
    <>
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="7.5" cy="8.5" r="1.2" />
    </>
  ),
}

function NavIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

// ---------- shared small pieces ----------

function Empty({ title, text, action }) {
  return (
    <div className="card empty">
      <h2>{title}</h2>
      <p className="muted">{text}</p>
      {action}
    </div>
  )
}

function Stat({ label, value, note, tone }) {
  return (
    <div className={'stat' + (tone ? ' ' + tone : '')}>
      <div>
        <div className="stat-label">{label}</div>
        {note && <div className="small muted">{note}</div>}
      </div>
      <div className="stat-value">{value}</div>
    </div>
  )
}

function Status({ ok, children }) {
  return (
    <p className={'status ' + (ok ? 'ok' : 'short')}>
      <span className="status-icon" aria-hidden="true">{ok ? '✓' : '!'}</span>
      <span>{children}</span>
    </p>
  )
}

function Exclusions({ data, update }) {
  const toggle = (id) =>
    update((d) => ({ excluded: d.excluded.includes(id) ? d.excluded.filter((x) => x !== id) : [...d.excluded, id] }))
  return (
    <div className="card">
      <h2>Foods I can't eat or don't want</h2>
      <p className="muted small">Allergies or dislikes. SolPlate never plans these foods, swaps or price checks. Tap a food to exclude it.</p>
      {GROUPS.map((g) => (
        <fieldset key={g} className="fs">
          <legend>{GROUP_LABEL[g]}</legend>
          {data.foods
            .filter((f) => f.group === g)
            .map((f) => {
              const on = data.excluded.includes(f.id)
              return (
                <button key={f.id} type="button" className="chip-btn" aria-pressed={on} onClick={() => toggle(f.id)}>
                  {on ? '✕ ' : ''}
                  {foodLabel(f)}
                  {on ? ' (excluded)' : ''}
                </button>
              )
            })}
        </fieldset>
      ))}
    </div>
  )
}

// ---------- budget editors (used by Setup and Budget) ----------

function ListEditor({ data, update, listKey, title, itemLabel, emptyText, addText }) {
  const list = data[listKey] || []
  const mapItem = (id, patch) => update((d) => ({ [listKey]: d[listKey].map((x) => (x.id === id ? { ...x, ...patch } : x)) }))
  const removeItem = (id) => update((d) => ({ [listKey]: d[listKey].filter((x) => x.id !== id) }))
  const addItem = () => update((d) => ({ [listKey]: [...d[listKey], { id: uid(), label: '', amount: '' }] }))
  const total = list.reduce((a, i) => a + (C.toNum(i.amount) || 0), 0)
  return (
    <div className="card">
      <h2>{title}</h2>
      {list.length === 0 && <p className="muted">{emptyText}</p>}
      {list.map((it, i) => (
        <div className="item" key={it.id}>
          <TextField id={`${listKey}-l-${it.id}`} label={`${itemLabel} ${i + 1}, name`} value={it.label} placeholder="e.g. Salary" onChange={(v) => mapItem(it.id, { label: v })} />
          <CommitNumber id={`${listKey}-a-${it.id}`} label="Amount per month" prefix="S/" value={it.amount} allowEmpty onCommit={(n) => mapItem(it.id, { amount: n })} />
          <button type="button" className="link danger-link" onClick={() => removeItem(it.id)} aria-label={`Remove ${itemLabel.toLowerCase()} ${i + 1}`}>Remove</button>
        </div>
      ))}
      <button type="button" className="btn secondary" onClick={addItem}>+ {addText}</button>
      {list.length > 0 && <p className="total">Total per month: <strong>{fmtS(total)}</strong></p>}
    </div>
  )
}

function Incomes({ data, update }) {
  return (
    <ListEditor
      data={data}
      update={update}
      listKey="incomes"
      title="Monthly income"
      itemLabel="Income"
      emptyText="Add your salary, freelance work or any other money that comes in each month."
      addText="Add another income"
    />
  )
}

function FixedCosts({ data, update }) {
  const income = data.incomes.reduce((a, i) => a + (C.toNum(i.amount) || 0), 0)
  const fixed = data.fixed.reduce((a, i) => a + (C.toNum(i.amount) || 0), 0)
  return (
    <>
      <ListEditor
        data={data}
        update={update}
        listKey="fixed"
        title="Fixed costs"
        itemLabel="Cost"
        emptyText="Rent, transport, phone and other bills you pay every month. You can leave this empty."
        addText="Add a fixed cost"
      />
      {income > 0 && (
        <p className="small muted" style={{ margin: '-6px 4px 16px' }}>
          Left after fixed costs: <strong>{fmtS(income - fixed)}</strong>
          {income - fixed < 0 && ' · Your fixed costs are more than your income.'}
        </p>
      )}
    </>
  )
}

function FoodBudgetFields({ data, update, b }) {
  const bsErr =
    b.breakfastSnacks > 0 && b.breakfastSnacks >= b.foodBudget
      ? `Breakfast and snacks (${fmtS(b.breakfastSnacks)}) must be less than your food budget (${fmtS(b.foodBudget)}).`
      : ''
  return (
    <>
      {!b.fromMonthly && b.weeklyBudget > 0 && (
        <p className="callout">You are using <strong>{fmtS(b.weeklyBudget)} a week</strong> for main meals. Enter a monthly food budget below to replace it.</p>
      )}
      <CommitNumber id="foodBudget" label="Monthly food budget" prefix="S/" value={data.foodBudget} allowEmpty onCommit={(n) => update({ foodBudget: n })} hint="All the money you plan to spend on food each month." />
      <CommitNumber
        id="breakfastSnacks"
        label="Breakfast and snacks, per month"
        prefix="S/"
        value={data.breakfastSnacks}
        allowEmpty
        onCommit={(n) => update({ breakfastSnacks: n })}
        hint="Taken off the top. The rest is for main meals."
        error={bsErr}
      />
    </>
  )
}

// ---------- Welcome (first screen: does one balanced week fit?) ----------

function Welcome({ data, update, onStart, onSample }) {
  const b = C.budgetTotals(data)
  const weekly = b.weeklyBudget
  const plan = C.makePlan(data, data.planSeed || 0)
  const cost = plan.error ? null : plan.weekly
  const fits = cost !== null && cost <= weekly
  const setBudget = (w) => update({ weeklyBudget: w, foodBudget: '' })

  return (
    <div className="app setup">
      <header className="top">
        <div className="brand">
          <PlateSun size={34} />
          <span>SolPlate</span>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <h1>Eat well on the salary you have.</h1>
        <p className="lead">See whether one balanced week fits your food money. Everything stays on this device.</p>

        <div className="card welcome-card">
          <p className="small muted">Estimated cost of one balanced week for 1 person, 2 main meals a day</p>
          <p className="welcome-cost price-sign">{cost === null ? '—' : fmtS(cost)}</p>
          <p className="small muted">Uses sample prices you can replace with your own. {INGREDIENTS_NOTE}</p>

          <div className="field">
            <label htmlFor="weekly-budget">Your weekly budget for main meals</label>
            <div className="stepper-ctrl">
              <output htmlFor="weekly-budget" className="welcome-budget price-sign">{fmtS(weekly)}</output>
            </div>
            <input id="weekly-budget" type="range" min={20} max={300} step={5} value={weekly} onChange={(e) => setBudget(Number(e.target.value))} aria-valuetext={fmtS(weekly) + ' a week'} />
          </div>

          <h2>Does this fit your week?</h2>
          {cost === null ? (
            <p className="err block" role="alert">{plan.error}</p>
          ) : fits ? (
            <Status ok>Yes. You have {fmtS(weekly - cost)} to spare each week.</Status>
          ) : (
            <Status ok={false}>Not yet. You are {fmtS(cost - weekly)} short each week. Add your own prices or raise the budget.</Status>
          )}
        </div>

        <div className="stack">
          <button type="button" className="btn" onClick={() => onStart('plan')}>Plan my week</button>
          <button type="button" className="btn secondary" onClick={() => onStart('prices')}>Add my prices</button>
          <button type="button" className="link center" onClick={() => onStart('plan', true)}>Any allergies?</button>
          <button type="button" className="link center" onClick={onSample}>Or try with sample data</button>
        </div>
        <p className="muted small">Your income and fixed costs are optional. Add them later on the Budget screen.</p>
        <p className="disclaimer">{DISCLAIMER}</p>
      </main>
    </div>
  )
}

// ---------- Home ----------

function Home({ data, b, plan, go }) {
  if (!(b.weeklyBudget > 0)) {
    return (
      <Empty
        title="Let's check your week"
        text="Add your income and food budget on the Budget screen. Then we can tell you whether it covers a balanced week."
        action={<button type="button" className="btn" onClick={() => go('budget')}>Go to Budget</button>}
      />
    )
  }
  if (plan.error) {
    return (
      <Empty
        title="We can't plan your week yet"
        text={plan.error}
        action={<button type="button" className="btn" onClick={() => go('plan')}>Fix this on Plan</button>}
      />
    )
  }
  const diff = b.weeklyBudget - plan.weekly
  const covered = diff >= 0
  const plate = data.plate
  return (
    <section aria-labelledby="home-q">
      <h1 id="home-q">Does my budget cover a balanced week?</h1>
      <div className={'answer ' + (covered ? 'ok' : 'short')} role="status">
        <span className="status-icon" aria-hidden="true">{covered ? '✓' : '!'}</span>
        <p>
          {covered ? (
            <>
              <strong>Yes.</strong> You have {fmtS(diff)} to spare each week.
            </>
          ) : (
            <>
              <strong>Not yet.</strong> You're {fmtS(-diff)} short each week.
            </>
          )}
        </p>
      </div>

      <div className="card plate-card">
        <MealPlate parts={platePartsFor(data, plan.slots[todayIndex() * data.mealsPerDay])} size={280} label={plan.slots[0] ? mealTitle(plan.slots[todayIndex() * data.mealsPerDay]) : 'Example meal plate'} />
        <h2>Today: {mealTitle(plan.slots[todayIndex() * data.mealsPerDay])}</h2>
        <ul className="shares">
          <li className="g-veg"><strong>{plate.veg}%</strong>Vegetables</li>
          <li className="g-protein"><strong>{plate.protein}%</strong>Protein</li>
          <li className="g-carb"><strong>{plate.carb}%</strong>Carbohydrates</li>
        </ul>
        <p className="small muted">These are shares of the plate, not of money.</p>
      </div>

      <div className="card stats">
        <Stat label="Weekly food cost" value={fmtS(plan.weekly)} note={`${data.people} ${data.people === 1 ? 'person' : 'people'} · ${data.mealsPerDay} main ${data.mealsPerDay === 1 ? 'meal' : 'meals'} a day`} />
        <Stat label="Weekly budget" value={fmtS(b.weeklyBudget)} note={b.fromMonthly ? 'Main meals: monthly budget ÷ 4.33' : 'Main meals'} />
        <Stat label={covered ? 'Left over' : 'Short'} value={fmtS(Math.abs(diff))} tone={covered ? 'ok' : 'short'} />
      </div>

      {!covered && <GapBox plan={plan} b={b} />}
      {plan.usingCheapest && (
        <p className="small muted">
          A more varied week costs {fmtS(plan.variedWeekly)}, so this view uses the lowest-cost balanced mix.
        </p>
      )}
      <p className="small muted">{INGREDIENTS_NOTE}</p>
      {b.income > 0 && <p className="small muted">Food is {fmtPct(b.foodShare)} of your monthly income.</p>}
      <button type="button" className="btn" onClick={() => go('plan')}>See my week</button>
    </section>
  )
}

function GapBox({ plan, b }) {
  const gap = plan.weekly - b.weeklyBudget
  const monthly = gap * C.WEEKS_PER_MONTH
  return (
    <div className="gap" role="status">
      <h2>Your food budget is {fmtS(gap)} short each week</h2>
      <p>Even the cheapest balanced week costs {fmtS(plan.weekly)}. That's about {fmtS(monthly)} more a month than your food budget.</p>
      <p className="small">
        Ways to close the gap: raise your food budget on the Budget screen, or add your own prices. Meals stay complete and portions stay the same.
      </p>
    </div>
  )
}

// ---------- Budget ----------

function Budget({ data, update, b }) {
  return (
    <section>
      <h1>Budget</h1>
      <p className="lead">Tell SolPlate what comes in and what goes out each month. Amounts are in soles (S/).</p>
      <Incomes data={data} update={update} />
      <FixedCosts data={data} update={update} />
      <div className="card">
        <h2>Food budget</h2>
        <FoodBudgetFields data={data} update={update} b={b} />
        {b.income > 0 ? (
          <>
            <p className="small">Food is <strong>{fmtPct(b.foodShare)}</strong> of your income.</p>
            <div className="meter" role="img" aria-label={`Food is ${fmtPct(b.foodShare)} of income`}>
              <span style={{ width: `${Math.min(100, b.foodShare * 100)}%` }} />
            </div>
          </>
        ) : (
          <p className="small muted">Add your income to see what share of it goes to food.</p>
        )}
        <dl className="calc">
          <div><dt>Main-meal budget per month</dt><dd>{fmtS(b.mainMonthly)}</dd></div>
          <div className="big-row"><dt>Weekly main-meal budget (÷ 4.33)</dt><dd className="big">{fmtS(b.weeklyBudget)}</dd></div>
        </dl>
      </div>
      <Privacy />
      <p className="disclaimer">{DISCLAIMER}</p>
    </section>
  )
}

function Privacy() {
  return (
    <div className="card">
      <h2>Your data</h2>
      <p>Your data stays on this device. SolPlate has no login and no server, so nothing you type is sent anywhere.</p>
      <DeleteButton />
    </div>
  )
}

function DeleteButton() {
  return (
    <button
      type="button"
      className="btn danger"
      onClick={() => window.dispatchEvent(new Event('solplate:wipe'))}
    >
      Delete all my data
    </button>
  )
}

// ---------- Plan ----------

// The four foods of a meal, with their plate shares, for the MealPlate drawing.
function platePartsFor(data, slot) {
  const v = C.shareOf(data, 'veg')
  const fallback = (g) => data.foods.find((f) => f.group === g)
  const s = slot || { veg: fallback('veg'), veg2: data.foods.filter((f) => f.group === 'veg')[1] || fallback('veg'), protein: fallback('protein'), carb: fallback('carb') }
  return [
    { food: s.veg, group: 'veg', pct: v },
    { food: s.veg2, group: 'veg', pct: v },
    { food: s.protein, group: 'protein', pct: data.plate.protein },
    { food: s.carb, group: 'carb', pct: data.plate.carb },
  ]
}

const ROLE_LABEL = { veg: 'vegetable', veg2: 'second vegetable', protein: 'protein', carb: 'carbohydrate' }

function Plan({ data, update, plan, b, go, customize }) {
  useEffect(() => {
    if (customize) document.getElementById('customize')?.scrollIntoView()
  }, [customize])
  const [day, setDay] = useState(todayIndex)
  const [sheet, setSheet] = useState(null) // { i, role } while choosing a swap
  const seed = data.planSeed || 0
  const setSwap = (i, role, id) => { update((d) => ({ swaps: { ...(d.swaps || {}), [swapKey(i, role)]: id } })); setSheet(null) }
  const clearSwap = (i, role) => { update((d) => { const x = { ...(d.swaps || {}) }; delete x[swapKey(i, role)]; return { swaps: x } }); setSheet(null) }
  const opts = sheet && plan && !plan.error ? swapOptions(data, plan, sheet.i, sheet.role) : null
  const swapped = (i, role) => Object.prototype.hasOwnProperty.call(data.swaps || {}, swapKey(i, role))

  return (
    <section>
      <h1>My week</h1>
      <p className="lead">Tap any food to swap it and see the new weekly cost.</p>

      {plan.error ? (
        <div className="gap" role="alert">
          <h2>We can't plan this week yet</h2>
          <p>{plan.error}</p>
        </div>
      ) : (
        <>
          <div className="day-strip" role="group" aria-label="Choose a day">
            {DAYS.map((d, di) => (
              <button key={d} type="button" className={'day-chip' + (di === day ? ' on' : '')} aria-pressed={di === day} onClick={() => { setDay(di); setSheet(null) }}>
                <span className="day-short">{d.slice(0, 3)}</span>
                {di === todayIndex() && <span className="day-today">today</span>}
              </button>
            ))}
          </div>

          <ColorDots plan={plan} day={day} mealsPerDay={data.mealsPerDay} />

          <div className="meals-day">
            {Array.from({ length: data.mealsPerDay }).map((_, m) => {
              const i = day * data.mealsPerDay + m
              const s = plan.slots[i]
              if (!s) return null
              const title = mealTitle(s)
              const tap = (role, food) => (
                <button type="button" key={role} className={'food-tap g-' + C.GROUP_OF[role]} aria-expanded={!!sheet && sheet.i === i && sheet.role === role} onClick={() => setSheet({ i, role })} aria-label={`Swap ${ROLE_LABEL[role]}: ${food.name}`}>
                  <span className="food-tap-name"><FoodName f={food} /></span>
                  <span className="small muted">{fmtS(C.foodCost(data, food, role))} a meal{swapped(i, role) ? " · swapped" : ""}</span>
                </button>
              )
              return (
                <article className="meal-card card" key={m}>
                  <div className="meal-head">
                    <MealPlate parts={platePartsFor(data, s)} size={300} label={title} />
                    <div>
                      <p className="small muted">Meal {m + 1} · {fmtS(s.total)} per person</p>
                      <h3>{title}</h3>
                    </div>
                  </div>
                  <div className="food-taps">
                    {tap('veg', s.veg)}
                    {tap('veg2', s.veg2)}
                    {tap('protein', s.protein)}
                    {tap('carb', s.carb)}
                  </div>
          {sheet && opts && sheet.i === i && (
            <section className="card swap-sheet" aria-label={`Swap ${ROLE_LABEL[sheet.role]}`}>
              <div className="sheet-head">
                <h2>Swap the {ROLE_LABEL[sheet.role]}</h2>
                <button type="button" className="btn ghost" onClick={() => setSheet(null)}>Close</button>
              </div>
              <p className="small muted">Pick a food. The week total updates before you confirm.</p>
              {swapped(sheet.i, sheet.role) && (
                <button type="button" className="btn secondary" onClick={() => clearSwap(sheet.i, sheet.role)}>Back to the planned food</button>
              )}
              <ul className="opts">
                {opts.map((o) => (
                  <li key={o.food.id}>
                    <button type="button" className="opt" disabled={!o.ok} onClick={() => setSwap(sheet.i, sheet.role, o.food.id)}>
                      <span className="opt-name"><FoodName f={o.food} /></span>
                      <span className="opt-meta small">{fmtS(o.cost)} a meal</span>
                      {o.ok ? (
                        <span className={'opt-week ' + (o.delta <= 0 ? 'good' : 'more')}>Week {fmtS(o.weekly)} · {o.delta <= 0 ? 'saves ' : '+'}{fmtS(Math.abs(o.delta))}</span>
                      ) : (
                        <span className="opt-week small">{o.reason}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
                </article>
              )
            })}
          </div>

          <div className="stack">
            <button type="button" className="btn secondary" onClick={() => { update({ planSeed: seed + 1, swaps: {} }); setSheet(null) }}>Try another mix</button>
            <button type="button" className="btn secondary" onClick={() => go('shopping')}>See shopping list</button>
          </div>

          <PlanResult plan={plan} b={b} people={data.people} />
          <GoalsCard plan={plan} />
        </>
      )}

      <details className="card customize" id="customize" open={customize || undefined}>
        <summary><strong>Customize</strong> <span className="small muted">people, meals per day, exclusions</span></summary>
        <Stepper id="people" label="People eating" value={data.people} min={1} max={8} onChange={(v) => update({ people: v })} />
        <Stepper id="meals" label="Main meals per day" value={data.mealsPerDay} min={1} max={3} onChange={(v) => { update({ mealsPerDay: v, swaps: {} }); setSheet(null) }} />
        <Exclusions data={data} update={update} />
      </details>
      <p className="disclaimer">{DISCLAIMER}</p>
    </section>
  )
}

// English name large, Peruvian (Spanish) name smaller after a dot: "Carrot · zanahoria".
export function FoodName({ f }) {
  const { en, es } = foodParts(f)
  return (
    <span className="food-label">
      <span className="en">{en}</span>
      {es && <span className="es"> · {es}</span>}
    </span>
  )
}

// The vegetable colors on the plate that day, with their names so color is never the only cue.
const DOT = { orange: '#F28C28', green: '#2F8F4E', red: '#D7372B', purple: '#8E4EC6', white: '#F1F5E4' }
function ColorDots({ plan, day, mealsPerDay }) {
  const colors = C.colorsOfDay(plan.slots, day, mealsPerDay)
  return (
    <p className="color-dots">
      <strong>{colors.length} vegetable {colors.length === 1 ? 'color' : 'colors'}</strong>
      {colors.map((c) => (
        <span key={c}><i style={{ background: DOT[c] }} aria-hidden="true" />{c}</span>
      ))}
    </p>
  )
}

function GoalsCard({ plan }) {
  return (
    <div className="card">
      <h2>Variety this week</h2>
      <ul className="goals">
        {plan.goals.map((g) => (
          <li key={g.id} className={g.met ? 'met' : 'missed'}>
            <span className="status-icon" aria-hidden="true">{g.met ? '✓' : '!'}</span>
            <span><strong>{g.label}</strong><span className="small muted">{g.goal}{g.met ? '' : ', not reached'}</span></span>
            <span className="goal-value">{g.value}</span>
          </li>
        ))}
      </ul>
      <p className="small muted">General variety goals. Your nutrition professional's advice comes first.</p>
    </div>
  )
}

function PlanResult({ plan, b, people }) {
  const covered = plan.covered
  return (
    <div className="card result">
      <p className="muted">Food cost this week for {people} {people === 1 ? 'person' : 'people'}</p>
      <p className="big">{fmtS(plan.weekly)}</p>
      <p>Weekly budget: <strong>{fmtS(b.weeklyBudget)}</strong></p>
      {covered ? (
        <Status ok>Fits your budget with {fmtS(-plan.gap)} to spare.</Status>
      ) : (
        <div className="gap" role="status">
          <h2>{fmtS(plan.gap)} short this week</h2>
          <p>
            The cheapest balanced week costs {fmtS(plan.cheapestWeekly)}. Raise your food budget on the Budget screen, or add your own prices. We won't suggest smaller portions or skipped meals.
          </p>
        </div>
      )}
      {plan.usingCheapest && (
        <p className="small muted">Using the lowest-cost mix. A more varied week costs {fmtS(plan.variedWeekly)}.</p>
      )}
      <p className="small muted">{INGREDIENTS_NOTE}</p>
    </div>
  )
}

// ---------- Shopping ----------

function Shopping({ data, update, plan, b, go }) {
  if (!plan || plan.error) {
    return (
      <Empty
        title="No list yet"
        text={plan?.error || 'Set up your budget and week first, then your shopping list appears here.'}
        action={<button type="button" className="btn" onClick={() => go(plan ? 'plan' : 'budget')}>{plan ? 'Fix on Plan' : 'Go to Budget'}</button>}
      />
    )
  }
  const sh = plan.shopping
  const left = b.weeklyBudget - sh.total
  return (
    <section>
      <h1>Shopping list</h1>
      <p className="lead">Everything for {data.people} {data.people === 1 ? 'person' : 'people'}, for one week.</p>
      <div className="card">
        {sh.rows.map((r) => (
          <div className={'row' + (data.ticks?.[r.food.id] ? ' done' : '')} key={r.food.id}>
            <input type="checkbox" className="tick" aria-label={`Bought: ${foodLabel(r.food)}`} checked={!!data.ticks?.[r.food.id]} onChange={() => update((d) => ({ ticks: { ...(d.ticks || {}), [r.food.id]: !d.ticks?.[r.food.id] } }))} />
            <div>
              <div className="row-name"><FoodName f={r.food} /></div>
              <div className="small muted">{GROUP_LABEL[r.food.group]} · in {r.uses} {r.uses === 1 ? 'meal' : 'meals'}</div>
            </div>
            <div className="row-qty">{fmtG(r.grams)}</div>
            <div className="row-cost">{fmtS(r.cost)}</div>
          </div>
        ))}
        <div className="row total-row">
          <div><strong>Total this week</strong></div>
          <div className="row-cost"><strong>{fmtS(sh.total)}</strong></div>
        </div>
        <Stat label="Weekly budget" value={fmtS(b.weeklyBudget)} />
        <div className="stat-spacer" />
        {left >= 0 ? <Status ok>{fmtS(left)} left after this shop</Status> : <Status ok={false}>{fmtS(-left)} short of your budget</Status>}
      </div>

      <p className="small muted">{INGREDIENTS_NOTE}</p>
      <p className="disclaimer">{DISCLAIMER}</p>
    </section>
  )
}

// ---------- Prices (plate, price shock, food list) ----------

function Prices({ data, update, plan, b }) {
  const [draft, setDraft] = useState(data.plate)
  const total = draft.veg + draft.protein + draft.carb
  const plateOk = total === 100
  const changed = GROUPS.some((g) => draft[g] !== data.plate[g])
  const [shockId, setShockId] = useState(() => plan?.slots?.[0]?.veg.id || data.foods[0].id)
  const [pct, setPct] = useState(0)
  const shock = plan && !plan.error ? C.priceShock(data, plan, shockId, pct) : null

  const setFood = (id, patch) => update((d) => ({ foods: d.foods.map((f) => (f.id === id ? { ...f, ...patch, sample: false } : f)) }))
  const anySample = data.foods.some((f) => f.sample)

  return (
    <section>
      <h1>Prices</h1>
      <p className="lead">Set your plate, then check what a price rise would do to your week.</p>

      <div className="card">
        <h2>My plate</h2>
        <p>Based on Peru's Ministry of Health (Minsa) guidance: half vegetables, a quarter protein, a quarter carbohydrates.</p>
        <p className="callout"><strong>These are shares of the plate, not of money.</strong> 50% vegetables means half of each plate is vegetables.</p>
        {GROUPS.map((g) => (
          <CommitNumber key={g} id={`plate-${g}`} label={`${GROUP_LABEL[g]} (% of plate)`} value={draft[g]} min={0} max={100} suffix="%" onCommit={(n) => setDraft((d) => ({ ...d, [g]: n }))} />
        ))}
        <p className={plateOk ? 'status ok' : 'status short'} role="status">
          <span className="status-icon" aria-hidden="true">{plateOk ? '✓' : '!'}</span>
          <span>{plateOk ? 'Your plate adds up to 100%.' : `Your plate adds up to ${total}%. It must be exactly 100%.`}</span>
        </p>
        <div className="stack">
          <button type="button" className="btn" disabled={!plateOk || !changed} onClick={() => update({ plate: draft })}>Save my plate</button>
          <button type="button" className="btn secondary" onClick={() => setDraft({ veg: 50, protein: 25, carb: 25 })}>Reset to 50 / 25 / 25</button>
        </div>
      </div>

      <div className="card">
        <h2>Price shock</h2>
        <p className="muted small">What if one food gets more expensive?</p>
        <div className="field">
          <label htmlFor="shock-food">Food</label>
          <select id="shock-food" value={shockId} onChange={(e) => setShockId(e.target.value)}>
            {GROUPS.map((g) => (
              <optgroup key={g} label={GROUP_LABEL[g]}>
                {data.foods.filter((f) => f.group === g).map((f) => (
                  <option key={f.id} value={f.id}>{foodLabel(f)}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="shock-pct">Price rise: <strong>+{pct}%</strong></label>
          <input id="shock-pct" type="range" min={0} max={50} step={1} value={pct} onChange={(e) => setPct(Number(e.target.value))} aria-valuetext={`${pct} percent higher`} />
          <div className="small muted range-scale"><span>0%</span><span>50%</span></div>
        </div>
        {!shock ? (
          <p className="muted">Set up your week on the Plan screen to see the new total.</p>
        ) : shock.uses === 0 ? (
          <p className="muted"><FoodName f={shock.food} /> isn't in this week's plan, so your total stays at {fmtS(plan.weekly)}.</p>
        ) : (
          <>
            <p className="big">{fmtS(shock.newWeekly)}</p>
            <p>New weekly total · <strong>{shock.extra >= 0 ? '+' : '−'}{fmtS(Math.abs(shock.extra))}</strong> on {plan.weekly ? fmtS(plan.weekly) : ''}</p>
            {shock.newWeekly <= b.weeklyBudget ? (
              <Status ok>Still within your budget of {fmtS(b.weeklyBudget)}.</Status>
            ) : (
              <Status ok={false}>{fmtS(shock.newWeekly - b.weeklyBudget)} over your budget of {fmtS(b.weeklyBudget)}.</Status>
            )}
            {shock.swap ? (
              <p className="callout">
                Best swap: use <strong><FoodName f={shock.swap.to} /></strong>. It saves {fmtS(shock.swap.saving)} a week and brings the total to {fmtS(shock.swap.afterWeekly)}.
              </p>
            ) : (
              <p className="muted small">No single cheaper swap keeps the week within its limits.</p>
            )}
          </>
        )}
      </div>

      <div className="card">
        <h2>Food list</h2>
        {anySample && <p className="sample-note">{SAMPLE_NOTE}</p>}
        <p className="muted small">Price per kg, grams for one quarter of a plate (one person, one meal), and waste (the part you throw away).</p>
        {GROUPS.map((g) => (
          <div key={g}>
            <h3 className="group-h">{GROUP_LABEL[g]}</h3>
            {data.foods.filter((f) => f.group === g).map((f) => (
              <fieldset className="food" key={f.id}>
                <legend className="food-name"><FoodName f={f} /></legend>
                <CommitNumber id={`price-${f.id}`} label="Price per kg" prefix="S/" min={0.01} value={f.price} onCommit={(n) => setFood(f.id, { price: n })} />
                <CommitNumber id={`grams-${f.id}`} label="Grams for a quarter plate" suffix="g" min={1} max={2000} value={f.quarterG} onCommit={(n) => setFood(f.id, { quarterG: n })} />
                <CommitNumber id={`waste-${f.id}`} label="Waste" suffix="%" min={0} max={90} value={f.waste} onCommit={(n) => setFood(f.id, { waste: n })} />
                <p className="small muted">Cost per meal, one person: <strong>{fmtS(C.costPerMeal(f, C.shareOf(data, f.group)))}</strong></p>
              </fieldset>
            ))}
          </div>
        ))}
        <button type="button" className="btn secondary" onClick={() => update({ foods: DEFAULT_FOODS.map((f) => ({ ...f, sample: true })) })}>
          Restore sample values
        </button>
      </div>
      <p className="disclaimer">{DISCLAIMER}</p>
    </section>
  )
}

// ---------- App shell ----------

export default function App() {
  const [data, setData] = useState(() => loadData() || { ...emptyData(), setupDone: false })
  const [tab, setTab] = useState('home')
  const [customize, setCustomize] = useState(false)
  const [storeOk, setStoreOk] = useState(true)

  useEffect(() => {
    setStoreOk(saveData(data))
  }, [data])

  const update = (patch) => setData((d) => ({ ...d, ...(typeof patch === 'function' ? patch(d) : patch) }))
  const b = useMemo(() => C.budgetTotals(data), [data])
  const plan = useMemo(() => (data.setupDone ? applySwaps(data, C.makePlan(data, data.planSeed || 0)) : null), [data])

  const startSample = () => {
    setData({ ...sampleData(), setupDone: true })
    setTab('home')
  }

  useEffect(() => {
    const wipe = () => {
      if (!window.confirm('Delete all SolPlate data on this device? This cannot be undone.')) return
      clearData()
      setData({ ...emptyData(), setupDone: false })
      setTab('home')
    }
    window.addEventListener('solplate:wipe', wipe)
    return () => window.removeEventListener('solplate:wipe', wipe)
  }, [])

  if (!data.setupDone) return <Welcome data={data} update={update} onSample={startSample} onStart={(id, open) => { update({ setupDone: true, weeklyBudget: b.weeklyBudget || data.weeklyBudget }); setCustomize(!!open); setTab(id); window.scrollTo(0, 0) }} />

  const go = (id) => {
    setCustomize(false)
    setTab(id)
    window.scrollTo(0, 0)
  }

  const screens = {
    home: <Home data={data} b={b} plan={plan} go={go} />,
    budget: <Budget data={data} update={update} b={b} />,
    plan: <Plan data={data} update={update} plan={plan} b={b} go={go} customize={customize} />,
    shopping: <Shopping data={data} update={update} plan={plan} b={b} go={go} />,
    prices: <Prices data={data} update={update} plan={plan} b={b} />,
  }

  return (
    <div className="app">
      <a href="#main" className="skip">Skip to content</a>
      <header className="top">
        <div className="brand">
          <PlateSun size={34} />
          <span>SolPlate</span>
        </div>
        {data.isSample && <span className="tag">Sample data</span>}
      </header>
      {!storeOk && <p className="banner" role="alert">This browser isn't saving your data right now, so changes may be lost on refresh.</p>}
      <main id="main" tabIndex={-1}>
        {screens[tab]}
      </main>
      <nav className="bottom" aria-label="Main">
        {NAV.map((n) => (
          <button key={n.id} type="button" aria-current={tab === n.id ? 'page' : undefined} onClick={() => go(n.id)}>
            <NavIcon name={n.icon} />
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
