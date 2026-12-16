import { story } from './story.js'
export function rng(seed) {
  return (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((n * seed) / 4294967296)
  }
}
export const riddles = [
  ['I swallow the sun every evening and give it back by morning.', 'Sea', 'Moon', 'Flame'],
  ['I have a throat but never speak until the wind arrives.', 'Shell', 'Pearl', 'Star'],
  ['I follow you by lantern light and vanish in the dark.', 'Shadow', 'Moth', 'Dream'],
  ['Feed me and I grow. Give me a drink and I die.', 'Fire', 'Tree', 'Cloud'],
  ['I cross the ocean without ever getting wet.', 'Sunlight', 'Wave', 'Whale'],
  ['I have hands but cannot clap, a face but cannot cry.', 'Clock', 'Glove', 'Mirror'],
  ['Say my name and I am gone.', 'Silence', 'Wind', 'Echo'],
  ['Everyone breaks me when they wake.', 'Dream', 'Glass', 'Heart'],
]
export const runes = ['Sun', 'Wave', 'Leaf']
export function sequence(r, f) {
  let a = [0, 1, 2],
    rand = rng(567 + r * 871 + f * 333)
  return [a.splice(rand(3), 1)[0], a.splice(rand(2), 1)[0], a[0]]
}
export function biome(r, f) {
  if (!f) return 'coast'
  return [
    ['coast', 'coast', 'wood', 'cave', 'ruins', 'coast', 'wood', 'cave', 'ruins'],
    ...['sea', 'cave', 'fire', 'sea', 'ruins', 'sky', 'palace'].map((t, i) => [
      t,
      t,
      ['coast', 'ruins', 'wood', 'coast', 'wood', 'palace', 'wood'][i],
      t,
      t,
      t,
      t,
      'cave',
      t,
    ]),
  ][r][f - 1]
}
export function mapFor(r, f) {
  const rand = rng((r * 90197 + f * 347 + 1) * 151),
    size = f ? 25 : 15,
    tiles = Array.from({ length: size }, () => Array(size).fill(0))
  const objects = [],
    add = (k, x, y, id = 0) => objects.push({ k, x, y, id })
  const carve = (x, y, w, h) => {
    for (let i = y; i < y + h; i++) for (let j = x; j < x + w; j++) tiles[i][j] = 1
  }
  if (!f) {
    carve(1, 2, 13, 11)
    for (let i = 1; i < 14; i++)
      for (let j = 2; j < 13; j++) if (i === 7 || j === 7 || j === 10) tiles[j][i] = 2
    for (const [x, y] of [
      [3, 4],
      [11, 4],
      [3, 9],
      [11, 9],
    ]) {
      for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 1; dx++) tiles[y + dy][x + dx] = 0
      add('house', x, y)
    }
    add('elder', 7, 5)
    add('quest', 3, 5, 0)
    add('quest', 11, 5, 1)
    add('quest', 11, 10, 2)
    add('shop', 3, 10)
    add('exit', 7, 2)
    add('side', 13, 7)
    add('port', 7, 12)
    add('chest', 1, 7)
    return { size, tiles, objects, x: 7, y: 7 }
  }
  // A seeded spanning tree keeps every chamber reachable. Add loops for shortcuts.
  const coord = (i) => [2 + (i % 6) * 4, 2 + Math.floor(i / 6) * 4],
    near = (i) =>
      [i - 6, i + 6, ...(i % 6 ? [i - 1] : []), ...(i % 6 < 5 ? [i + 1] : [])].filter((j) => j >= 0 && j < 36)
  function link(i, j) {
    const [x, y] = coord(i),
      [a, b] = coord(j)
    carve(Math.min(x, a), Math.min(y, b), Math.abs(x - a) + 1, Math.abs(y - b) + 1)
  }
  let stack = [32],
    visited = new Set(stack)
  while (stack.length) {
    let i = stack.at(-1),
      next = near(i).filter((n) => !visited.has(n))
    if (!next.length) {
      stack.pop()
      continue
    }
    let j = next[rand(next.length)]
    link(i, j)
    visited.add(j)
    stack.push(j)
  }
  for (let i = 0; i < 36; i++) {
    const [x, y] = coord(i)
    carve(x - 1, y - 1, 3, 3)
    if (rand(10) < 6) {
      let ns = near(i)
      link(i, ns[rand(ns.length)])
    }
  }
  let spots = new Set([...visited])
  function place(k, choices, id) {
    let pool = (choices || [...spots]).filter((n) => spots.has(n))
    let n = pool[rand(pool.length)]
    spots.delete(n)
    add(k, ...coord(n), id)
  }
  spots.delete(32)
  place('exit', [2, 3])
  let west = [0, 6, 7, 12, 13, 18],
    east = [5, 10, 11, 16, 17, 23],
    lower = [19, 24, 25, 26, 28, 29, 34, 35]
  if (f === 6 || f === 9) place('boss', [8, 9])
  else if (f === 1) place('elite', east)
  else if (f === 2 || f === 7) {
    place('key', west, 0)
    place('key', east, 1)
  } else if (f === 3) place('riddle', west)
  else if (f === 4 || f === 8) {
    place('rune', west, 0)
    place('rune', east, 1)
    place('rune', lower, 2)
  } else {
    place('elite', west, 0)
    place('elite', east, 1)
  }
  if (f === 2) place('relic', lower)
  place('camp', [14, 15, 20, 21])
  place('chest')
  place('chest', null, 1)
  place('secret')
  place('tablet')
  return { size, tiles, objects, x: 10, y: 22 }
}
export function path(map, x, y, tx, ty) {
  if (!map.tiles[ty]?.[tx]) return []
  let q = [[x, y, []]],
    seen = new Set([y * map.size + x])
  for (let i = 0; i < q.length; i++) {
    const [a, b, p] = q[i]
    if (a === tx && b === ty) return p
    for (const [u, v] of [
      [a - 1, b],
      [a + 1, b],
      [a, b + 1],
      [a, b - 1],
    ]) {
      const n = v * map.size + u
      if (!map.tiles[v]?.[u] || seen.has(n)) continue
      seen.add(n)
      q.push([u, v, [...p, [u, v]]])
    }
  }
  return []
}
export function region() {
  return {
    active: false,
    clear: 0,
    extra: 0,
    quests: [0, 0, 0],
    kills: 0,
    flags: {},
    relic: false,
    guest: false,
  }
}
export const zone = (s) => s.zones[s.r],
  flag = (s, k, i = 0) => zone(s).flags[s.f + k + i],
  mark = (s, k, i = 0, v = true) => (zone(s).flags[s.f + k + i] = v)
export function ready(z, i, r) {
  return [z.relic, z.kills >= story[r].hunt, z.extra === 3][i]
}
export function cleared(s) {
  const z = zone(s)
  return !s.f ? z.active : s.f > 6 ? z.extra >= s.f - 6 : z.clear >= s.f
}
export function objective(s) {
  const z = zone(s),
    a = story[s.r]
  if (!s.f) {
    if (!z.active) return 'Speak with ' + a.elder.split(' •')[0]
    if (z.clear === 6) return s.r === 7 ? 'The sky is clear • Explore freely' : aNext(s)
    return 'North gate • ' + a.areas[z.clear]
  }
  if (cleared(s)) return 'Take the north gate'
  if (flag(s, 'trial')) return 'Solve the puzzle at the north gate'
  switch (s.f) {
    case 1:
      return 'Defeat the sentinel'
    case 2:
    case 7:
      return 'Recover both shards • ' + (+!!flag(s, 'key') + +!!flag(s, 'key', 1)) + '/2'
    case 3:
      return 'Solve the stone riddle'
    case 4:
    case 8:
      return (
        'Touch ' +
        sequence(s.r, s.f)
          .map((n, i) => (i < (flag(s, 'seq') || 0) ? '✓' : runes[n]))
          .join(' → ')
      )
    case 5:
      return 'Defeat both sentinels • ' + (+!!flag(s, 'elite') + +!!flag(s, 'elite', 1)) + '/2'
    case 6:
      return 'Face ' + a.boss
    case 9:
      return 'Defeat the guardian'
  }
}
function aNext(s) {
  let a = story[s.r + 1]
  return a.travel + ' to ' + a.town + ' • Atlas'
}
