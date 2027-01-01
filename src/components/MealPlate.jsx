import { useId } from 'react'

// One meal as a divided plate: vegetables on the left, protein and carbohydrates on the right,
// each section sized by its share and filled with drawings of the actual food.
const INK = '#3A1B3D'
const TINT = { veg: '#CDE8C4', protein: '#F8D3C4', carb: '#F9E3A6' }
const S = { stroke: INK, strokeWidth: 1.1, strokeLinejoin: 'round', strokeLinecap: 'round' }
const L = { ...S, fill: 'none', strokeWidth: 0.9, opacity: 0.55 }

// Seeds for mounds of grains, so rice, quinoa, beans and lentils read as a serving.
const MOUND = [[-10, 7], [-5, 9], [0, 8], [5, 9], [10, 7], [-12, 2], [-7, 3], [-2, 3], [3, 3], [8, 3], [12, 1], [-8, -3], [-3, -2], [2, -3], [7, -3], [-4, -8], [1, -8], [5, -8]]
const mound = (base, seed, rx, ry) => (
  <>
    <path d="M-16 8 Q-15-13 0-13 Q15-13 16 8 Q0 15-16 8Z" fill={base} {...S} />
    {MOUND.map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={seed} stroke={INK} strokeWidth=".55" transform={`rotate(${(i * 47) % 180} ${x} ${y})`} />)}
  </>
)
const steak = (fill, edge) => (
  <>
    <path d="M-14-3 Q-12-14 0-12 Q14-13 15-1 Q15 12 2 11 Q-3 10-7 11 Q-16 10-14-3Z" fill={edge} {...S} />
    <path d="M-10-2 Q-9-9 0-8 Q10-9 11-1 Q11 7 2 7 Q-10 8-10-2Z" fill={fill} />
    <path d="M-5-3 l5 3 M2-5 l5 3 M-3 3 l5 2" {...L} />
  </>
)

const ART = {
  'v-zanahoria': (<>
    <path d="M-6-8 Q-12-17-15-13 M-6-8 Q-8-18-3-17 M-6-8 Q0-17 3-13" fill="none" stroke="#2F8F4E" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M-10-5 Q-6-12 0-9 Q8-2 14 14 Q-3 9-10-5Z" fill="#F28C28" {...S} /><path d="M-5-3 l4-3 M0 3 l5-3 M5 8 l4-2" {...L} />
  </>),
  'v-zapallo': (<>
    <path d="M0-10 Q1-16 5-16" fill="none" stroke="#2F8F4E" strokeWidth="3.4" strokeLinecap="round" />
    <ellipse cy="1" rx="16" ry="12" fill="#EE9B1E" {...S} /><path d="M0-11 V13 M-3-11 Q-12 1-3 13 M3-11 Q12 1 3 13" {...L} />
  </>),
  'v-espinaca': (<>
    {[[-7, -28], [7, 28], [0, 0]].map(([x, a], i) => (
      <g key={i} transform={`translate(${x} ${i === 2 ? 1 : 0}) rotate(${a})`}><path d="M0 14 V7 M0 8 Q-9 3-7-6 Q-5-13 0-15 Q5-13 7-6 Q9 3 0 8Z" fill="#3B9B52" {...S} /><path d="M0 8 V-10 M0 0 l4-4 M0 2 l-4-4" {...L} /></g>
    ))}
  </>),
  'v-tomate': (<>
    <circle cy="1" r="14" fill="#DB3B2D" {...S} /><path d="M0-8 L-7-13 L-2-12 L0-17 L2-12 L7-13Z" fill="#2F8F4E" {...S} /><path d="M-9 0 Q-9-5-5-7" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".75" />
  </>),
  'v-cebolla': (<>
    <path d="M0-16 Q2-9 9-6 Q17 0 11 9 Q6 14 0 14 Q-6 14-11 9 Q-17 0-9-6 Q-2-9 0-16Z" fill="#A45BC4" {...S} /><path d="M0-9 V13 M-3-7 Q-10 2-4 13 M3-7 Q10 2 4 13" {...L} stroke="#fff" opacity=".8" />
  </>),
  'v-brocoli': (<>
    <path d="M-4 0 L-5 14 H5 L4 0Z" fill="#A9CF7B" {...S} />
    <path d="M-10 4 Q-17 2-15-4 Q-15-10-9-10 Q-7-16 0-15 Q7-16 9-10 Q15-10 15-4 Q17 2 10 4 Q5 7 0 4 Q-5 7-10 4Z" fill="#358F48" {...S} /><path d="M-9-3 q3-4 6 0 M2-7 q3-4 6 0 M-2 0 q3-3 6 0" {...L} />
  </>),
  'v-vainita': (<>
    {[-9, 0, 9].map((x, i) => <g key={i} transform={`translate(${x * 0.6} ${x * 0.45}) rotate(${-32 + i * 6})`}><path d="M-15 0 Q0-8 15-1 Q0 5-15 0Z" fill="#62B045" {...S} /><path d="M-7-1.5h.1 M0-2h.1 M7-1.5h.1" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity=".5" /></g>)}
  </>),
  'v-repollo': (<>
    <circle r="15" fill="#DDEDB6" {...S} /><path d="M0 14 Q-3 0 0-14 M-1 4 Q-8 2-13-4 M0-2 Q7-3 11-9 M-1 9 Q6 8 13 3 M-1-6 Q-5-8-8-12" {...L} /><path d="M-15 2 Q-10 15 0 15 Q-9 9-9-1Z" fill="#B9D987" {...S} />
  </>),
  'p-huevo': (<>
    <path d="M-15 0 Q-16-10-6-11 Q2-16 9-10 Q17-7 15 2 Q15 11 5 11 Q-2 15-8 10 Q-15 9-15 0Z" fill="#fff" {...S} /><circle r="6.2" fill="#F7B21B" {...S} /><path d="M-3-1 Q-2-4 1-4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
  </>),
  'p-pollo': (<>
    <path d="M5 5 L13 13" stroke={INK} strokeWidth="6.4" strokeLinecap="round" /><path d="M5 5 L13 13" stroke="#FFF7EA" strokeWidth="4.2" strokeLinecap="round" /><circle cx="14.5" cy="11.5" r="2.6" fill="#FFF7EA" {...S} /><circle cx="11.5" cy="14.5" r="2.6" fill="#FFF7EA" {...S} />
    <path d="M-13-8 Q-8-17 2-13 Q13-8 9 3 Q7 8 1 8 Q-12 8-14-1 Q-15-5-13-8Z" fill="#D98A45" {...S} /><path d="M-8-5 Q-5-10 0-9" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".7" />
  </>),
  'p-bonito': (<>
    <path d="M9 0 L17-8 Q14 0 17 8Z" fill="#5B82B5" {...S} /><path d="M-16 1 Q-7-11 10-1 L10 1 Q-6 13-16 1Z" fill="#7BA0CE" {...S} /><path d="M-14 3 Q-5 8 8 1 Q-5 12-14 3Z" fill="#E8F0F8" /><circle cx="-10" cy="0" r="1.5" fill={INK} /><path d="M-5-5 Q-2 0-5 5 M0-4 l3 3 M4-3 l3 2" {...L} />
  </>),
  'p-caballa': (<>
    <path d="M-15-5 V7 Q-15 13 0 13 Q15 13 15 7 V-5Z" fill="#C9D2DC" {...S} /><ellipse cy="-5" rx="15" ry="6.5" fill="#EEF2F6" {...S} /><path d="M-9-5 Q-3-10 6-5 L10-8 V-2 L6-5 Q-3 0-9-5Z" fill="#6C8EBF" {...S} strokeWidth=".8" /><path d="M-15 3 Q0 10 15 3" {...L} />
  </>),
  'p-pavita': steak('#F4D3B4', '#DDA777'),
  'p-cerdo': steak('#F2A79B', '#FBE4DC'),
  'p-higado': steak('#8F3F35', '#6F2B25'),
  'p-carne': (<>
    <ellipse cy="1" rx="15" ry="11" fill="#9C4A33" {...S} /><path d="M-10-2 h.1 M-4-5 h.1 M3-4 h.1 M9-1 h.1 M-7 4 h.1 M0 2 h.1 M6 5 h.1" stroke="#5E2519" strokeWidth="2.6" strokeLinecap="round" /><path d="M-9-5 l5 11 M-1-9 l6 18 M7-8 l4 9" {...L} />
  </>),
  'c-arroz': mound('#FFFDF6', '#fff', 2.5, 1.1),
  'c-quinua': mound('#E9CF92', '#F6E6BC', 1.5, 1.4),
  'p-lentejas': mound('#A9652F', '#C98445', 2.5, 1.9),
  'p-frijoles': mound('#6B2F25', '#8E4536', 3, 1.8),
  'c-papa': (<>
    <ellipse cx="-4" cy="-3" rx="11" ry="8.5" fill="#D9B679" {...S} transform="rotate(-18 -4 -3)" /><ellipse cx="4" cy="5" rx="11" ry="8" fill="#E6C78D" {...S} transform="rotate(12 4 5)" /><path d="M0 4h.1 M7 7h.1 M8 2h.1 M-8-5h.1" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity=".5" />
  </>),
  'c-camote': (<>
    <path d="M-16 3 Q-9-12 5-9 Q15-7 16-1 Q9 11-4 10 Q-13 9-16 3Z" fill="#B8553B" {...S} /><ellipse cx="8" cy="-1" rx="6" ry="7.5" fill="#F39A3D" {...S} transform="rotate(14 8 -1)" /><path d="M-9 1 l4-2 M-6 6 l4-1" {...L} />
  </>),
  'c-fideos': (<>
    <ellipse cy="2" rx="16" ry="11" fill="#F0C452" {...S} />{[[-5, 0], [5, 3], [0, -4]].map(([x, y], i) => <g key={i} fill="none" stroke={INK} strokeWidth=".8" opacity=".65"><ellipse cx={x} cy={y} rx="7.5" ry="4.8" /><ellipse cx={x} cy={y} rx="4.4" ry="2.5" /></g>)}
  </>),
  'c-choclo': (<g transform="rotate(28)">
    <ellipse cy="-3" rx="7.5" ry="13" fill="#F8CF37" {...S} /><path d="M-3.5-14 V8 M0-16 V9 M3.5-14 V8 M-7-8 H7 M-7.5-3 H7.5 M-7 2 H7" {...L} strokeWidth=".7" /><path d="M0 14 Q-13 9-10-5 Q-5 2 0 14Z" fill="#6DB14C" {...S} /><path d="M0 14 Q13 9 10-5 Q5 2 0 14Z" fill="#5A9E3E" {...S} />
  </g>),
  'c-yuca': (<>
    {[-8, 0, 8].map((y, i) => <g key={i} transform={`translate(${i === 1 ? 2 : -1} ${y}) rotate(${-10 + i * 7})`}><rect x="-14" y="-3.8" width="28" height="7.6" rx="3" fill="#FBF3D9" {...S} /><path d="M-9 0 h13" {...L} /></g>)}
  </>),
}

// Foods served as loose grains fill their section instead of repeating one drawing.
const GRAIN = {
  'c-arroz': { base: '#F6EFDC', seeds: ['#FFFFFF', '#FFFDF3'], rx: 5, ry: 2.1, gap: 8 },
  'c-quinua': { base: '#D9B877', seeds: ['#F3DFB0', '#FFF3D2', '#8A5A3C'], rx: 2.5, ry: 2.3, gap: 6.4 },
  'p-lentejas': { base: '#8E5226', seeds: ['#C98445', '#B9743A'], rx: 4.7, ry: 3.5, gap: 9 },
  'p-frijoles': { base: '#52201A', seeds: ['#8E4536', '#7B382C'], rx: 7, ry: 4.3, gap: 12 },
}
// Big pieces are drawn larger and fewer times than small vegetables.
const PIECE = {
  'p-pollo': 2.35, 'p-bonito': 2.35, 'p-caballa': 2.2, 'p-pavita': 2.3, 'p-cerdo': 2.3, 'p-higado': 2.3, 'p-carne': 2.1, 'p-huevo': 2,
  'c-papa': 1.9, 'c-camote': 1.9, 'c-choclo': 2, 'c-yuca': 1.9, 'c-fideos': 2.1,
  'v-zapallo': 1.45, 'v-repollo': 1.5, 'v-brocoli': 1.5, 'v-espinaca': 1.6, 'v-vainita': 1.6, 'v-zanahoria': 1.5, 'v-tomate': 1.4, 'v-cebolla': 1.4,
}

const C = 140
const R = 114
const rad = (deg) => ((deg - 90) * Math.PI) / 180
const at = (deg, d) => [C + d * Math.cos(rad(deg)), C + d * Math.sin(rad(deg))]
const wedge = (from, sweep, r) => {
  if (sweep >= 359.9) return `M${C - r} ${C} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`
  const [x1, y1] = at(from, r)
  const [x2, y2] = at(from + sweep, r)
  return `M${C} ${C} L${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`
}
// Repeatable random numbers, so the same meal always looks the same.
const rng = (text) => {
  let h = 7
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 2147483647
  return () => ((h = (h * 48271) % 2147483647) / 2147483647)
}
// Staggered points that cover a wedge.
function points(from, sweep, gap, spill, random) {
  const out = []
  for (let row = 0, y = C - R; y <= C + R; y += gap * 0.86, row++) {
    for (let x = C - R + (row % 2 ? gap / 2 : 0); x <= C + R; x += gap) {
      const px = x + (random() - 0.5) * gap * 0.35
      const py = y + (random() - 0.5) * gap * 0.35
      const dist = Math.hypot(px - C, py - C)
      const angle = (Math.atan2(py - C, px - C) * 180) / Math.PI + 90
      const rel = (((angle - from) % 360) + 360) % 360
      if (dist < R + spill && rel < sweep) out.push([px, py])
    }
  }
  return out
}

function Filling({ food, from, sweep }) {
  const random = rng(food.id)
  const grain = GRAIN[food.id]
  if (grain) {
    return (
      <>
        <path d={wedge(from, sweep, R + 2)} fill={grain.base} />
        {points(from, sweep, grain.gap, 4, random).map(([x, y], i) => (
          <ellipse key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} rx={grain.rx} ry={grain.ry} fill={grain.seeds[i % grain.seeds.length]} stroke={INK} strokeWidth=".7" strokeOpacity=".7" transform={`rotate(${Math.round(random() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})`} />
        ))}
      </>
    )
  }
  const scale = (PIECE[food.id] || 1.6) * Math.min(1, Math.max(0.6, Math.sqrt(sweep / 90)))
  const small = food.group === 'veg'
  // Small vegetables are piled up. Large pieces sit side by side: one in the middle and one toward each edge.
  const spots = small
    ? points(from, sweep, 23 * scale, -8, random)
    : [[from + sweep * 0.24, R * 0.74, 0.8], [from + sweep * 0.77, R * 0.75, 0.8], [from + sweep / 2, R * 0.5, 1]].map(([a, d, k]) => [...at(a, d), k])
  return spots.map(([x, y, k = 1], i) => (
    <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round((random() - 0.5) * (small ? 70 : 36))}) scale(${(scale * k).toFixed(2)})`}>
      {ART[food.id] || <circle r="13" fill="#ccc" {...S} />}
    </g>
  ))
}

// parts: [{ food, group, pct }]. Percentages are shares of the plate and are normalised to 100.
export default function MealPlate({ parts, size = 280, label }) {
  const uid = useId()
  const total = parts.reduce((a, p) => a + p.pct, 0) || 100
  const angle = (p) => (p.pct / total) * 360
  const byGroup = ['protein', 'carb', 'veg'].map((g) => ({ group: g, items: parts.filter((p) => p.group === g && p.pct > 0) })).filter((g) => g.items.length)
  // Protein starts at the top, carbohydrates follow, and vegetables fill the left side.
  const sections = byGroup.reduce((list, g) => {
    const from = list.length ? list[list.length - 1].from + list[list.length - 1].sweep : 0
    return [...list, { ...g, from, sweep: g.items.reduce((a, p) => a + angle(p), 0) }]
  }, [])
  return (
    <svg viewBox="0 0 280 280" width={size} height={size} role="img" aria-label={label || 'Meal plate'} className="meal-plate">
      <ellipse cx={C} cy="146" rx="132" ry="131" fill={INK} opacity=".12" />
      <circle cx={C} cy={C} r="134" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <circle cx={C} cy={C} r="126" fill="none" stroke={INK} strokeWidth="1" opacity=".18" />
      {sections.map((sec, n) => {
        const id = `${uid}-${n}`
        return (
          <g key={sec.group}>
            <clipPath id={id}><path d={wedge(sec.from, sec.sweep, R)} /></clipPath>
            <path d={wedge(sec.from, sec.sweep, R)} fill={TINT[sec.group]} />
            <g clipPath={`url(#${id})`}>
              {sec.items.map((p, k) => (
                <Filling key={k} food={p.food} sweep={angle(p)} from={sec.from + sec.items.slice(0, k).reduce((a, q) => a + angle(q), 0)} />
              ))}
            </g>
          </g>
        )
      })}
      {/* Dividers: every dark edge first, then every white line, all clipped to the food circle. */}
      <clipPath id={`${uid}-rim`}><circle cx={C} cy={C} r={R} /></clipPath>
      {sections.length > 1 && (
        <g clipPath={`url(#${uid}-rim)`} strokeLinecap="butt">
          {[[INK, 9.6], ['#fff', 7]].map(([color, width]) => sections.map((sec) => {
            const [x, y] = at(sec.from, R + 6)
            return <path key={color + sec.group} d={`M${C} ${C} L${x.toFixed(2)} ${y.toFixed(2)}`} stroke={color} strokeWidth={width} />
          }))}
          <circle cx={C} cy={C} r="3.5" fill="#fff" />
        </g>
      )}
      <circle cx={C} cy={C} r={R} fill="none" stroke={INK} strokeWidth="2.2" />
    </svg>
  )
}
