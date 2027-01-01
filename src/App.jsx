import { useEffect, useMemo, useState } from 'react'
import PlateSun from './components/PlateSun.jsx'
import MealPlate from './components/MealPlate.jsx'
import NavIcon from './components/NavIcon.jsx'
import Tour from './components/Tour.jsx'
import { MoneyField, NumberBox, Stepper } from './components/Fields.jsx'
import * as C from './lib/calc.js'
import { applySwaps, swapOptions, swapKey, todayIndex } from './lib/meals.js'
import { loadData, saveData, clearData, emptyData, viewOf, DEFAULT_PLATE, SPLIT_KEYS, MAX_FOOD_SHARE, COUNTRIES } from './lib/data.js'
import { texts } from './lib/i18n.js'
import { TOUR } from './lib/tour.js'

const TABS = ['home', 'salary', 'plan', 'shopping', 'prices']
const pct = (x) => Math.round(x * 100)

// ---------- small shared pieces ----------

function Status({ ok, children }) {
  return (
    <p className={'status ' + (ok ? 'ok' : 'short')} role="status">
      <span className="status-icon" aria-hidden="true">{ok ? '✓' : '!'}</span>
      <span>{children}</span>
    </p>
  )
}

function Header({ t, data, update }) {
  return (
    <header className="top">
      <div className="brand"><PlateSun size={34} /><span>SolPlate</span></div>
      <div className="locale">
        <select aria-label={t.country} value={data.country} onChange={(e) => update({ country: e.target.value })}>
          {Object.keys(COUNTRIES).map((c) => <option key={c} value={c}>{t.countries[c]} · {COUNTRIES[c].symbol}</option>)}
        </select>
        <div className="switch" role="group" aria-label={t.language}>
          {[['en', 'English'], ['es', 'Español']].map(([l, full]) => (
            <button key={l} type="button" lang={l} aria-label={full} aria-pressed={data.lang === l} onClick={() => update({ lang: l })}>{l.toUpperCase()}</button>
          ))}
        </div>
      </div>
    </header>
  )
}

// Salary field and food share, used on the first screen and on My salary.
function SalaryField({ t, data, update }) {
  return (
    <MoneyField
      key={data.country} id="salary" label={t.salary} hint={`${t.salaryHint}${data.salarySet ? '' : ' ' + t.example}`}
      symbol={t.symbol} value={data.salary} error={t.salaryError} onChange={(salary) => update.money({ salary, salarySet: true })}
    />
  )
}

function ShareSlider({ id, label, hint, value, max, step, amount, onChange, tone }) {
  return (
    <div className={'share' + (tone ? ' ' + tone : '')}>
      <div className="share-head">
        <label htmlFor={id}>{label}</label>
        <strong>{value}%</strong>
      </div>
      {hint && <p className="hint">{hint}</p>}
      <input id={id} type="range" min={0} max={max} step={step} value={value} aria-valuetext={`${value}%, ${amount}`} onChange={(e) => onChange(Number(e.target.value))} />
      <p className="share-amount">{amount}</p>
    </div>
  )
}

function FoodShare({ t, data, update, b }) {
  return (
    <ShareSlider
      id="share-food" tone="food" label={t.share} hint={t.shareHint} value={data.split.food} max={MAX_FOOD_SHARE} step={1}
      amount={`${t.aMonth(t.round(b.monthlyFood))} · ${t.aWeek(t.round(b.weeklyBudget))}`}
      onChange={(food) => update.money({ split: { ...data.split, food } })}
    />
  )
}

// The answer: does it fit? When it does not, offers the share of the salary that would cover it.
function Answer({ t, data, update, plan }) {
  if (plan.covered) return <Status ok><strong>{t.yes}</strong> {t.spare(t.money(-plan.gap))}</Status>
  const need = Math.ceil(((plan.cheapestWeekly * C.WEEKS_PER_MONTH) / data.salary) * 100)
  return (
    <>
      <Status ok={false}><strong>{t.no}</strong> {t.short(t.money(plan.gap))}</Status>
      {need <= MAX_FOOD_SHARE ? (
        <>
          <button type="button" className="btn secondary" onClick={() => update.money({ split: { ...data.split, food: need } })}>{t.useShare(need)}</button>
          <p className="small muted">{t.neverLess}</p>
        </>
      ) : <p className="small">{t.tooHigh(need)}</p>}
    </>
  )
}

function CantPlan({ t, plan, go }) {
  return (
    <div className="gap" role="alert">
      <h2>{t.cantPlan}</h2>
      <p>{t.errors[plan.error]}</p>
      {go && <button type="button" className="btn" onClick={() => go('plan', true)}>{t.fix}</button>}
    </div>
  )
}

const platePartsFor = (data, s) => {
  const veg = C.shareOf(data, 'veg')
  return [
    { food: s.veg, group: 'veg', pct: veg },
    { food: s.veg2, group: 'veg', pct: veg },
    { food: s.protein, group: 'protein', pct: data.plate.protein },
    { food: s.carb, group: 'carb', pct: data.plate.carb },
  ]
}

// Short way back to the summary, with the number people care about.
function BackToSummary({ t, data, plan, go }) {
  const share = pct((plan.weekly * C.WEEKS_PER_MONTH) / data.salary)
  return (
    <button type="button" className="to-summary" onClick={() => go('home')}>
      <span>{t.backToSummary(share)}</span>
      <strong>{t.seeSummary} →</strong>
    </button>
  )
}

// ---------- First screen ----------

function Welcome({ t, data, update, b, plan, start }) {
  return (
    <>
      <h1>{t.tagline}</h1>
      <p className="lead">{t.intro}</p>
      <div className="card welcome-card">
        <SalaryField t={t} data={data} update={update} />
        <FoodShare t={t} data={data} update={update} b={b} />
        <div className="verdict">
          {plan.error ? <CantPlan t={t} plan={plan} go={start} /> : (
            <>
              <p>{t.weekCosts}</p>
              <p className="price-sign">{t.money(plan.weekly)}</p>
              <Answer t={t} data={data} update={update} plan={plan} />
            </>
          )}
        </div>
      </div>
      <button type="button" className="btn" onClick={() => start('plan')}>{t.planWeek}</button>
      <button type="button" className="link center" onClick={() => start('plan', true)}>{t.allergies}</button>
      <p className="muted small">{t.estimates}</p>
    </>
  )
}

// ---------- Summary ----------

function Home({ t, data, update, plan, go, startTour, wipe }) {
  if (plan.error) return <CantPlan t={t} plan={plan} go={go} />
  const today = plan.slots[todayIndex() * data.mealsPerDay]
  const spend = C.spendByGroup(plan.shopping)
  const top = spend.reduce((a, s) => (s.cost > a.cost ? s : a))
  const monthly = plan.weekly * C.WEEKS_PER_MONTH
  return (
    <>
      <h1>{t.doesItFit}</h1>
      <div className="based-on">
        <span className="muted">{t.basedOn(t.round(data.salary))}</span>
        <button type="button" className="btn secondary small-btn" onClick={wipe}>↺ {t.startOver}</button>
      </div>
      <div className="card"><Answer t={t} data={data} update={update} plan={plan} /></div>

      <div className="card" data-tour="summary">
        <h2>{t.where}</h2>
        <p>{t.monthlyUse(t.round(monthly), pct(monthly / data.salary))}</p>
        <div className="money-bar" aria-hidden="true">
          {spend.map((s) => <span key={s.group} className={'g-' + s.group} style={{ flexGrow: s.cost }} />)}
        </div>
        <ul className="spend">
          {spend.map((s) => (
            <li key={s.group} className={'g-' + s.group}>
              <span className="spend-name">{t.groups[s.group]}</span>
              <strong>{t.aWeek(t.money(s.cost))}</strong>
              <span className="small muted">{pct(s.share)}% {t.ofMoney} · {data.plate[s.group]}% {t.ofPlate}</span>
            </li>
          ))}
        </ul>
        <p className="callout">{t.insight(t.groups[top.group], pct(top.share), data.plate[top.group])} {t.insightTip}</p>
      </div>

      <div className="card plate-card">
        <p className="muted">{t.today}</p>
        <MealPlate parts={platePartsFor(data, today)} size={270} label={t.mealTitle(today)} />
        <h2>{t.mealTitle(today)}</h2>
      </div>
      <button type="button" className="btn" onClick={() => go('plan')}>{t.seeWeek}</button>
      <button type="button" className="link center" onClick={startTour}>{t.tourAgain}</button>
    </>
  )
}

// ---------- My salary ----------

function Salary({ t, data, update, b, plan, wipe }) {
  const assigned = SPLIT_KEYS.reduce((a, k) => a + data.split[k], 0)
  const of = (p) => t.round((data.salary * p) / 100)
  return (
    <>
      <h1>{t.salaryTitle}</h1>
      <p className="lead">{t.salaryLead}</p>
      <div className="card" data-tour="split">
        <SalaryField t={t} data={data} update={update} />
        <div className="money-bar split" aria-hidden="true">
          {SPLIT_KEYS.map((k) => <span key={k} className={'s-' + k} style={{ flexGrow: data.split[k] }} />)}
          {assigned < 100 && <span className="s-left" style={{ flexGrow: 100 - assigned }} />}
        </div>
        {SPLIT_KEYS.map((k) => (
          <ShareSlider
            key={k} id={`split-${k}`} tone={k} label={t.split[k]} value={data.split[k]} max={k === 'food' ? MAX_FOOD_SHARE : 100} step={k === 'food' ? 1 : 5}
            amount={k === 'food' ? `${t.aMonth(of(data.split[k]))} · ${t.aWeek(t.round(b.weeklyBudget))}` : t.aMonth(of(data.split[k]))}
            onChange={(v) => update.money({ split: { ...data.split, [k]: v } })}
          />
        ))}
        <Status ok={assigned <= 100}>
          {assigned > 100 ? t.splitOver(assigned - 100) : assigned < 100 ? t.splitLeft(100 - assigned, of(100 - assigned)) : t.splitDone}
        </Status>
        <p className="small muted">{t.splitNote}</p>
      </div>
      {!plan.error && (
        <div className="card">
          <p>{t.weekCosts} <strong>{t.money(plan.weekly)}</strong></p>
          <Answer t={t} data={data} update={update} plan={plan} />
        </div>
      )}
      <div className="card">
        <h2>{t.yourData}</h2>
        <p>{t.privacy}</p>
        <button type="button" className="link danger-link" onClick={wipe}>{t.wipe}</button>
      </div>
    </>
  )
}

// ---------- My week ----------

const DOT = { orange: '#F28C28', green: '#2F8F4E', red: '#D7372B', purple: '#8E4EC6', white: '#F1F5E4' }

function SwapList({ t, data, plan, sheet, planned, onPick, onBack, onClose }) {
  const { i, role } = sheet
  return (
    <section className="swap-sheet" aria-label={t.swap}>
      <div className="sheet-head">
        <h3>{t.swap}: {t.name(plan.slots[i][role])}</h3>
        <button type="button" className="link" onClick={onClose}>{t.close}</button>
      </div>
      <p className="small muted">{t.swapLead}</p>
      {!planned && <button type="button" className="btn secondary" onClick={onBack}>{t.back}</button>}
      <ul className="opts">
        {swapOptions(data, plan, i, role).map((o) => (
          <li key={o.food.id}>
            <button type="button" className="opt" disabled={!o.ok} onClick={() => onPick(o.food.id)}>
              <span className="opt-name">{t.name(o.food)}</span>
              {o.ok ? (
                <span className={'opt-week ' + (o.delta < 0.005 ? 'good' : 'more')}>
                  {t.week(t.money(o.weekly))} · {Math.abs(o.delta) < 0.005 ? t.sameCost : o.delta < 0 ? t.saves(t.money(-o.delta)) : t.adds(t.money(o.delta))}
                </span>
              ) : <span className="small">{t.reasons[o.reason]}</span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Plan({ t, data, update, plan, go, openSettings }) {
  const [day, setDay] = useState(todayIndex)
  const [sheet, setSheet] = useState(null) // { i, role } while choosing a swap
  useEffect(() => {
    if (openSettings) document.getElementById('settings')?.scrollIntoView()
  }, [openSettings])
  const change = (patch) => { update(patch); setSheet(null) }
  const M = data.mealsPerDay
  const colors = plan.error ? [] : C.colorsOfDay(plan.slots, day, M)

  return (
    <>
      <h1>{t.nav.plan}</h1>
      {plan.error ? <CantPlan t={t} plan={plan} /> : (
        <>
          <p className="lead">{t.weekLead}</p>
          <div className="day-strip" data-tour="days" role="group" aria-label={t.chooseDay}>
            {t.days.map((d, n) => (
              <button key={d} type="button" className={'day-chip' + (n === day ? ' on' : '')} aria-pressed={n === day} onClick={() => { setDay(n); setSheet(null) }}>
                {d}{n === todayIndex() && <span className="day-today">{t.todayTag}</span>}
              </button>
            ))}
          </div>
          <p className="color-dots">
            <strong>{t.colorCount(colors.length)}</strong>
            {colors.map((c) => <span key={c}><i style={{ background: DOT[c] }} aria-hidden="true" />{t.colors[c]}</span>)}
          </p>

          {plan.slots.slice(day * M, (day + 1) * M).map((s, m) => {
            const i = day * M + m
            return (
              <article className="card meal-card" key={i}>
                <p className="muted">{t.meal(m + 1)}</p>
                <MealPlate parts={platePartsFor(data, s)} size={290} label={t.mealTitle(s)} />
                <h2>{t.mealTitle(s)}</h2>
                <div className="food-taps" data-tour={m === 0 ? 'swap' : undefined}>
                  {C.ROLES.map((role) => {
                    const open = sheet?.i === i && sheet.role === role
                    return (
                      <button type="button" key={role} className={'food-tap g-' + C.GROUP_OF[role]} aria-expanded={open} aria-label={`${t.swap}: ${t.name(s[role])}`} onClick={() => setSheet(open ? null : { i, role })}>
                        <span>{t.name(s[role])}</span>
                        <span className="small muted">{data.swaps[swapKey(i, role)] ? t.swapped : t.swap}</span>
                      </button>
                    )
                  })}
                </div>
                {sheet?.i === i && (
                  <SwapList
                    t={t} data={data} plan={plan} sheet={sheet} planned={!data.swaps[swapKey(i, sheet.role)]} onClose={() => setSheet(null)}
                    onPick={(id) => change((d) => ({ swaps: { ...d.swaps, [swapKey(i, sheet.role)]: id } }))}
                    onBack={() => change((d) => ({ swaps: Object.fromEntries(Object.entries(d.swaps).filter(([k]) => k !== swapKey(i, sheet.role))) }))}
                  />
                )}
              </article>
            )
          })}

          <div className="card">
            <p>{t.weekCosts} <strong>{t.money(plan.weekly)}</strong></p>
            <Answer t={t} data={data} update={update} plan={plan} />
            {plan.usingCheapest && <p className="small muted">{t.cheapest}</p>}
          </div>
          <div className="stack">
            <button type="button" className="btn" onClick={() => go('shopping')}>{t.seeList}</button>
            <button type="button" className="btn secondary" onClick={() => change((d) => ({ planSeed: d.planSeed + 1, swaps: {} }))}>{t.otherMix}</button>
          </div>

          <details className="card">
            <summary>{t.variety} <span className="small muted">{t.goalsMet(plan.goals.filter((g) => g.met).length, plan.goals.length)}</span></summary>
            <ul className="goals">
              {plan.goals.map((g) => {
                const [line, goal] = t.goal[g.id](g.value, g.goal)
                return (
                  <li key={g.id} className={g.met ? 'met' : 'missed'}>
                    <span className="status-icon" aria-hidden="true">{g.met ? '✓' : '!'}</span>
                    <span>{line}<span className="small muted">{goal}</span></span>
                  </li>
                )
              })}
            </ul>
            <p className="small muted">{t.goalsNote}</p>
          </details>
        </>
      )}

      <details className="card" id="settings" open={openSettings || !!plan.error || undefined}>
        <summary>{t.customize}</summary>
        <Stepper id="people" label={t.people} value={data.people} min={1} max={8} fewer={`${t.fewer}: ${t.people}`} more={`${t.more}: ${t.people}`} onChange={(people) => change({ people })} />
        <Stepper id="meals" label={t.meals} value={M} min={1} max={3} fewer={`${t.fewer}: ${t.meals}`} more={`${t.more}: ${t.meals}`} onChange={(mealsPerDay) => change({ mealsPerDay, swaps: {} })} />
        <h3>{t.exclude}</h3>
        <p className="small muted">{t.excludeHint}</p>
        {C.GROUPS.map((g) => (
          <fieldset key={g} className="fs">
            <legend>{t.groups[g]}</legend>
            {data.foods.filter((f) => f.group === g).map((f) => {
              const out = data.excluded.includes(f.id)
              return (
                <button key={f.id} type="button" className="chip-btn" aria-pressed={out} onClick={() => change((d) => ({ excluded: out ? d.excluded.filter((x) => x !== f.id) : [...d.excluded, f.id] }))}>
                  {t.name(f)}{out ? ` (${t.excluded})` : ''}
                </button>
              )
            })}
          </fieldset>
        ))}
      </details>
    </>
  )
}

// ---------- Shopping ----------

function Shopping({ t, data, update, plan, go }) {
  if (plan.error) return <CantPlan t={t} plan={plan} go={go} />
  const { rows, total } = plan.shopping
  return (
    <>
      <h1>{t.shopTitle}</h1>
      <p className="lead">{t.shopLead(data.people)}</p>
      <div className="card" data-tour="list">
        {C.GROUPS.map((g) => (
          <section key={g}>
            <h2 className={'list-head g-' + g}>{t.groups[g]}</h2>
            {rows.filter((r) => r.food.group === g).map((r) => {
              const done = !!data.ticks[r.food.id]
              return (
                <label className={'row' + (done ? ' done' : '')} key={r.food.id}>
                  <input type="checkbox" className="tick" checked={done} aria-label={`${t.bought}: ${t.name(r.food)}`} onChange={() => update((d) => ({ ticks: { ...d.ticks, [r.food.id]: !done } }))} />
                  <span><span className="row-name">{t.name(r.food)}</span><span className="small muted">{t.inMeals(r.uses)}</span></span>
                  <span className="row-qty">{t.amount(r)}</span>
                  <span className="row-cost">{t.money(r.cost)}</span>
                </label>
              )
            })}
          </section>
        ))}
        <dl className="totals">
          <div><dt>{t.total}</dt><dd>{t.money(total)}</dd></div>
          <div><dt>{t.budget}</dt><dd>{t.money(plan.weeklyBudget)}</dd></div>
        </dl>
        <Status ok={plan.covered}>{plan.covered ? t.left(t.money(-plan.gap)) : t.short(t.money(plan.gap))}</Status>
      </div>
      <p className="small muted">{t.estimates}</p>
    </>
  )
}

// ---------- Prices ----------

function PriceRise({ t, data, plan }) {
  const [id, setId] = useState('p-pollo')
  const [rise, setRise] = useState(0)
  const r = C.priceShock(data, plan, id, rise)
  const over = r.newWeekly - plan.weeklyBudget
  return (
    <div className="card">
      <h2>{t.rise}</h2>
      <label htmlFor="rise-food">{t.food}</label>
      <select id="rise-food" value={id} onChange={(e) => setId(e.target.value)}>
        {C.GROUPS.map((g) => (
          <optgroup key={g} label={t.groups[g]}>
            {data.foods.filter((f) => f.group === g).map((f) => <option key={f.id} value={f.id}>{t.name(f)}</option>)}
          </optgroup>
        ))}
      </select>
      <label htmlFor="rise-pct">{t.riseBy(rise)}</label>
      <input id="rise-pct" type="range" min={0} max={50} step={5} value={rise} onChange={(e) => setRise(Number(e.target.value))} />
      {rise > 0 && (r.uses === 0 ? <p className="callout">{t.notInWeek}</p> : (
        <div role="status">
          <p>{t.newTotal} <strong className="big">{t.money(r.newWeekly)}</strong></p>
          <p className="small muted">{t.moreThan(t.money(r.extra), t.money(plan.weekly))}</p>
          <Status ok={over <= 0}>{over <= 0 ? t.stillFits : t.noLongerFits(t.money(over))}</Status>
          <p className="callout">{r.swap ? t.bestSwap(t.name(r.swap.to), t.money(r.swap.saving)) : t.noSwap}</p>
        </div>
      ))}
    </div>
  )
}

function PlateShares({ t, data, update }) {
  const [draft, setDraft] = useState(data.plate)
  const total = C.GROUPS.reduce((a, g) => a + draft[g], 0)
  const set = (next) => {
    setDraft(next)
    if (C.GROUPS.reduce((a, g) => a + next[g], 0) === 100) update({ plate: next })
  }
  return (
    <>
      <h3>{t.plateTitle}</h3>
      <p className="small muted">{t.plateHint}</p>
      {C.GROUPS.map((g) => (
        <div className="price-row" key={g}>
          <span>{t.groups[g]}</span>
          <NumberBox id={`plate-${g}`} label={t.groups[g]} value={draft[g]} min={5} max={90} after="%" error={t.numberError(5, 90)} onCommit={(n) => set({ ...draft, [g]: n })} />
        </div>
      ))}
      {total !== 100 && <Status ok={false}>{t.plateSum(total)}</Status>}
      <button type="button" className="link" onClick={() => set(DEFAULT_PLATE)}>{t.plateReset}</button>
    </>
  )
}

function Prices({ t, data, update, plan }) {
  const own = data.prices[data.country]
  const setPrices = (prices) => update((d) => ({ prices: { ...d.prices, [d.country]: prices } }))
  const setPortion = (id, patch) => update((d) => ({ portions: { ...d.portions, [id]: { ...d.portions[id], ...patch } } }))
  return (
    <>
      <h1>{t.pricesTitle}</h1>
      <p className="lead">{t.pricesLead(t.unit)}</p>
      <div className="card">
        {C.GROUPS.map((g) => (
          <section key={g}>
            <h2 className={'list-head g-' + g}>{t.groups[g]}</h2>
            {data.foods.filter((f) => f.group === g).map((f) => (
              <div className="price-row" data-tour={f.id === 'v-zanahoria' ? 'price' : undefined} key={f.id}>
                <span>{t.name(f)}<span className="small muted">{f.sample ? t.estimateTag : t.yoursTag}</span></span>
                <NumberBox
                  key={data.country} id={`price-${f.id}`} label={`${t.name(f)}, ${t.symbol} / ${t.unit}`} before={t.symbol} after={`/${t.unit}`}
                  value={Math.round(t.perUnit(f.price) * 100) / 100} min={0.01} max={999} error={t.priceError}
                  onCommit={(n) => setPrices({ ...own, [f.id]: t.perKilo(n) })}
                />
              </div>
            ))}
          </section>
        ))}
        {Object.keys(own).length > 0 && <button type="button" className="link" onClick={() => setPrices({})}>{t.resetPrices}</button>}
      </div>

      {!plan.error && <PriceRise t={t} data={data} plan={plan} />}

      <details className="card">
        <summary>{t.advanced}</summary>
        <PlateShares t={t} data={data} update={update} />
        <h3>{t.portions}</h3>
        <p className="small muted">{t.portionsHint}</p>
        {data.foods.map((f) => (
          <div className="portion-row" key={f.id}>
            <span>{t.name(f)}</span>
            <NumberBox id={`grams-${f.id}`} label={`${t.name(f)}, ${t.grams}`} value={f.quarterG} min={10} max={500} after="g" error={t.numberError(10, 500)} onCommit={(quarterG) => setPortion(f.id, { quarterG })} />
            <NumberBox id={`waste-${f.id}`} label={`${t.name(f)}, ${t.waste}`} value={f.waste} min={0} max={80} after="%" error={t.numberError(0, 80)} onCommit={(waste) => setPortion(f.id, { waste })} />
          </div>
        ))}
      </details>
    </>
  )
}

// ---------- App ----------

const SCREENS = { home: Home, salary: Salary, plan: Plan, shopping: Shopping, prices: Prices }

export default function App() {
  const [saved, setSaved] = useState(() => loadData() || emptyData())
  const [tab, setTab] = useState('home')
  const [openSettings, setOpenSettings] = useState(false)
  const [step, setStep] = useState(null) // tour step, or null when it is closed
  useEffect(() => saveData(saved), [saved])

  const data = useMemo(() => viewOf(saved), [saved])
  const t = useMemo(() => texts(saved.lang, saved.country), [saved.lang, saved.country])
  const b = C.budgetTotals(data)
  const plan = useMemo(() => applySwaps(data, C.makePlan(data, data.planSeed)), [data])
  useEffect(() => {
    document.documentElement.lang = saved.lang
    document.title = `SolPlate · ${t.tagline.replace(/\.$/, '')}`
  }, [saved.lang, t])

  const change = (patch) => setSaved((d) => ({ ...d, ...(typeof patch === 'function' ? patch(d) : patch) }))
  const money = (patch) => change((d) => ({ money: { ...d.money, [d.country]: { ...d.money[d.country], ...patch } } }))
  const update = Object.assign(change, { money })
  const go = (id, settings = false) => {
    setOpenSettings(settings)
    setTab(id)
    window.scrollTo(0, 0)
  }
  const showStep = (n) => { setStep(n); go(TOUR[n].tab) }
  const endTour = () => { setStep(null); update({ tourDone: true }) }
  const start = (id, settings) => {
    update({ setupDone: true })
    if (!settings && !saved.tourDone && !plan.error) showStep(0)
    else go(id, settings)
  }
  const wipe = () => {
    if (!window.confirm(t.wipeAsk)) return
    clearData()
    setSaved({ ...emptyData(), lang: saved.lang, country: saved.country })
    go('home')
  }

  const Screen = SCREENS[tab]
  const common = { t, data, update, b, plan, go }
  const touring = step !== null
  return (
    <div className={'app' + (saved.setupDone ? '' : ' setup')}>
      <div inert={touring}><Header t={t} data={data} update={update} /></div>
      <main id="main" inert={touring}>
        {saved.setupDone ? <Screen {...common} openSettings={openSettings} wipe={wipe} startTour={() => showStep(0)} /> : <Welcome {...common} start={start} />}
        {saved.setupDone && tab !== 'home' && !plan.error && <BackToSummary {...common} />}
        <p className="disclaimer">{t.disclaimer}</p>
      </main>
      {saved.setupDone && (
        <nav className="bottom" inert={touring}>
          {TABS.map((id) => (
            <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>
              <NavIcon name={id} />{t.nav[id]}
            </button>
          ))}
        </nav>
      )}
      {touring && <Tour t={t} step={step} onStep={showStep} onEnd={endTour} />}
    </div>
  )
}
