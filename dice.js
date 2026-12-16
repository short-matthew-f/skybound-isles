import { story } from './story.js'

// Each source contributes a rule to the same hand. The descriptions displayed in
// the tree, backpack, crew screen and battle come from this table.
export const rules = {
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
    if (it.x >= 0) {
      add(gearRules[it.id], it.id)
      stars += it.tier || 0
    }
  for (const track of t.paths) add(pathRules[track], track)
  for (const id of activeCrew(s)) add(crew[id].rule, crew[id].name)
  const v = s.voyage
  if (v) {
    add(skies[v.r][1], skies[v.r][0])
    for (const key of v.boons) add(key, 'Voyage')
  }
  const repeats = edits.reduce((n, key) => n + effects[key] - 1, 0)
  const links = Object.keys(t.links).length
  return {
    effects,
    sources,
    edits,
    stars,
    links,
    rolls: Math.max(1, 2 + (effects.reroll || 0) - (v?.heat >= 2 ? 1 : 0)),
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
  const count = Math.min(6, base + (b.turn ? 0 : kit.effects.echo || 0))
  b.dice = Array.from({ length: count }, () => roll(rand))
  b.selected = b.dice.indexOf(Math.min(...b.dice))
  b.rerolls = kit.rolls
  b.edits = kit.changes
  b.critRoll = rand()
}
export function resultFace(b, key) {
  const i = b.selected
  return techniques[key]?.(b.dice[i], b.dice, i)
}
export function changeDie(s, t, key, rand = Math.random) {
  const b = s.battle
  if (!b?.hp || !s.hp || !b.dice?.[b.selected]) return false
  const kit = diceKit(s, t),
    i = b.selected
  if (key === 'reroll') {
    if (!b.rerolls) return false
    b.rerolls--
    b.dice[i] = Math.max(roll(rand), kit.effects.weight ? 3 : 1)
  } else {
    if (!b.edits || !kit.edits.includes(key)) return false
    const n = resultFace(b, key)
    if (n === b.dice[i]) return false
    b.edits--
    b.dice[i] = n
    if (key === 'split') b.dice.push(3)
  }
  return true
}
export function pattern(d) {
  const counts = Array(7).fill(0)
  for (const n of d) counts[n]++
  let streak = 0,
    run = 0
  for (const n of counts) {
    streak = n ? streak + 1 : 0
    run = Math.max(run, streak)
  }
  const top = Math.max(...counts),
    pairs = counts.filter((n) => n >= 2).length
  const choices = [
    ['High roll', 0],
    ['Pair', pairs ? 25 : 0],
    ['Two pair', pairs >= 2 ? 55 : 0],
    ['Triple', top >= 3 ? 80 : 0],
    ['Straight', run >= 3 ? (run - 2) * 45 : 0],
    ['Full house', top === 3 && pairs >= 2 ? 135 : 0],
    ['Four alike', top === 4 ? 170 : 0],
    ['Five alike', top === 5 ? 270 : 0],
    ['Six alike', top === 6 ? 400 : 0],
  ]
  const [name, bonus] = choices.reduce((a, b) => (b[1] > a[1] ? b : a))
  return { name, bonus, counts, run, top, pairs, sum: d.reduce((a, b) => a + b, 0) }
}
export function score(s, t) {
  const kit = diceKit(s, t),
    b = s.battle,
    hand = pattern(b.dice)
  const { sum, bonus, counts: c, top, run, pairs } = hand
  // Effects can stack across crew, voyage powers and gear. Named hands pay once.
  const e = (k) => kit.effects[k] || 0
  const odd = c[1] + c[3] + c[5],
    even = c[2] + c[4] + c[6]
  const power =
    38 +
    sum * 5 +
    bonus +
    kit.stars * 3 +
    kit.links * 5 +
    e('six') * c[6] * 15 +
    e('fang') * c[5] * 18 +
    e('odd') * odd * 9 +
    e('low') * (c[1] + c[2]) * 14 +
    (pairs ? e('pair') * 25 : e('full') * 30) +
    (run >= 3 ? e('run') * 45 : 0) +
    (top >= 3 ? e('three') * 75 : 0) +
    (sum >= 16 ? e('high') * 35 : 0) +
    e('thrift') * b.rerolls * 8 +
    e('chase') * (kit.rolls - b.rerolls) * 9
  const block = Math.min(
    75,
    e('guard') * c[1] * 16 +
      e('even') * even * 5 +
      e('fours') * c[4] * 10 +
      (pairs ? e('ward') * 18 : 0) +
      (top >= 3 ? e('last') * 35 : 0),
  )
  const heal = e('bloom') * c[2] * 3 + (pairs ? e('drain') * 5 : 0)
  const focus = e('focus') * c[3] + (run >= 3 ? e('flow') * 2 : 0)
  const goal = weakness(s, hand)
  return {
    ...hand,
    goal,
    power: power + (goal?.met ? 100 : 0),
    block: goal?.met ? Math.min(90, block + 50) : block,
    heal,
    focus,
  }
}

// A guardian changes its weakness at half life. Check the pre-action HP so
// crossing the threshold never moves the goal while the player edits a hand.
function weakness(s, { counts: c, run, pairs, top, sum }) {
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
  const id = ((b.sprite % 8) + (b.hp <= b.max / 2 ? 3 : 0)) % 8
  return { label: goals[id][0], met: goals[id][1] }
}
