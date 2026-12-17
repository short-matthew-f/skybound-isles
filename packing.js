import { bagSizes, cells, shape, stats } from './engine.js'

// Keep each distinct orientation once. A square has nothing to rotate.
export function orientations(id) {
  const rotations = new Map()
  for (let rot = 0; rot < 4; rot++) {
    const points = shape(id, rot)
    const key = points
      .map((p) => p.join(','))
      .sort()
      .join(' ')
    if (!rotations.has(key))
      rotations.set(key, {
        rot,
        points,
        w: 1 + Math.max(...points.map(([x]) => x)),
        h: 1 + Math.max(...points.map(([, y]) => y)),
      })
  }
  return [...rotations.values()]
}

export function spaces(s, item) {
  const [w, h] = bagSizes[s.bag]
  const occupied = new Set(
    s.items
      .filter((it) => it !== item)
      .flatMap(cells)
      .map(([x, y]) => y * w + x),
  )
  return orientations(item.id).map(({ rot, points, w: width, h: height }) => {
    const places = []
    for (let y = 0; y <= h - height; y++)
      for (let x = 0; x <= w - width; x++) {
        if (points.every(([dx, dy]) => !occupied.has((y + dy) * w + x + dx))) places.push({ x, y, rot })
      }
    return { rot, places }
  })
}

// A tap can land anywhere on the new piece, including the tip of a long
// sword. Slide packed shapes just far enough to cover the tapped square.
// This lets a player move a long piece down one row by tapping below it.
export function targets(item, places) {
  const options = new Map()
  const distance = (pos) =>
    item.x < 0 ? -pos.x - pos.y : Math.abs(pos.x - item.x) + Math.abs(pos.y - item.y)
  for (const pos of places) {
    for (const [x, y] of cells({ ...item, ...pos })) {
      const key = x + ',' + y
      const prev = options.get(key)
      if (!prev || distance(pos) < distance(prev)) options.set(key, pos)
    }
  }
  return options
}

export function withPosition(s, item, pos) {
  return { ...s, items: s.items.map((it) => (it === item ? { ...it, ...pos } : it)) }
}

// Only the selected piece moves. Prefer extra links, then a gold square.
// Use real combat stats so diagonal and wraparound skills work here too.
export function findFit(s, item, options, rot) {
  let best,
    mostLinks = -1,
    bestPower = -1
  const preferred = options[rot % options.length]
  for (const group of [preferred, ...options.filter((g) => g !== preferred)])
    for (const pos of group.places) {
      const t = stats(withPosition(s, item, pos))
      const links = Object.keys(t.links).length,
        power = t.bonus[item.id]
      if (links < mostLinks || (links === mostLinks && power <= bestPower)) continue
      best = pos
      mostLinks = links
      bestPower = power
    }
  return best
}
