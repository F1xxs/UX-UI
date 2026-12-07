// Polyline helper: position / heading / prefix by progress t in 0..1
export function poly(pts) {
  const lens = []
  let total = 0
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    lens.push(l)
    total += l
  }
  function at(t) {
    let d = Math.min(Math.max(t, 0), 1) * total
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i] || i === lens.length - 1) {
        const k = lens[i] ? Math.min(d / lens[i], 1) : 0
        const [x0, y0] = pts[i]
        const [x1, y1] = pts[i + 1]
        return {
          x: x0 + (x1 - x0) * k,
          y: y0 + (y1 - y0) * k,
          angle: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 90,
        }
      }
      d -= lens[i]
    }
    return { x: pts[0][0], y: pts[0][1], angle: 0 }
  }
  function prefix(t) {
    let d = Math.min(Math.max(t, 0), 1) * total
    const out = [pts[0]]
    for (let i = 0; i < lens.length; i++) {
      if (d >= lens[i]) {
        out.push(pts[i + 1])
        d -= lens[i]
      } else {
        const k = d / lens[i]
        const [x0, y0] = pts[i]
        const [x1, y1] = pts[i + 1]
        out.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k])
        break
      }
    }
    return out
  }
  function suffix(t) {
    let d = Math.min(Math.max(t, 0), 1) * total
    for (let i = 0; i < lens.length; i++) {
      if (d < lens[i] || i === lens.length - 1) {
        const k = lens[i] ? Math.min(d / lens[i], 1) : 0
        const [x0, y0] = pts[i]
        const [x1, y1] = pts[i + 1]
        return [[x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], ...pts.slice(i + 1)]
      }
      d -= lens[i]
    }
    return pts.slice(-1)
  }
  return { pts, total, at, prefix, suffix }
}
export const toPath = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')

// Fixed map geometry (402x874 canvas; sheets cover the bottom ~380px)
export const ROUTE = poly([[90, 430], [90, 330], [210, 330], [210, 230], [300, 230], [300, 170]])
export const PICKUP = poly([[360, 250], [360, 430], [90, 430]])
export const ORIGIN = { x: 90, y: 430 }
export const DEST = { x: 300, y: 170 }
