import { built, newPets, friendship, drawSpecial, afterReroll, scoreTides } from './tides.js'
import { combo, bloodPrice, canBleed, callingPowers } from './tempest.js'
import { chapters, fulfilled } from './quests.js'
import { treasures, relicById, onHunt, huntGoal } from './relics.js'
import { story } from './story.js'

// Each source contributes a rule to the same hand. The descriptions displayed in
// the tree, backpack, crew screen and battle come from this table.
export const rules = {
  ...callingPowers,
  wrath: [
    'Reckoning',
    'Reroll below 6 to charge. A hit with a 6 releases it. +2 attack per other item sharing a row.',
  ],
  rewind: ['Rewind', 'Tricks restores one turn per fight.'],
  thirst: ['Thirst', 'Beside a weapon, healing adds damage. Beside armor, gain block.'],
  spin: ['Spin', 'Add 2. Wrap from 6 to 1.'],
  ebb: ['Ebb', 'Subtract 2. Wrap from 1 to 6.'],
  left: ['Trace', 'Copy the die to the left. Wrap at the start.'],
  cinders: ['Kindle', 'A 1 and a 6 together add 45% damage.'],
  shower: ['Downpour', '3 consecutive faces block 24% damage.'],
  gears: ['Interlock', 'Two pairs restore 2 FP and add 40% damage.'],
  glide: ['Glide', 'All different faces block 20% damage.'],
  moon: ['Moonrise', 'Exactly 21 pips add 100% damage and heal 10% life.'],
  flip: ['Flip', 'Flip a die to its opposite face.'],
  lift: ['Lift', 'Add 1 to a die.'],
  lower: ['Trim', 'Subtract 1 from a die.'],
  mirror: ['Match', 'Copy the die on the right. Wrap at the end.'],
  forge: ['Forge', 'Turn a 1 or 2 into a 5.'],
  split: ['Split', 'Change a 6 to a 3 and add a 3 this turn.'],
  double: ['Double', 'Double a die up to 6.'],
  crown: ['Crown', 'Set any die to 6.'],
  wild: ['Wild', 'Copy your highest die.'],
  reroll: ['Tailwind', '+1 reroll per turn.'],
  guard: ['Bulwark', 'Each 1 blocks 16% of incoming damage.'],
  bloom: ['Petals', 'Set a die to 2. Each 2 heals 3% life.'],
  focus: ['Spark', 'Each 3 restores 1 focus after acting.'],
  fours: ['Rampart', 'Each 4 blocks 10% damage.'],
  fang: ['Hunt', 'Each 5 adds 18% damage.'],
  six: ['Flare', 'Each 6 adds 15% damage.'],
  even: ['Mist', 'Even faces each block 5% damage.'],
  odd: ['Ember', 'Odd faces each add 9% damage.'],
  pair: ['Twins', '+25% damage with matching dice.'],
  run: ['Current', '+45% damage with 3 or more consecutive faces.'],
  full: ['Harmony', 'All different faces add 30% damage.'],
  ward: ['Shelter', 'Matching dice block 18% damage.'],
  thrift: ['Patience', 'Each unused reroll adds 8% damage.'],
  chase: ['Pursuit', 'Each spent reroll adds 9% damage.'],
  drain: ['Roots', 'Matching dice heal 5% life.'],
  flow: ['Channel', '3 or more consecutive faces restore 2 focus.'],
  low: ['Underdog', 'Each 1 or 2 adds 14% damage.'],
  high: ['Overture', '+35% damage at 16 or more pips.'],
  echo: ['Echo', '+1 die on the first turn, up to 6.'],
  craft: ['Dexterity', '+1 die edit per turn.'],
  weight: ['Lead', 'A reroll never lands below 3.'],
  rescue: ['Harbor', 'Heal 12% more life after each fight.'],
  last: ['Last light', 'Triples block 35% damage.'],
  three: ['Trident', 'Triples add 75% damage.'],
}
export const gearRules = {
  ...Object.fromEntries(treasures.map((r) => [r.id, r.rule])),
  argument: 'wrath',
  glass: 'rewind',
  cup: 'thirst',
  blade: 'flip',
  rod: 'double',
  bow: 'mirror',
  bud: 'bloom',
  shield: 'guard',
  stone: 'lift',
  boots: 'reroll',
  lens: 'lower',
  ring: 'drain',
  frost: 'fours',
  fang: 'fang',
  lamp: 'focus',
  mail: 'ward',
  wave: 'run',
  watch: 'echo',
  wing: 'split',
  crown: 'crown',
}
export const pathRules = {
  Duelist: 'pair',
  Vanguard: 'forge',
  Berserker: 'six',
  Storm: 'odd',
  Sorcery: 'mirror',
  Enchanter: 'focus',
  Packcraft: 'craft',
  Scholar: 'lower',
  Kinship: 'flow',
  Sentinel: 'fours',
  Guardian: 'even',
  Riposte: 'low',
  Herbalist: 'bloom',
  Heart: 'drain',
  'Blood pact': 'high',
  Fortune: 'reroll',
  Fate: 'wild',
  Trickster: 'full',
}
export const skies = [
  ['Sunrise', 'six'],
  ['Spring tide', 'even'],
  ['Fireflies', 'odd'],
  ['Eruption', 'chase'],
  ['Monsoon', 'bloom'],
  ['Clockwork', 'pair'],
  ['Jet stream', 'run'],
  ['Eclipse', 'full'],
]
export const boons = [
  'pair',
  'echo',
  'craft',
  'three',
  'run',
  'thrift',
  'weight',
  'drain',
  'rescue',
  'last',
  'crown',
  'full',
  'high',
  'low',
  'wild',
  'chase',
  'reroll',
  'focus',
  'split',
  'ward',
  'six',
  'odd',
  'flow',
  'fang',
]
export const crew = [
  ...story.map(({ guest }, r) => ({
    name: guest,
    rule: ['guard', 'run', 'low', 'six', 'bloom', 'craft', 'high', 'echo'][r],
    r,
  })),
  { name: 'Mochi', rule: 'pair', r: 0 },
  { name: 'Kiko', rule: 'weight', r: 2 },
  { name: 'Sprig', rule: 'drain', r: 4 },
  { name: 'Flick', rule: 'wild', r: 6 },
  ...newPets,
]
export const describe = (key) => rules[key][0] + ' • ' + rules[key][1]
export const activeCrew = (s) => s.party ?? (s.zones[s.r].guest ? [s.r] : [])
export function recruit(s, id) {
  s.roster ??= []
  s.party ??= []
  if (s.roster.includes(id)) return ''
  s.roster.push(id)
  const aboard = s.party.length < 2
  if (aboard) s.party.push(id)
  return crew[id].name + (aboard ? ' joined your party!' : ' joined your roster!')
}
export function equip(s, id, slot) {
  s.party ??= []
  if (s.battle || ![0, 1].includes(slot) || slot > s.party.length) return false
  if (id === null) {
    if (slot >= s.party.length) return false
    s.party.splice(slot, 1)
  } else {
    if (!s.roster?.includes(id) || s.party.includes(id)) return false
    s.party[slot] = id
  }
  return true
}
export const techniques = {
  spin: (n) => 1 + ((n + 1) % 6),
  ebb: (n) => 1 + ((n + 3) % 6),
  left: (_, d, i) => d[(i + d.length - 1) % d.length],
  bloom: (n) => 2,
  flip: (n) => 7 - n,
  lift: (n) => Math.min(6, n + 1),
  lower: (n) => Math.max(1, n - 1),
  mirror: (n, d, i) => d[(i + 1) % d.length],
  forge: (n) => (n <= 2 ? 5 : n),
  split: (n, d) => (n === 6 && d.length < 6 ? 3 : n),
  double: (n) => Math.min(6, 2 * n),
  crown: () => 6,
  wild: (n, d) => Math.max(...d),
}
export function diceKit(s, t) {
  const effects = {},
    sources = [],
    edits = []
  function add(key, name) {
    if (techniques[key] && !edits.includes(key)) edits.push(key)
    effects[key] = (effects[key] || 0) + 1
    sources.push([key, name])
  }
  let stars = 0
  for (const it of s.items)
    if (it.x >= 0 && it.id !== t.sealed) {
      add(gearRules[it.id], it.id)
      if (t.links[it.id] && relicById[it.id]) add(relicById[it.id].linked, relicById[it.id].name + ' link')
      stars += it.tier || 0
    }
  for (const track of t.paths) add(pathRules[track], track)
  for (const id of activeCrew(s)) {
    add(crew[id].rule, crew[id].name)
    if (id < 8 && fulfilled(s, id)) add(chapters[id].gift, crew[id].name + ' • ' + chapters[id].request)
  }
  const v = s.voyage
  if (v) {
    add(skies[v.r][1], skies[v.r][0])
    for (const key of v.boons) add(key, 'Voyage')
  }
  const duo = friendship(s)
  if (duo?.ready && duo.duo === 6 && !s.battle?.turn) add('craft', 'Stolen time')
  if (built(s, 5) && !s.battle?.turn) add('craft', 'Hangar')
  const repeats = edits.reduce((n, key) => n + effects[key] - 1, 0)
  const links = Object.keys(t.links).length
  return {
    effects,
    sources,
    edits,
    stars,
    links,
    rolls: Math.max(1, 2 + (effects.reroll || 0) - (v?.heat >= 2 ? 1 : 0) - (effects.shadow || 0)),
    changes: 1 + repeats + (effects.craft || 0) + (links >= 2 ? 1 : 0),
  }
}
function roll(rand) {
  return 1 + Math.floor(rand() * 6)
}
export function rollHand(s, t, rand = Math.random) {
  const b = s.battle,
    kit = diceKit(s, t)
  const base = s.voyage
    ? 3 + Math.floor(s.voyage.stage / 2)
    : 3 + Number(b.kind !== 'wild') + Number(b.kind === 'boss')
  const count = Math.min(6, base + (kit.effects.wildwind || 0) + (b.turn ? 0 : kit.effects.echo || 0))
  b.dice = Array.from({ length: count }, () => roll(rand))
  drawSpecial(s, b, rand)
  b.rolled = 0
  if (b.trick === 'pirate') {
    b.stolen = Math.max(...b.dice)
    const stolenAt = b.dice.indexOf(b.stolen)
    b.stoleSpecial = stolenAt === b.special
    if (b.stoleSpecial) b.special = -1
    b.dice.splice(stolenAt, 1)
    b.ransom = 0
  }
  if (s.voyage?.calling === 'bloodKnight') b.paid = 0
  b.selected = b.dice.indexOf(Math.min(...b.dice))
  b.rerolls = kit.rolls
  b.edits = kit.changes
  b.critRoll = rand()
  b.undo = []
}
export function resultFace(b, key) {
  const i = b.selected
  if (i === b.jammed || b.dice[i] === 7) return b.dice[i]
  const n = techniques[key]?.(b.dice[i], b.dice, i)
  return n > 6 ? b.dice[i] : n
}
export function changeDie(s, t, key, rand = Math.random) {
  const b = s.battle
  if (!b?.hp || !s.hp || !b.dice?.[b.selected]) return false
  const kit = diceKit(s, t),
    i = b.selected
  if (i === b.jammed) return false
  if (key === 'blood') {
    if (!canBleed(s, t)) return false
    b.undo.push({ dice: [...b.dice], selected: i, paid: 0, blood: true })
    b.paid = bloodPrice(t)
    s.hp -= b.paid
    b.dice[i] = 6
  } else if (key === 'reroll') {
    if (!b.rerolls) return false
    b.undo = []
    b.rerolls--
    b.rolled = (b.rolled || 0) + 1
    b.dice[i] = afterReroll(s, b, i, t, rand, Math.max(roll(rand), kit.effects.weight ? 3 : 1))
  } else {
    if (!b.edits || !kit.edits.includes(key)) return false
    const n = resultFace(b, key)
    if (n === b.dice[i]) return false
    b.undo ??= []
    b.undo.push({ dice: [...b.dice], selected: i })
    b.edits--
    b.dice[i] = n
    if (key === 'split') b.dice.push(3)
  }
  return true
}
// Undo only deterministic edits since the last roll. No scouting future rolls.
export function undoEdit(s) {
  const b = s.battle
  if (!s.hp || !b?.hp || !b.undo?.length) return false
  const { blood, ...previous } = b.undo.pop()
  if (blood) s.hp += b.paid
  else b.edits++
  Object.assign(b, previous)
  return true
}
// Indexed by the number of consecutive faces beyond the first three.
// The dice guide and the hand evaluator use the same ranks and bonuses.
export const sequences = [
  ['Run', 45],
  ['Small Straight', 90],
  ['Large Straight', 135],
  ['Perfect Straight', 180],
]
export function pattern(d) {
  const counts = Array(8).fill(0)
  for (const n of d) counts[n]++
  let streak = 0,
    run = 0,
    start = 0
  for (let face = 1; face <= 7; face++) {
    streak = counts[face] ? streak + 1 : 0
    if (streak > run) {
      run = streak
      start = face - run + 1
    }
  }
  const top = Math.max(...counts),
    pairs = counts.filter((n) => n >= 2).length,
    sequence = sequences[run - 3]
  const choices = [
    sequence ?? ['High roll', 0],
    ['Pair', pairs ? 25 : 0],
    ['Two pair', pairs >= 2 ? 55 : 0],
    ['Triple', top >= 3 ? 80 : 0],
    ['Full house', top === 3 && pairs >= 2 ? 135 : 0],
    ['Four alike', top === 4 ? 170 : 0],
    ['Five alike', top === 5 ? 270 : 0],
    ['Six alike', top === 6 ? 400 : 0],
  ]
  const [name, bonus] = choices.reduce((a, b) => (b[1] > a[1] ? b : a))
  const faces = name === sequence?.[0] ? Array.from({ length: run }, (_, i) => start + i).join('–') : ''
  return { name, bonus, counts, run, start, faces, top, pairs, sum: d.reduce((a, b) => a + b, 0) }
}
export function score(s, t) {
  const kit = diceKit(s, t),
    b = s.battle,
    hand = pattern(b.dice)
  const { sum, bonus, counts: c, top, run, pairs } = hand
  const odd = c[1] + c[3] + c[5] + c[7],
    even = c[2] + c[4] + c[6]
  const goal = weakness(s, hand)
  let hunt = null
  if (onHunt(s.voyage)) {
    const [label, test] = huntGoal(s.voyage)
    hunt = { label, met: !!test({ ...hand, odd, even }) }
  }

  // Use one ledger for the combat resolver and the tappable breakdown.
  // Damage is measured in hundredths of the hand multiplier.
  const lines = []
  const total = { power: 0, block: 0, heal: 0, focus: 0 }
  function record(stat, label, amount, sources = []) {
    if (!amount) return
    total[stat] += amount
    lines.push({ stat, label, amount, sources })
  }
  function effect(key, value, stat = 'power') {
    if (!value || !kit.effects[key]) return
    const sources = kit.sources.filter(([k]) => k === key).map(([, source]) => source)
    record(stat, rules[key][0], value * sources.length, sources)
  }
  record('power', 'Base roll', 38)
  record('power', sum + ' pips', sum * 5)
  record('power', hand.name, bonus)
  record('power', 'Fusion', kit.stars * 3)
  record('power', 'Gear links', kit.links * 5, Object.keys(t.links))
  effect('six', c[6] * 15)
  effect('fang', c[5] * 18)
  effect('odd', odd * 9)
  effect('low', (c[1] + c[2]) * 14)
  effect('pair', pairs && 25)
  effect('full', !pairs && 30)
  effect('run', run >= 3 && 45)
  effect('three', top >= 3 && 75)
  effect('high', sum >= 16 && 35)
  effect('thrift', b.rerolls * 8)
  effect('shadow', 60)
  effect('chase', (b.rolled ?? kit.rolls - b.rerolls - (b.ransom || 0) - (b.spent || 0)) * 9)
  effect('cinders', c[1] && c[6] && 45)
  const interlock = pairs >= 2 || top >= 4
  effect('gears', interlock && 40)
  effect('moon', sum === 21 && 100)
  if (goal?.met) record('power', 'Boss break', 100)
  effect('guard', c[1] * 16, 'block')
  effect('even', even * 5, 'block')
  effect('fours', c[4] * 10, 'block')
  effect('ward', pairs && 18, 'block')
  effect('last', top >= 3 && 35, 'block')
  effect('shower', run >= 3 && 24, 'block')
  effect('glide', !pairs && 20, 'block')
  if (goal?.met) record('block', 'Boss break', 50)
  const chain = combo(s, t, kit, hand, record)
  const matched = b.trick === 'vault' && sum % 2 === b.turn % 2
  if (matched) {
    record('power', 'Queen’s wager', 65)
    record('block', 'Queen’s wager', total.block)
  }
  scoreTides(s, t, hand, record)
  if (b.broken & 4) record('power', 'Exposed core', 40)
  const cap = goal?.met ? 90 : 75
  if (total.block > cap) record('block', 'Block limit', cap - total.block)
  effect('bloom', c[2] * 3, 'heal')
  effect('drain', pairs && 5, 'heal')
  effect('moon', sum === 21 && 10, 'heal')
  effect('focus', c[3], 'focus')
  effect('flow', run >= 3 && 2, 'focus')
  effect('gears', interlock && 2, 'focus')
  return { ...hand, ...total, lines, goal, hunt, chain, matched }
}

// A guardian changes its weakness at half life. Check the pre-action HP so
// crossing the threshold never moves the goal while the player edits a hand.
export function weakness(s, { counts: c, run, pairs, top, sum }, target = s.battle.aim) {
  const b = s.battle
  if (b.kind !== 'boss') return null
  const even = c[2] + c[4] + c[6]
  const goals = [
    ['Two 6s', c[6] >= 2],
    ['Four evens', even >= 4],
    ['Four odds', b.dice.length - even >= 4],
    ['Triple', top >= 3],
    ['Two 2s', c[2] >= 2],
    ['Two pairs', pairs >= 2 || top >= 4],
    ['4 in a row', run >= 4],
    ['23+ pips', sum >= 23],
  ]
  const id = ((b.sprite % 8) + (target || (b.hp <= b.max / 2 ? 3 : 0))) % 8
  return { label: goals[id][0], met: goals[id][1] || !!c[7] }
}
