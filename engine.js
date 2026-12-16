import { region, zone, mark } from './world.js'
import { story } from './story.js'
export const classes = [
  ['Vanguard', 'Strong armor and steady damage', 'Cleave', 'Heavy strike • 40% guard', 'blade'],
  ['Arcanist', 'High magic and extra focus', 'Comet', 'Massive arcane damage', 'rod'],
  ['Ranger', 'High crit rate and fieldcraft', 'Leech', 'Strike and drain half as life', 'bow'],
  ['Warden', 'Deep health and healing arts', 'Bloom', 'Magic strike • heal 25%', 'bud'],
]
// label, offsets (one digit per axis), bonus, amount, property, icon
export const gear = {
  blade: ['Dawnblade', '00 01 02', 'atk', 4, 'Next to shield • +3 attack', 'sword'],
  rod: ['Tide staff', '00 10 11 12', 'mag', 6, 'Next to crystal • +4 magic', 'wand'],
  bow: ['Briar bow', '00 11 02 01', 'atk', 4, 'Next to boots • +12% crit', 'bow'],
  bud: ['Rose charm', '00 10 01', 'hp', 18, 'Bloomlight • heal 40% for 3 FP', 'flower'],
  shield: ['Oak guard', '00 10 01 11', 'def', 2, 'Next to rose • +2 armor', 'shield'],
  stone: ['Storm crystal', '00', 'mag', 2, 'Bolt • double magic for 2 FP', 'gem'],
  boots: ['Trail boots', '00 10', 'crit', 5, 'Longer walks between battles', 'boots'],
  lens: ['Star lens', '00 01', 'fp', 1, 'Reveals hidden caches on maps', 'lens'],
  ring: ['Blood opal', '00', 'hp', 9, 'Next to blade • drain 10% on strike', 'gem'],
  frost: ['Ice bell', '00 01 11', 'mag', 5, 'Frost • stun for 4 FP', 'bell'],
  fang: ['Tiger tooth', '00 01', 'atk', 5, 'Next to bow • +5 attack', 'fang'],
  lamp: ['Moth lantern', '00 01 10', 'fp', 2, 'Read tablets for gems. Staff link • +1 FP on guard', 'lamp'],
  mail: ['Glass mail', '00 20 01 11 21', 'def', 4, 'Next to ice bell • +15 life', 'shield'],
  wave: ['Pearl horn', '00 10 20', 'mag', 7, 'Tsunami • triple magic for 4 FP', 'wave'],
  watch: ['Timepiece', '00 10 11', 'crit', 10, 'Start fights with a charged hit', 'clock'],
  wing: ['Sun feather', '00 11 21 10', 'atk', 8, 'Next to lantern • +10 magic', 'wing'],
  crown: ['Night crown', '00 20 01 11 21', 'hp', 40, 'Next to opal • +7 armor', 'crown'],
}
export const goods = Object.keys(gear)
export const labels = { atk: 'Attack', mag: 'Magic', def: 'Armor', hp: 'Life', crit: 'Crit %', fp: 'Focus' }
export const bagSizes = [
    [4, 4],
    [5, 4],
    [5, 5],
    [6, 5],
    [6, 6],
  ],
  costs = [65, 180, 380, 660]
export function specials(s) {
  return [
    [1, 1],
    [3, 2],
    [0, 4],
    [5, 0],
    [4, 5],
  ].slice(0, s.bag + 1)
}
export function shape(id, rot) {
  let p = gear[id][1].split(' ').map((c) => [+c[0], +c[1]])
  for (let i = 0; i < rot; i++) {
    const h = Math.max(...p.map((q) => q[1]))
    p = p.map(([x, y]) => [h - y, x])
  }
  return p
}
export function cells(item) {
  return item.x < 0 ? [] : shape(item.id, item.rot).map(([a, b]) => [item.x + a, item.y + b])
}
export function valid(s, it, x, y, rot) {
  const [w, h] = bagSizes[s.bag]
  return cells({ ...it, x, y, rot }).every(
    ([a, b]) =>
      a >= 0 &&
      a < w &&
      b >= 0 &&
      b < h &&
      !s.items.some((j) => it !== j && cells(j).some(([u, v]) => u === a && b === v)),
  )
}
export function give(s, id) {
  let it = s.items.find((q) => q.id === id)
  if (it) {
    s.gems += 2
    return '2 gems • duplicate ' + gear[id][0]
  }
  it = { id, x: -1, y: 0, rot: 0, lv: 0 }
  s.items.push(it)
  return gear[id][0] + ' in reserve'
}
export function newGame(c) {
  let s = {
    version: 1,
    c,
    r: 0,
    f: 0,
    x: 7,
    y: 7,
    lv: 1,
    xp: 0,
    points: 0,
    perks: [],
    items: [],
    gold: 25,
    bag: 0,
    gems: 2,
    pots: 4,
    zones: story.map(region),
    steps: 17,
    seconds: 0,
    wins: 0,
  }
  for (let id of [classes[c][4], 'shield', 'stone', 'boots', 'lens']) {
    give(s, id)
    if (id === 'lens') continue
    let it = s.items.at(-1)
    search: for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++)
        if (valid(s, it, x, y, 0)) {
          it.x = x
          it.y = y
          break search
        }
  }
  s.hp = stats(s).hp
  return s
}
export const branches = ['Strength', 'Magic', 'Insight', 'Fortitude', 'Vitality', 'Luck']
export const attrs = ['atk', 'mag', 'fp', 'def', 'hp', 'crit']
export const bonds = [
  ['Spellblade', 'After a spell, charge your next hit'],
  ['Wellspring', 'Spells restore life'],
  ['Aegis', 'Guard also restores life'],
  ['Ironroot', 'Take less damage below half life'],
  ['Phoenix', 'Survive one fatal blow per battle'],
  ['Ambush', 'Gain extra damage on critical hits'],
]
export const nodes = []
for (let i = 0; i < 6; i++) {
  for (let d = 1; d <= 6; d++) {
    const amount = [
      [2, 3, 4, 5, 7, 10],
      [3, 4, 5, 6, 9, 12],
      [1, 1, 1, 2, 2, 3],
      [1, 1, 2, 2, 3, 4],
      [8, 12, 16, 20, 28, 40],
      [3, 4, 5, 6, 7, 8],
    ][i][d - 1]
    nodes.push({
      id: i + '-' + d,
      i,
      d,
      amount,
      name: branches[i] + ' ' + d,
      info: '+' + amount + ' ' + labels[attrs[i]],
      req: d === 1 ? [] : [i + '-' + (d - 1)],
    })
    if (d % 2 === 0)
      nodes.push({
        id: 'b' + i + '-' + d,
        i,
        d,
        bond: true,
        name: bonds[i][0] + ' ' + d / 2,
        info:
          bonds[i][1] +
          ' • ' +
          [
            [25, 50, 75],
            [5, 10, 15],
            [8, 14, 20],
            [20, 35, 50],
            [15, 35, 60],
            [30, 60, 90],
          ][i][d / 2 - 1] +
          '%',
        req: [i + '-' + d, ((i + 1) % 6) + '-' + d, ...(d > 2 ? ['b' + i + '-' + (d - 2)] : [])],
      })
  }
}
export function stats(s) {
  let l = s.lv,
    c = s.c,
    t = {
      atk: 7 + l * 2 + (c === 0 ? 3 : 0),
      mag: 7 + l * 2 + (c === 1 ? 4 : 0),
      fp: c === 1 ? 8 : 6,
      hp: 55 + l * 9 + (c === 3 ? 20 : 0),
      def: Math.floor(l * 0.8) + (c === 0 ? 2 : 0),
      crit: c === 2 ? 22 : 6,
      bond: [0, 0, 0, 0, 0, 0],
      links: {},
      bonus: {},
    }
  for (const n of nodes)
    if (s.perks.includes(n.id)) {
      if (n.bond) t.bond[n.i]++
      else t[attrs[n.i]] += n.amount
    }
  for (let it of s.items.filter((it) => it.x >= 0)) {
    let id = it.id,
      p = cells(it),
      [, , k, n] = gear[id]
    t[id] = true
    const hot = specials(s).some(([x, y]) => p.some(([a, b]) => x === a && y === b))
    t[k] += t.bonus[id] = Math.ceil(n * (1 + it.lv * 0.5 + (hot ? 0.5 : 0)))
    const link = (other, key, num) => {
      if (
        s.items.some(
          (j) =>
            j.id === other &&
            cells(j).some(([a, b]) => p.some(([x, y]) => Math.abs(x - a) + Math.abs(y - b) === 1)),
        )
      ) {
        t.links[id] = other
        t[key] = (t[key] || 0) + num
      }
    }
    if (id === 'blade') link('shield', 'atk', 3)
    if (id === 'rod') link('stone', 'mag', 4)
    if (id === 'bow') link('boots', 'crit', 12)
    if (id === 'shield') link('bud', 'def', 2)
    if (id === 'ring') link('blade', 'drain', 0.1)
    if (id === 'fang') link('bow', 'atk', 5)
    if (id === 'lamp') link('rod', 'recharge', 1)
    if (id === 'mail') link('frost', 'hp', 15)
    if (id === 'wing') link('lamp', 'mag', 10)
    if (id === 'crown') link('ring', 'def', 7)
  }
  return t
}
export const need = (s) => 108 + s.lv * 20
export function gain(s, n) {
  s.xp += n
  let old = s.lv
  while (s.xp >= need(s)) {
    s.xp -= need(s)
    s.lv++
    s.points++
  }
  if (old !== s.lv) {
    s.hp = stats(s).hp
    return 'Level ' + s.lv + '! +' + (s.lv - old) + ' skill point • Full life'
  }
  return ''
}
const names = ['Clawling', 'Dewdrop', 'Firefinch', 'Fangbat', 'Warden', 'Prowler', 'Wisp', 'Valkyrie']
export const target = (s) => 1 + s.r * 5 + [0, 0, 1, 2, 3, 3, 4, 1, 2, 4][s.f]
export function encounter(s, kind = 'wild', id = 0, random = Math.random) {
  let a = story[s.r],
    boss = kind === 'boss',
    elite = kind === 'elite',
    side = s.f === 9 && boss,
    l = target(s)
  let sprite = boss
    ? side
      ? 8 + ((s.r + 4) % 8)
      : 8 + s.r
    : a.enemies[elite ? (s.f + id) % 3 : Math.floor(random() * 3)]
  let hp = Math.round((12 + l * 3.2) * (boss ? (side ? 16 : 21 + s.r) : elite ? 11 : 6.4 + random() * 2))
  s.battle = {
    kind,
    id,
    l,
    hp,
    max: hp,
    sprite,
    turn: 0,
    fp: stats(s).fp,
    charge: stats(s).watch ? 0.5 : 0,
    cd: 0,
    seed: Math.floor(random() * 4),
    name: boss
      ? side
        ? 'Vault ' + ['Kraken', 'Ox', 'Lion', 'Drake', 'Crab', 'Serpent', 'Matron', 'Phoenix'][s.r]
        : a.boss
      : (elite ? 'High ' : ['Shore', 'Pearl', 'Dusk', 'Ash', 'Rain', 'Iron', 'Dawn', 'Star'][s.r] + ' ') +
        names[sprite],
    log: 'Watch the enemy’s intent.',
  }
}
export function intent(s) {
  let b = s.battle,
    t = stats(s),
    boss = b.kind === 'boss',
    p = boss && b.hp <= b.max / 2
  const patterns = [
    [0, 2, 0, 1],
    [0, 3, 1, 2],
    [0, 0, 1, 1],
    [3, 0, 2, 1],
    [2, 1, 0, 1],
    [1, 0, 0, 1],
    [3, 1, 3, 0],
    [2, 0, 1, 0],
    [2, 0, 1, 2, 1],
    [0, 3, 1, 1, 0],
    [3, 0, 2, 3, 1],
    [0, 1, 0, 1, 1],
    [3, 1, 3, 2, 1],
    [2, 1, 2, 1, 0],
    [1, 1, 2, 0, 3],
    [0, 3, 1, 2, 1],
  ]
  let row = patterns[b.sprite],
    i = row[(b.turn + b.seed) % row.length]
  if (p && b.turn % 3 === 2) i = 4
  const raw = (7 + b.l * 1.82) * (boss ? 1.22 : b.kind === 'elite' ? 1.13 : 1) * (p ? 1.12 : 1)
  let damage = Math.ceil(Math.max(raw * 0.37, raw - t.def) * [1, 2.1, 0.55, 0.8, 2.65][i])
  if (s.hp < t.hp / 2) damage = Math.ceil(damage * (1 - [0, 0.2, 0.35, 0.5][t.bond[3]]))
  const special = [
    'Steals focus',
    'Drains life',
    'Delays ally',
    'Rekindles',
    'Steals focus',
    'Delays ally',
    'Drains life',
    'Night drain',
  ][s.r]
  return {
    i,
    damage,
    name: [
      'Strike',
      'Crush',
      'Shell • half physical',
      'Siphon • steals 2 FP',
      [
        'Beacon flare',
        'Riptide',
        'Venom web',
        'Supernova',
        'Maelstrom',
        'Time crash',
        'Solar roar',
        'Nightfall',
      ][s.r] +
        ' • ' +
        special,
    ][i],
  }
}
export function actions(s) {
  let t = stats(s),
    a = story[s.r],
    b = s.battle
  let list = [
    ['attack', 'Attack', 0, '+1 FP'],
    ['guard', 'Guard', 0, '−80% hit • +3 FP'],
    ['class', classes[s.c][2], 3, classes[s.c][3]],
    ['pot', 'Tonic ×' + s.pots, 0, 'Heal 65%'],
  ]
  if (t.stone) list.push(['bolt', 'Bolt', 2, '2× magic'])
  if (t.bud) list.push(['heal', 'Bloomlight', 3, 'Heal 40%'])
  if (t.frost) list.push(['ice', 'Frost', 4, 'Magic + stun'])
  if (t.wave) list.push(['wave', 'Tsunami', 4, '3× magic'])
  if (zone(s).guest) list.push(['guest', a.skill, 0, b.cd ? 'Ready in ' + b.cd : a.effect])
  return list
}
export function turn(s, k, rand = Math.random) {
  const b = s.battle,
    t = stats(s),
    a = actions(s).find((q) => q[0] === k)
  if (!a || a[2] > b.fp || (k === 'pot' && !s.pots) || (k === 'guest' && b.cd) || s.hp <= 0 || b.hp <= 0)
    return
  const e = intent(s)
  let dmg = 0,
    heal = 0,
    guard = 0,
    spell = false,
    stun = false,
    charge = 0
  b.fp -= a[2]
  if (k === 'attack') {
    dmg = t.atk
    b.fp++
  }
  if (k === 'guard') {
    guard = 0.8
    b.fp += 3 + (t.recharge || 0)
    heal = [0, 0.08, 0.14, 0.2][t.bond[2]]
  }
  if (k === 'pot') {
    s.pots--
    heal = 0.65
  }
  if (k === 'class') {
    dmg = [2.15 * t.atk, 2.4 * t.mag, 1.8 * t.atk, 1.65 * t.mag][s.c]
    if (!s.c) guard = 0.4
    spell = s.c % 2 === 1
    if (s.c === 3) heal = 0.25
  }
  if (k === 'bolt' || k === 'ice' || k === 'wave') {
    spell = true
    dmg = t.mag * { bolt: 2, ice: 1.55, wave: 3 }[k]
    stun = k === 'ice'
  }
  if (k === 'heal') {
    heal = 0.4
    spell = true
  }
  if (k === 'guest') {
    b.cd = zone(s).bond ? 4 : 5
    dmg = [t.mag, t.mag * 2.25, t.mag, t.atk * 3, 0, t.atk, t.mag * 3, t.atk * 2][s.r]
    heal = [0.3, 0, 0, 0, 0.45, 0, 0, 0.35][s.r]
    spell = [0, 1, 2, 6].includes(s.r)
    if (s.r === 1) b.break = 4
    if (s.r === 2) stun = true
    if (s.r === 4) b.fp = t.fp
    if (s.r === 5) charge = 1
  }
  let crit = dmg && rand() < t.crit / 100
  if (e.i === 2 && !spell && !b.break) dmg *= 0.5
  if (dmg) {
    dmg *= 1 + b.charge
    b.charge = 0
  }
  if (crit) dmg *= 1.65 + t.bond[5] * 0.3
  dmg = Math.round(dmg * (0.94 + rand() * 0.12))
  if (spell) {
    heal += t.bond[1] * 0.05
    charge = Math.max(charge, t.bond[0] * 0.25)
  }
  b.charge = Math.max(b.charge, charge)
  let life = Math.ceil(heal * t.hp + dmg * ((t.drain || 0) + (k === 'class' && s.c === 2 ? 0.5 : 0)))
  b.hp = Math.max(0, b.hp - dmg)
  const hit = b.hp && !stun ? Math.round(e.damage * (1 - guard)) : 0
  if (e.i === 3 && hit && !guard) b.fp -= 2
  if (e.i === 4 && hit && !guard) {
    if ([0, 4, 7].includes(s.r)) b.fp = 0
    if ([2, 5].includes(s.r)) b.cd += 2
    if ([1, 3, 6, 7].includes(s.r)) b.hp = Math.min(b.max, b.hp + Math.ceil(b.max * 0.06))
  }
  b.fp = Math.min(t.fp, Math.max(0, b.fp))
  s.hp = Math.max(0, Math.min(t.hp, s.hp + life) - hit)
  if (!s.hp && t.bond[4] && !b.rose) {
    s.hp = Math.ceil(t.hp * [0, 0.15, 0.35, 0.6][t.bond[4]])
    b.rose = true
    life = s.hp
  }
  b.turn++
  if (b.cd) b.cd--
  if (b.break) b.break--
  b.log = [
    crit ? 'Critical!' : '',
    dmg ? 'Dealt ' + dmg : '',
    life ? 'Heal ' + life : '',
    guard ? 'Guard' : '',
    hit ? 'Took ' + hit : stun ? 'Stunned' : '',
  ]
    .filter(Boolean)
    .join(' • ')
  return true
}
export function reward(s, rand = Math.random) {
  let b = s.battle,
    z = zone(s),
    multi = b.kind === 'wild' ? 1 : b.kind === 'elite' ? 2 : 4
  let xp = Math.round((13 + 1.32 * b.l) * multi),
    gold = (4 + Math.floor(b.l / 3)) * multi
  s.gold += gold
  s.wins++
  z.kills++
  if (multi > 1) mark(s, b.kind, b.id)
  let extra = []
  if (rand() < 0.16 || multi > 1) {
    s.gems++
    extra.push('1 gem')
  }
  if (rand() < 0.2 || multi > 1) {
    s.pots++
    extra.push('1 tonic')
  }
  if (multi === 4) extra.push(give(s, goods[8 + s.r + (s.f === 9 ? 1 : 0)]))
  else if (rand() < 0.06) extra.push(give(s, goods[Math.floor(rand() * Math.min(8 + s.r, goods.length))]))
  let level = gain(s, xp),
    t = stats(s)
  s.hp = Math.min(t.hp, s.hp + Math.ceil(t.hp * (multi === 1 ? 0.19 : 0.42)))
  s.battle = null
  return [xp + ' XP • ' + gold + ' gold', ...extra, level].filter(Boolean)
}
