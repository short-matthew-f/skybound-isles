import {
  friendship,
  settle,
  legends,
  equipment,
  built,
  resist,
  trackWin,
  foes,
  history,
  dieOf,
} from './tides.js'
import { travelFoes, targets } from './tempest.js'
import { chapters, fulfilled } from './quests.js'
import { treasures, relicById, onHunt } from './relics.js'
import { activeCrew, gearRules, diceKit, rollHand, score, pattern, recruit, rules } from './dice.js'
import { applySkills } from './skills.js'
export { branches, nodes, bonds } from './skills.js'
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
export const storyGoods = Object.keys(gear)
for (const { id, name, shape, stat, base, link, linked } of treasures) {
  gear[id] = [name, shape, stat, base, 'Touch ' + gear[link][0] + ' • ' + rules[linked][1], id]
}
Object.assign(gear, legends)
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
export const tiers = ['Common', 'Fine', 'Rare', 'Mythic']
export const fusionCost = (it) => [2, 4, 6][it.tier || 0]
export function fuse(s, it) {
  const price = fusionCost(it)
  if (s.battle || !s.items.includes(it) || !price || !(it.copies >= price)) return false
  it.copies -= price
  it.tier = (it.tier || 0) + 1
  if (!fusionCost(it)) {
    s.gems += it.copies
    it.copies = 0
  }
  return true
}
export const upgradeCost = (s, it) => Math.max(1, it.lv + 1 - Number(!!built(s, 2)))
export function upgrade(s, it) {
  if (s.battle || !s.items.includes(it) || it.lv >= 5 || s.gems < upgradeCost(s, it)) return false
  s.gems -= upgradeCost(s, it)
  it.lv++
  return true
}
export const gearPower = (it, extra = 0) =>
  Math.ceil(gear[it.id][3] * (1 + it.lv * 0.5 + (it.tier || 0) * 0.75 + extra))
export function give(s, id) {
  let it = s.items.find((q) => q.id === id)
  if (it) {
    if (!fusionCost(it)) {
      s.gems++
      return '1 gem • Mythic ' + gear[id][0]
    }
    it.copies = (it.copies || 0) + 1
    return gear[id][0] + ' copy • ' + it.copies + '/' + fusionCost(it)
  }
  it = { id, x: -1, y: 0, rot: 0, lv: 0, tier: 0, copies: 0 }
  s.items.push(it)
  return gear[id][0] + ' in reserve'
}
export function newGame(c) {
  let s = {
    version: 2,
    lessons: {},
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
  settle(s)
  s.hp = stats(s).hp
  return s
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
  applySkills(s, t)
  t.drain = (t.drain || 0) / 100
  const [w, h] = bagSizes[s.bag]
  function adjacent(x, y, a, b) {
    let dx = Math.abs(x - a),
      dy = Math.abs(y - b)
    if (t.seams) {
      dx = Math.min(dx, w - dx)
      dy = Math.min(dy, h - dy)
    }
    return t.corners ? Math.max(dx, dy) === 1 : dx + dy === 1
  }
  const fight = s.battle
  if (fight?.monster === 5 && fight.hp && fight.turn < 2 && !fight.free) t.sealed = fight.sealed
  for (let it of s.items.filter((it) => it.x >= 0 && it.id !== t.sealed)) {
    let id = it.id,
      p = cells(it),
      [, , k] = gear[id]
    t[id] = true
    const hot = specials(s).some(([x, y]) => p.some(([a, b]) => x === a && y === b))
    t[k] += t.bonus[id] = gearPower(it, hot ? 0.5 + (t.hot || 0) / 100 : 0)
    const link = (other, key, num) => {
      if (
        s.items.some(
          (j) =>
            j.id !== t.sealed &&
            j.id === other &&
            cells(j).some(([a, b]) => p.some(([x, y]) => adjacent(x, y, a, b))),
        )
      ) {
        t.links[id] = other
        if (key) t[key] = (t[key] || 0) + num
      }
    }
    if (relicById[id]) link(relicById[id].link)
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
  equipment(s, t, cells, adjacent)
  const links = Object.keys(t.links).length
  t.linkDamage = links * (t.link || 0)
  if (t.weave) t.def += links * t.weave
  if (t.edge && t.links.blade) t.atk += Math.ceil(t.def * 0.15)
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
  const v = s.voyage,
    r = v?.r ?? s.r
  let a = story[r],
    boss = kind === 'boss',
    elite = kind === 'elite',
    side = !v && s.f === 9 && boss,
    l = v ? v.level + Math.floor(v.stage / 2) : target(s)
  let sprite = boss
    ? side
      ? 8 + ((s.r + 4) % 8)
      : 8 + r
    : a.enemies[elite ? ((v?.stage ?? s.f) + id) % 3 : Math.floor(random() * 3)]
  let hp = Math.round((12 + l * 3.2) * (boss ? (side ? 16 : 21 + s.r) : elite ? 11 : 6.4 + random() * 2))
  if (v) {
    const size = [4.4, 5.5, 10, 8, 13, 27][v.stage]
    const challenge = v.calling ? [1, 1.3, 1.18, 1.42, 1.2, 1.25][v.stage] : 1
    const route = v.route === 'secret' ? 1.5 : v.stop?.kind === 1 ? 1.55 : onHunt(v) ? 1.35 : 1
    hp = Math.round(
      (13 + l * 3.3) *
        size *
        challenge *
        (v.beyond ? (boss ? 1.8 : 1.45) : 1) *
        (1 + r * 0.075) *
        (1 + v.heat * 0.22) *
        route,
    )
  }
  s.battle = {
    kind,
    id,
    store: s.tide?.vow === 'mercy' ? 2 : 0,
    l,
    hp,
    max: hp,
    sprite,
    turn: 0,
    fp: v?.heat >= 5 ? Math.ceil(stats(s).fp / 2) : stats(s).fp,
    charge: stats(s).watch ? 0.5 : 0,
    cd: 0,
    seed: Math.floor(random() * 4),
    name: boss
      ? side
        ? 'Vault ' + ['Kraken', 'Ox', 'Lion', 'Drake', 'Crab', 'Serpent', 'Matron', 'Phoenix'][s.r]
        : a.boss
      : (elite ? 'High ' : ['Shore', 'Pearl', 'Dusk', 'Ash', 'Rain', 'Iron', 'Dawn', 'Star'][r] + ' ') +
        names[sprite],
    log: 'Tap a die to change it before acting.',
    startPots: s.pots,
  }
  if (v?.stop || v?.beyond) {
    const b = s.battle
    b.monster = v.stop?.foe ?? [0, 1, 2, 3, 4, 6][v.stage]
    b.name = foes[b.monster][0]
    if (b.monster === 5) b.sealed = s.items.find((it) => it.x >= 0)?.id
    if (v.stop?.kind === 3) b.fp = 1
    const t = stats(s)
    b.fp = Math.min(t.fp, b.fp)
    s.hp = Math.min(t.hp, s.hp)
  } else if (v?.calling) {
    const trick =
      v.route === 'secret'
        ? 'vault'
        : v.stage === 1
          ? v.firstFoe
          : v.stage === 3
            ? v.firstFoe === 'mimic'
              ? 'pirate'
              : 'mimic'
            : null
    if (trick) {
      s.battle.trick = trick
      s.battle.name = travelFoes[trick].name
      if (trick === 'mimic') s.battle.copy = v.lastHand || [1, 2, 3]
    }
  }
  rollHand(s, stats(s), random)
}
export function firstRoll(s, showTips) {
  const b = s.battle,
    r = s.voyage?.r ?? s.r
  if (!b || !s.lessons || s.lessons.deal) return
  // Teach the hero's actual starting technique, without requiring any move.
  // Skip the arranged deal if the player has already changed their build.
  if (
    r === 0 &&
    !b.turn &&
    showTips &&
    b.dice.length === 3 &&
    diceKit(s, stats(s)).edits[0] === gearRules[classes[s.c][4]]
  ) {
    b.dice = [
      [1, 6, 4],
      [3, 6, 1],
      [2, 6, 1],
      [5, 2, 4],
    ][s.c]
    b.selected = 0
    b.lesson = 'pick'
  }
  s.lessons.deal = true
}
export function intent(s) {
  const v = s.voyage,
    r = v?.r ?? s.r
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
  if ((p || (boss && v?.heat >= 4)) && b.turn % 3 === 2) i = 4
  const raw =
    (7 + b.l * 1.82) *
    (boss ? 1.22 : b.kind === 'elite' ? 1.13 : 1) *
    (p ? 1.12 : 1) *
    (v ? 0.93 + 0.16 * v.heat : 1)
  let damage = Math.ceil(Math.max(raw * 0.37, raw - t.def) * [1, 2.1, 0.55, 0.8, 2.65][i])
  if (s.hp < t.hp / 2) damage = Math.ceil(damage * (1 - [0, 0.2, 0.35, 0.5][t.bond[3]]))
  if ((i === 1 || i === 4) && t.ward) damage = Math.ceil(damage * (1 - Math.min(0.85, t.ward / 100)))
  if (t.shell && !b.firstHit) damage = Math.ceil(damage / 2)
  const special = [
    v?.heat === 0 ? 'Steals 1 FP' : 'Steals focus',
    'Drains life',
    'Delays ally',
    'Rekindles',
    'Steals focus',
    'Delays ally',
    'Drains life',
    'Night drain',
  ][r]
  if (i === 4 && v?.heat >= 3) damage += Math.ceil(t.hp * (v.heat - 2) * 0.12)
  if (b.monster === 0) damage += b.bagHit || 0
  if (b.broken & 2) damage = Math.ceil(damage * 0.75)
  if (b.trick === 'mimic') damage += Math.ceil(pattern(b.copy).sum * 0.35)
  if (b.trick === 'vault' && b.dice.reduce((n, f) => n + f, 0) % 2 !== b.turn % 2)
    damage = Math.ceil(damage * 1.5)
  const shielded = i === 2 && !(b.broken & 4) && !b.break && (t.pierce || 0) < 100
  return {
    i,
    damage,
    name: [
      'Strike',
      'Crush',
      shielded ? 'Shell • −' + Math.round((100 - (t.pierce || 0)) / 2) + '% physical' : 'Shell broken',
      'Siphon • steals 2 FP',
      v?.beyond
        ? 'Starfall • drain'
        : v?.heat >= 3
          ? 'Surge • Guard or Break'
          : [
              'Beacon flare',
              'Riptide',
              'Venom web',
              'Supernova',
              'Maelstrom',
              'Time crash',
              'Solar roar',
              'Nightfall',
            ][r] +
            ' • ' +
            special,
    ][i],
  }
}
export function actions(s) {
  let t = stats(s),
    b = s.battle
  let list = [
    ['attack', 'Attack', 0, t.quick ? '+2 FP' : '+1 FP'],
    ['guard', 'Guard', 0, (t.bastion ? 'Block' : '−80% hit') + ' • +' + (3 + (t.recharge || 0)) + ' FP'],
    ['class', classes[s.c][2], t.tutor ? 2 : 3, classes[s.c][3]],
    [
      'pot',
      'Tonic ×' + s.pots,
      0,
      t.remedyPlus && !b.usedTonic ? 'Free • Heal 65%' : t.tonic ? 'Heal 65% + FP' : 'Heal 65%',
    ],
  ]
  if (t.stone) list.push(['bolt', 'Bolt', t.spark && !b.usedBolt ? 0 : 2, '2× magic'])
  if (t.bud) list.push(['heal', 'Bloomlight', 3, 'Heal 40%'])
  if (t.frost) list.push(['ice', 'Frost', 4, 'Magic + stun'])
  if (t.wave) list.push(['wave', 'Tsunami', 4, '3× magic'])
  activeCrew(s)
    .filter((id) => id < 8)
    .forEach((id, i) => {
      const a = story[id]
      list.push([i ? 'guest2' : 'guest', a.skill, 0, b.cd ? 'Ready in ' + b.cd : a.effect, id])
    })
  return list
}
export function turn(s, k, rand = Math.random) {
  const b = s.battle,
    t = stats(s),
    a = actions(s).find((q) => q[0] === k)
  const guest = k === 'guest' || k === 'guest2'
  if (
    !a ||
    a[2] > b.fp ||
    (k === 'pot' && !s.pots && !(t.remedyPlus && !b.usedTonic)) ||
    (guest && b.cd) ||
    s.hp <= 0 ||
    b.hp <= 0
  )
    return
  const prior = history(s, b, t)
  const e = intent(s),
    r = s.voyage?.r ?? s.r,
    hand = score(s, t)
  let dmg = 0,
    heal = 0,
    guard = 0,
    spell = false,
    stun = false,
    charge = 0
  if (hand.hunt?.met) b.found = true
  // Preview uses a shallow battle copy. Defer persistent credit until victory.
  if (s.voyage && !s.voyage.beyond && !fulfilled(s, r) && chapters[r].test(hand)) b.favor = true
  if (prior) b.previous = prior
  if (hand.run >= 3) b.playedRun = true
  if (k === 'guard') b.guarded = true
  if (hand.pairs) b.free = true
  if (b.monster === 3 && hand.run >= 3) b.cracked = true
  b.played = { ...b.played, [hand.name]: (b.played?.[hand.name] || 0) + 1 }
  const chain = hand.chain
  const reflects = b.trick === 'mimic' && pattern(b.copy).name === hand.name
  if ((b.trick === 'pirate' && b.ransom) || (b.trick === 'mimic' && !reflects)) b.passage = true
  if (b.trick === 'mimic') b.copy = [...b.dice]
  const focused = b.fp === t.fp
  b.fp -= a[2]
  if (k === 'attack') {
    dmg = t.atk + (t.stand ? t.def / 2 : 0) + (t.echo && b.lastSpell ? t.mag / 2 : 0)
    b.swings = (b.swings || 0) + 1
    if (t.second && b.swings % 3 === 0) dmg *= 2
    b.fp += t.quick ? 2 : 1
  }
  if (k === 'guard') {
    guard = t.bastion ? 1 : 0.8
    dmg = (t.atk * (t.counter || 0)) / 100 + (t.mirror ? e.damage / 2 : 0)
    b.fp += 3 + (t.recharge || 0)
    heal = [0, 0.08, 0.14, 0.2][t.bond[2]] + (t.bloom && t.bud ? 0.08 : 0)
  }
  if (k === 'pot') {
    if (!t.remedyPlus || b.usedTonic) s.pots--
    b.usedTonic = true
    if (t.tonic) b.fp = t.fp
    if (t.rally) charge = 0.6
    heal = 0.65
  }
  if (k === 'class') {
    dmg = [2.15 * t.atk, 2.4 * t.mag, 1.8 * t.atk, 1.65 * t.mag][s.c]
    if (!s.c) guard = 0.4
    spell = s.c % 2 === 1
    if (s.voyage && s.c === 2) dmg += t.atk * 0.32
    if (s.c === 3) {
      heal = 0.25
      // Convert excess healing into a thorn strike, capped by base health.
      if (s.voyage) dmg += Math.max(0, Math.min(t.hp * 0.25, s.hp - t.hp * 0.75)) * 0.42
      // Petals guarantees one 2. Matching twos reward a healing build.
      if (s.voyage && hand.counts[2]) dmg += t.hp * (hand.counts[2] === 1 ? 0.12 : 0.2)
    }
  }
  if (s.voyage && s.c === 3 && k === 'attack') dmg += t.hp * 0.065
  if (k === 'bolt' || k === 'ice' || k === 'wave') {
    spell = true
    dmg = t.mag * { bolt: 2, ice: 1.55, wave: 3 }[k]
    stun = k === 'ice'
    if (k === 'bolt') b.usedBolt = true
  }
  if (k === 'heal') {
    heal = 0.4
    spell = true
  }
  // A summoned art uses its normal shared cooldown and utility. Its strike
  // follows the player's hit without replacing the player's spell or charge.
  const summoned = !guest && dmg > 0 ? chain?.hero : undefined
  let allyStrike = 0
  if (guest || summoned != null) {
    const ally = guest ? a[4] : summoned
    b.cd = (s.zones[ally].bond ? 4 : 5) - (t.chorus ? 1 : 0)
    if (t.script) b.fp += 2
    const power = [t.mag, t.mag * 2.25, t.mag, t.atk * 3, 0, t.atk, t.mag * 3, t.atk * 2][ally]
    if (guest) {
      dmg = power
      spell = [0, 1, 2, 6].includes(ally)
    } else allyStrike = Math.round(power * (1 + (t.guest || 0) / 100))
    heal += [0.3, 0, 0, 0, 0.45, 0, 0, 0.35][ally]
    if (ally === 1) b.break = 4
    if (ally === 2) stun = true
    if (ally === 4) b.fp = t.fp
    if (ally === 5) charge = 1
  }
  // Damage bonuses stack additively. Conditional effects check the pre-hit state.
  const full = b.hp === b.max
  const bonus =
    t.linkDamage +
    (full ? t.open || 0 : 0) +
    (focused ? t.surge || 0 : 0) +
    (s.hp < t.hp / 2 ? t.rage || 0 : 0) +
    (b.hp < b.max / 3 ? t.finish || 0 : 0) +
    (k === 'attack' ? t.strike || 0 : k === 'class' ? t.arts || 0 : guest ? t.guest || 0 : 0) +
    (spell ? t.cast || 0 : 0)
  dmg *= 1 + bonus / 100
  if (spell && dmg && b.frostfire) {
    dmg *= 1.6
    b.frostfire = false
  }
  if (stun && t.frostfire) b.frostfire = true
  b.lastSpell = spell
  if (dmg) b.hits = (b.hits || 0) + 1
  const crit =
    dmg && ((t.comet && full) || (t.keen && b.hits % 4 === 0) || b.critRoll < (t.crit + (b.luck || 0)) / 100)
  if (t.steady && dmg) b.luck = crit ? 0 : (b.luck || 0) + 15
  if (e.i === 2 && !spell && !(b.broken & 4) && !b.break && k !== 'guard')
    dmg *= 0.5 + Math.min(100, t.pierce || 0) / 200
  if (t.shatter && k === 'attack') b.break = 3
  if (dmg) {
    dmg *= 1 + b.charge
    b.charge = 0
  }
  if (crit) {
    dmg *= 1.65 + t.bond[5] * 0.3 + (t.critPower || 0) / 100
    if (t.gambler) b.fp += 2
    if (t.leech) heal += 0.08
  }
  const wasCalm = b.kind === 'boss' && b.hp > b.max / 2
  const scale = reflects || resist(b, hand) ? 0.5 : 1
  if (t.thirst && dmg) dmg += Math.min(0.5, heal + hand.heal / 100) * t.hp * (t.cupAwake ? 0.62 : 0.42)
  if (t.argument && dmg && hand.counts[6]) b.store = 0
  const base = Math.round((dmg * hand.power * scale) / 100)
  const hits = dmg && chain ? chain.hits.map((n) => Math.ceil(n * scale)) : []
  const pair = friendship(s)
  const dive = !!dmg && pair?.ready && pair.duo === 1 && hand.counts[6]
  if (dive) hits.push(Math.ceil(Math.max(t.mag, t.atk) * 1.35 * scale))
  if (allyStrike) hits.push(Math.ceil(allyStrike * scale))
  dmg = base + hits.reduce((sum, x) => sum + x, 0)
  if (chain?.freeze) {
    stun = true
    b.frozen = true
  }
  if (chain?.shatter && hits.length) b.frozen = false
  if (chain?.risk) s.hp -= chain.risk
  const toll = dieOf(s) === 'cursed' && b.special >= 0 ? Math.min(s.hp - 1, Math.ceil(t.hp * 0.05)) : 0
  s.hp -= toll
  const part = b.aim && hand.goal?.met && dmg ? targets(r, s.voyage?.beyond)[b.aim] : ''
  if (part) {
    b.broken = (b.broken || 0) | (1 << b.aim)
    b.aim = 0
  }
  b.high = Math.max(b.high || 0, dmg)
  b.dealt = dmg
  b.fp += hand.focus
  heal += hand.heal / 100
  if (spell) {
    if (t.shieldSpell && t.shield) guard = Math.max(0.25, guard)
    heal += t.bond[1] * 0.05
    charge = Math.max(charge, t.bond[0] * 0.25)
  }
  b.charge = Math.max(b.charge, charge)
  if (t.meditate && (b.turn + 1) % 3 === 0) b.fp++
  if (t.renewal && s.hp < t.hp / 2) heal += 0.04
  const healing = s.voyage?.heat >= 3 ? 0.7 : 1
  let life = Math.ceil(
    (heal * t.hp + dmg * (t.drain + (k === 'class' && s.c === 2 ? 0.5 : 0))) *
      healing *
      (1 + (t.remedy || 0) / 100),
  )
  b.hp = Math.max(0, b.hp - dmg)
  const hit =
    b.hp && !stun
      ? Math.round(
          (e.damage - (k === 'guard' && b.monster === 0 ? b.bagHit || 0 : 0)) *
            (1 - guard) *
            (1 - hand.block / 100),
        )
      : 0
  b.taken = hit
  if (hit) b.firstHit = true
  if (e.i === 3 && hit && !guard) b.fp -= 2
  if (e.i === 4 && hit && !guard) {
    if (r === 0 && s.voyage?.heat === 0) b.fp -= 1
    else if ([0, 4, 7].includes(r)) b.fp = 0
    if ([2, 5].includes(r)) b.cd += 2
    if ([1, 3, 6, 7].includes(r)) b.hp = Math.min(b.max, b.hp + Math.ceil(b.max * 0.06))
  }
  b.fp = Math.min(t.fp, Math.max(0, b.fp))
  s.hp = Math.max(0, Math.min(t.hp, s.hp + life) - hit)
  if (!s.hp && t.bond[4] && !b.rose) {
    s.hp = Math.ceil(t.hp * [0, 0.15, 0.35, 0.6][t.bond[4]])
    b.rose = true
    life = s.hp
  }
  const transform = wasCalm && b.hp > 0 && b.hp <= b.max / 2
  b.fx = {
    faces: [...b.dice],
    dive,
    rare:
      hand.name === 'Perfect Straight' || hand.top >= 5 || hand.counts[7]
        ? hand.counts[7]
          ? 'SEVENTH FACE'
          : hand.name.toUpperCase()
        : '',
    pair: hand.pairs > 0,
    base,
    hits,
    summoned,
    spell,
    crit: !!crit,
    part,
    transform,
    reflects,
    life,
    guard,
    stun,
    risk: (chain?.risk || 0) + toll,
    freeze: chain?.freeze,
    shatter: chain?.shatter && !!hits.length,
    summon: !!dive || (s.voyage?.calling === 'summoner' && !!hits.length),
    broken: !!hand.goal?.met,
    paid: b.paid,
  }
  b.turn++
  if (b.cd) b.cd--
  if (b.break) b.break--
  b.log = [
    transform ? 'Fury!' : dive ? 'Dragon dive!' : '',
    summoned != null
      ? story[summoned].skill
      : part
        ? part + ' broken'
        : hand.goal?.met
          ? 'Break!'
          : reflects
            ? 'Copied!'
            : chain?.freeze
              ? 'Frozen!'
              : hits.length
                ? (chain?.shatter ? 'Shatter' : 'Spirits') + ' ×' + hits.length
                : '',
    b.fx.risk ? '−' + b.fx.risk + ' HP' : '',
    crit ? 'Critical!' : '',
    dmg ? 'Dealt ' + dmg : '',
    life ? 'Heal ' + life : '',
    guard ? 'Guard' : '',
    hit ? 'Took ' + hit : stun ? 'Stunned' : '',
  ]
    .filter(Boolean)
    .join(' • ')
  if (b.hp && s.hp) rollHand(s, t, rand)
  return true
}
// Run the same resolver on ephemeral values so the preview includes Shell,
// critical hits, spells, charged attacks and blocks exactly as they will land.
export function preview(s, k) {
  const copy = { ...s, battle: { ...s.battle } }
  if (!turn(copy, k, () => 0)) return null
  return { damage: copy.battle.dealt, taken: copy.battle.taken, life: copy.hp }
}
export function migrate(s) {
  if (!s) return s
  settle(s)
  if (!s.roster) {
    s.roster = []
    s.party = []
    if (s.zones[s.r].guest) recruit(s, s.r)
    s.zones.forEach((zone, id) => {
      if (zone.guest) recruit(s, id)
    })
  }
  s.records ??= story.map(() => ({ best: -1, wins: 0 }))
  s.world ??= s.r
  s.heat ??= 0
  for (const item of s.items) {
    item.copies ??= 0
    item.tier ??= 0
  }
  if (s.battle && !s.battle.dice) rollHand(s, stats(s))
  s.version = 2
  return s
}
export function reward(s, rand = Math.random) {
  let b = s.battle,
    z = zone(s),
    multi = b.kind === 'wild' ? 1 : b.kind === 'elite' ? 2 : 4
  let xp = Math.round((13 + 1.32 * b.l) * multi),
    gold = (4 + Math.floor(b.l / 3)) * multi
  const t = stats(s)
  if (t.fortune) gold = Math.ceil(gold * (1 + t.fortune / 100))
  s.gold += gold
  s.wins++
  trackWin(s, b)
  z.kills++
  if (multi > 1) mark(s, b.kind, b.id)
  let extra = []
  if (t.finds && rand() < t.finds / 100) {
    s.gems++
    extra.push('Bonus gem')
  }
  if (t.steal && multi > 1) {
    s.pots++
    s.gems += 2
    extra.push('Plunder • 2 gems + tonic')
  }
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
  const level = gain(s, xp)
  const max = stats(s).hp
  s.hp = Math.min(max, s.hp + Math.ceil(max * ((multi === 1 ? 0.19 : 0.42) + (t.after || 0) / 100)))
  s.battle = null
  return [xp + ' XP • ' + gold + ' gold', ...extra, level].filter(Boolean)
}
