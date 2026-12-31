// The SolPlate mark: a line-drawn plate that is also a sun, split into the three food groups.
export default function PlateSun({ veg = 50, protein = 25, carb = 25, size = 220, label }) {
  const cx = 130
  const cy = 130
  const r = 88
  const pt = (ang) => [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]
  const segs = [
    ['veg', veg, '#3C9D5B'],
    ['protein', protein, '#E4572E'],
    ['carb', carb, '#F2B632'],
  ]
  const shapes = []
  let a = -Math.PI / 2
  for (const [k, p, color] of segs) {
    if (!(p > 0)) continue
    if (p >= 100) {
      shapes.push(<circle key={k} cx={cx} cy={cy} r={r} fill={color} />)
      break
    }
    const sweep = (p / 100) * 2 * Math.PI
    const [x1, y1] = pt(a)
    const [x2, y2] = pt(a + sweep)
    const large = sweep > Math.PI ? 1 : 0
    shapes.push(
      <path
        key={k}
        d={`M${cx} ${cy} L${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`}
        fill={color}
        stroke="#1F2A44"
        strokeWidth="3"
        strokeLinejoin="round"
      />,
    )
    a += sweep
  }
  const rays = []
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6
    const x1 = cx + (r + 12) * Math.cos(ang)
    const y1 = cy + (r + 12) * Math.sin(ang)
    const x2 = cx + (r + 24) * Math.cos(ang)
    const y2 = cy + (r + 24) * Math.sin(ang)
    rays.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />)
  }
  return (
    <svg
      viewBox="0 0 260 260"
      width={size}
      height={size}
      role="img"
      aria-label={label || `Plate: ${veg}% vegetables, ${protein}% protein, ${carb}% carbohydrates`}
      className="sun"
    >
      {rays}
      {shapes}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1F2A44" strokeWidth="3" />
      <circle cx={cx} cy={cy} r={r * 0.8} fill="none" stroke="#1F2A44" strokeWidth="1.5" opacity="0.35" />
    </svg>
  )
}
