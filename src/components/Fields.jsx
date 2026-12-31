import { useState } from 'react'

// Numeric field that checks its value on blur or Enter, so half-typed numbers never reach the maths.
export function CommitNumber({ id, label, value, onCommit, min = 0, max, prefix, suffix, hint, error, allowEmpty = false }) {
  const [txt, setTxt] = useState(null)
  const [err, setErr] = useState('')
  const shown = txt ?? (value === '' || value == null || Number.isNaN(value) ? '' : String(value))

  const commit = () => {
    if (txt === null) return
    const s = txt.trim().replace(',', '.')
    if (s === '') {
      if (!allowEmpty) return setErr('Enter an amount, for example 350.')
      setErr('')
      onCommit('')
      setTxt(null)
      return
    }
    const n = Number(s)
    if (!Number.isFinite(n)) return setErr('Use numbers only, for example 350 or 12.50.')
    if (n < min) return setErr(`Must be ${min} or more.`)
    if (max != null && n > max) return setErr(`Must be ${max} or less.`)
    setErr('')
    onCommit(Math.round(n * 100) / 100)
    setTxt(null)
  }

  const message = err || error
  const describedBy = [hint ? id + '-hint' : '', message ? id + '-err' : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint" id={id + '-hint'}>{hint}</p>}
      <div className={'inline-input' + (message ? ' bad' : '')}>
        {prefix && <span className="affix" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={shown}
          placeholder="0"
          onChange={(e) => {
            setTxt(e.target.value)
            setErr('')
          }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commit()
            }
          }}
          aria-invalid={message ? 'true' : undefined}
          aria-describedby={describedBy}
        />
        {suffix && <span className="affix" aria-hidden="true">{suffix}</span>}
      </div>
      {message && <p className="err" id={id + '-err'} role="alert">{message}</p>}
    </div>
  )
}

export function TextField({ id, label, value, onChange, placeholder, error }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? id + '-err' : undefined}
      />
      {error && <p className="err" id={id + '-err'} role="alert">{error}</p>}
    </div>
  )
}

export function Stepper({ id, label, value, min, max, onChange, unit = '' }) {
  return (
    <div className="stepper">
      <span id={id + '-label'} className="stepper-label">{label}</span>
      <div className="stepper-ctrl" role="group" aria-labelledby={id + '-label'}>
        <button type="button" className="round" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={'Fewer, ' + label.toLowerCase()}>−</button>
        <output id={id} aria-live="polite">{value}{unit ? ' ' + unit : ''}</output>
        <button type="button" className="round" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={'More, ' + label.toLowerCase()}>+</button>
      </div>
    </div>
  )
}
