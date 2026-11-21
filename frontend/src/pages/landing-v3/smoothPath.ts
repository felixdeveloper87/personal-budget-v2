export interface ChartPoint { x: number, y: number }

/** Catmull-Rom through every point, as cubic Béziers: a smooth curve that still hits each value. */
export function smoothPath(points: readonly ChartPoint[]) {
  const f = (n: number) => +n.toFixed(1)
  return points.reduce((d, p, i) => {
    if (i === 0) return `M${f(p.x)},${f(p.y)}`
    const p0 = points[i - 2] ?? points[i - 1]
    const p1 = points[i - 1]
    const p3 = points[i + 1] ?? p
    const c1 = { x: p1.x + (p.x - p0.x) / 6, y: p1.y + (p.y - p0.y) / 6 }
    const c2 = { x: p.x - (p3.x - p1.x) / 6, y: p.y - (p3.y - p1.y) / 6 }
    return `${d} C${f(c1.x)},${f(c1.y)} ${f(c2.x)},${f(c2.y)} ${f(p.x)},${f(p.y)}`
  }, '')
}
