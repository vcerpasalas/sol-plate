import { useState } from 'react'
import { parseMoney } from '../lib/calc.js'

// Amount field. Accepts 2200, 2,200 or 2.200 and updates the page as soon as the number makes sense.
export function MoneyField({ id, label, hint, symbol, value, min = 1, max = 1000000, error, onChange }) {
  const [text, setText] = useState(null)
  const amount = text === null ? value : parseMoney(text)
  const bad = !(amount >= min && amount <= max)
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      <div className={'inline-input big-input' + (bad ? ' bad' : '')}>
        <span className="affix" aria-hidden="true">{symbol}</span>
        <input
          id={id} type="text" inputMode="decimal" autoComplete="off"
          value={text ?? value.toLocaleString('en-US')}
          aria-invalid={bad || undefined} aria-describedby={`${hint ? id + '-hint' : ''} ${bad ? id + '-err' : ''}`.trim() || undefined}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setText(e.target.value)
            const n = parseMoney(e.target.value)
            if (n >= min && n <= max) onChange(n)
          }}
          onBlur={() => !bad && setText(null)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
      </div>
      {bad && <p className="err" id={`${id}-err`} role="alert">{error}</p>}
    </div>
  )
}

// Small number box that saves when you leave it, so half-typed numbers never reach the plan.
export function NumberBox({ id, label, value, min, max, before, after, error, onCommit }) {
  const [text, setText] = useState(null)
  const [bad, setBad] = useState(false)
  const commit = () => {
    if (text === null) return
    const n = Number(text.trim().replace(',', '.'))
    if (text.trim() === '' || !(n >= min && n <= max)) return setBad(true)
    setBad(false)
    setText(null)
    if (n !== value) onCommit(n)
  }
  return (
    <span className="number-box">
      <span className={'inline-input' + (bad ? ' bad' : '')}>
        {before && <span className="affix" aria-hidden="true">{before}</span>}
        <input
          id={id} type="text" inputMode="decimal" autoComplete="off" aria-label={label} aria-invalid={bad || undefined} aria-describedby={bad ? `${id}-err` : undefined}
          value={text ?? String(value)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => { setText(e.target.value); setBad(false) }}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        {after && <span className="affix" aria-hidden="true">{after}</span>}
      </span>
      {bad && <span className="err" id={`${id}-err`} role="alert">{error}</span>}
    </span>
  )
}

export function Stepper({ id, label, value, min, max, onChange, fewer, more }) {
  return (
    <div className="stepper">
      <span id={id + '-label'} className="stepper-label">{label}</span>
      <div className="stepper-ctrl" role="group" aria-labelledby={id + '-label'}>
        <button type="button" className="round" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={fewer}>−</button>
        <output id={id} aria-live="polite">{value}</output>
        <button type="button" className="round" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={more}>+</button>
      </div>
    </div>
  )
}
