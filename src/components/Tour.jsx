import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TOUR } from '../lib/tour.js'

const PAD = 8

// Opens each step's screen, dims the page except for one part and explains it in one sentence.
export default function Tour({ t, step, onStep, onEnd }) {
  const [box, setBox] = useState(null)
  const next = useRef(null)
  const last = step === TOUR.length - 1

  useLayoutEffect(() => {
    const target = document.querySelector(`[data-tour="${TOUR[step].spot}"]`)
    if (!target) return undefined
    const measure = () => {
      const r = target.getBoundingClientRect()
      setBox({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: Math.min(r.height, window.innerHeight * 0.42) + PAD * 2 })
    }
    window.scrollTo(0, Math.max(0, target.getBoundingClientRect().top + window.scrollY - 90))
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [step])

  useEffect(() => next.current?.focus({ preventScroll: true }), [step])

  const keys = (e) => {
    if (e.key === 'Escape') onEnd()
    if (e.key !== 'Tab') return
    const buttons = [...e.currentTarget.querySelectorAll('button')]
    const edge = e.shiftKey ? buttons[0] : buttons[buttons.length - 1]
    if (document.activeElement === edge) {
      e.preventDefault()
      ;(e.shiftKey ? buttons[buttons.length - 1] : buttons[0]).focus()
    }
  }

  return (
    <div className="tour" onKeyDown={keys}>
      {box && <div className="tour-spot" style={box} />}
      <section className="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
        <div className="tour-top">
          <span className="small muted">{t.tourStep(step + 1, TOUR.length)}</span>
          {!last && <button type="button" className="link" onClick={onEnd}>{t.tourSkip}</button>}
        </div>
        <h2 id="tour-title">{t.tour[step][0]}</h2>
        <p id="tour-text">{t.tour[step][1]}</p>
        <div className="tour-actions">
          {step > 0 && <button type="button" className="btn secondary" onClick={() => onStep(step - 1)}>{t.tourBack}</button>}
          <button type="button" className="btn" ref={next} onClick={() => (last ? onEnd() : onStep(step + 1))}>{last ? t.tourDone : t.tourNext}</button>
        </div>
      </section>
    </div>
  )
}
