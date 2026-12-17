// Permanent milestones are derived from campaign records so returning heroes
// receive the same opportunities as new ones. No changes are made by previews.
export const legends = {
  argument: [
    'The Last Argument',
    '10 01 11 21 12 13',
    'atk',
    7,
    'Reroll below 6 to store a charge. Strike with a 6 to spend up to five charges.',
    'argument',
  ],
  glass: [
    'Unfinished Hourglass',
    '00 10 11 12 22',
    'mag',
    6,
    'Rewind one turn per battle. Other gear in its columns grants magic.',
    'glass',
  ],
  cup: [
    'Vampire’s Chalice',
    '00 20 01 11 21 12',
    'hp',
    20,
    'Touch a weapon to turn healing into damage, or armor for block.',
    'cup',
  ],
}
export const legacyNames = Object.keys(legends)
export const awakenings = {
  argument: 'Charge bonus rises from +0.22 to +0.34.',
  glass: 'Column bonus rises from +2 to +3 magic per item.',
  cup: 'Block rises from 15% to 23%. Healing adds 48% more damage.',
}
export const stories = [
  'The duellist never swung twice. For twenty years she listened to the steel argue with itself.',
  'Cog tried to stop the flood. Somewhere inside this glass, he is still trying.',
  'The queen drank every wound in her kingdom. When the glass cracked, the trees grew red leaves.',
]
export const roads = [
  ['Ember camp', 'Recover 50% life. Win for a tonic and 2 gems.', 'argument'],
  ['Sunken treasury', 'Face a monster with 55% more life. Win a legendary copy.', 'cup'],
  ['The castaway', 'Win after guarding at least once to save a stranger.', 'glass'],
  ['Moon shrine', 'Start at 1 FP. Win with a Run or longer played for a legendary copy.', 'glass'],
]
export const foes = [
  ['Goblin King', 'Each reroll adds the discarded pips to his next attack. Guard empties the sack.', 'Sack'],
  [
    'Clockwork Knight',
    'One die jams each turn. Spend a reroll in Tricks to unlock it or play the face it shows.',
    'Jammed die',
  ],
  [
    'Coral Siren',
    'Her first reroll each turn guarantees a 6 at the cost of 8% of your max life.',
    'Siren song',
  ],
  [
    'Temple Turtle',
    'A shell cuts damage in half. A Run of three or longer shatters it for good.',
    'Hard shell',
  ],
  [
    'Twin Dragons',
    'Match the glowing head with more odd or even dice. The wrong head absorbs half your damage.',
    'Twin breath',
  ],
  [
    'The Collector',
    'Your first packed item loses its dice power and stats for two turns. A pair sets it free sooner.',
    'Confiscated',
  ],
  [
    'The Last Witness',
    'A whale carries the year we lost. Bring a 7 to break every seal. The second voice wakes at half life.',
    'Lost year',
  ],
]
export const buildings = [
  ['Lighthouse', 1, 'Light the beam. Recover 5% extra life after voyage fights.'],
  ['Docks', 1, 'Store one die for any later turn in a fight. Open Tricks to bank it.'],
  ['Smithy', 2, 'Gem upgrades from +2 onward cost one less.'],
  ['Tavern', 2, 'Win a guardian fight to get an extra copy of your chosen loot.'],
  ['Sanctuary', 3, 'Companions grow twice as close and the egg ages twice as fast.'],
  ['Hangar', 4, 'Launch by air. Gain an extra edit on each opening hand.'],
  ['Cottage', 1, 'Display a trophy at home. Start each voyage with an extra tonic on the first victory.'],
]
export const clears = (s) => s.records?.filter((x) => x.wins).length || 0
export const heats = (s) => s.records?.filter((x) => x.best >= 1).length || 0
export const built = (s, i) => s.tide?.town.includes(i)
export const timber = (s) => clears(s) + heats(s) - (s.tide?.town.length || 0) - (s.tide?.spentWood || 0)
export function settle(s) {
  if (!s.tide)
    s.tide = {
      town: [],
      bond: {},
      records: {},
      pages: {},
      layouts: [],
      wins: 0,
      egg: Math.min(s.wins || 0, 99),
      die: 'plain',
      trophy: 0,
      news: [],
      veil: 0,
    }
  return s.tide
}
export const logNews = (s, msg) => {
  const d = settle(s)
  d.news = [msg, ...d.news].slice(0, 10)
  d.unread = true
}
export function commission(s, id, give) {
  const d = settle(s)
  if (s.battle || s.voyage || d.town.length !== buildings.length || timber(s) < 1 || !legends[id])
    return false
  d.spentWood = (d.spentWood || 0) + 1
  logNews(s, 'Shipyard • ' + give(s, id))
  return true
}
export function restore(s, i) {
  if (
    s.battle ||
    s.voyage ||
    !buildings[i] ||
    !Number.isInteger(i) ||
    built(s, i) ||
    clears(s) < buildings[i][1] ||
    timber(s) < 1
  )
    return false
  settle(s).town.push(i)
  logNews(s, buildings[i][0] + ' rebuilt • ' + buildings[i][2])
  return true
}
export const diceTypes = {
  plain: ['Ivory', 'Fair die. All six faces roll normally.', 'Always available', () => true],
  loaded: [
    'Double or nothing',
    'Faces 1, 1, 1, 6, 6, 6. Rerolls use the same sides.',
    'Clear one world',
    (s) => clears(s) >= 1,
  ],
  tide: [
    'Sea glass',
    'Faces 2, 2, 3, 4, 4, 6. Even results heal 4% life.',
    'Clear two worlds',
    (s) => clears(s) >= 2,
  ],
  cursed: [
    'Red moon',
    'Faces 1, 3, 5, 5, 6, 6. +0.65 damage but lose 5% of max life when acting.',
    'Defeat a detour monster',
    (s) => s.tide?.roads > 0,
  ],
  prism: [
    'Prism',
    'Once per battle, choose any normal face for this die in Tricks.',
    'Clear four worlds',
    (s) => clears(s) >= 4,
  ],
  forge: [
    'Carved bone',
    'Carve two of the six sides. The others stay 1, 2, 4, 6.',
    'Clear a world at Heat 1',
    (s) => heats(s) > 0,
  ],
  star: [
    'The Seventh Die',
    'A seventh face can appear. A 7 breaks any target, restores 2 FP and adds +0.77.',
    'Return from the lost island',
    (s) => s.tide?.veil > 0,
  ],
}
export const facesFor = (s) => [1, 2, ...(s.tide?.carve || [3, 5]), 4, 6]
export const dieOf = (s) => (s.voyage?.beyond ? 'star' : s.tide?.die || 'plain')
export function specialRoll(s, rand) {
  const d = dieOf(s),
    b = s.battle
  const sides =
    d === 'loaded'
      ? [1, 1, 1, 6, 6, 6]
      : d === 'tide'
        ? [2, 2, 3, 4, 4, 6]
        : d === 'cursed'
          ? [1, 3, 5, 5, 6, 6]
          : d === 'forge'
            ? facesFor(s)
            : d === 'star'
              ? [1, 2, 3, 4, 5, 6, 7]
              : [1, 2, 3, 4, 5, 6]
  if (d === 'star' && !b.awakened && ((!b.turn && s.voyage?.beyond && !s.voyage.stage) || b.turn === 3)) {
    b.awakened = true
    return 7
  }
  return sides[Math.floor(rand() * sides.length)]
}
export function tune(s, id) {
  if (s.battle || !diceTypes[id]?.[3](s)) return false
  settle(s).die = id
  return true
}
export const newPets = [
  { name: 'Nimbus', r: 2, rule: 'glide', hint: 'Rescue the castaway on the first fork.' },
  { name: 'Tuppence', r: 0, rule: 'chase', hint: 'Offer Mirror Maw mercy in its battle menu.' },
  { name: 'Sol', r: 4, rule: 'cinders', hint: 'Keep the golden egg warm through 100 wins.' },
]
export const matches = [
  ['Lantern relay', 'Pip smuggles snacks for Mochi. A pair restores 2 FP.', 0, 8],
  ['Dragon rider', 'Cinder rides Nimbus. Sixes call a diving strike.', 3, 12],
  ['Spite & malice', 'Kiko and Tuppence fight over coins. Rerolls add +0.16 each.', 9, 13],
  ['Bloom duet', 'Vela and Sprig heal 9% on even totals.', 4, 10],
  ['Wandering lights', 'Nim and Flick block 25% with any Run.', 2, 11],
  ['Glass sun', 'Echo and Sol add +0.65 for a 1 and 6 together.', 7, 14],
  ['Stolen time', 'Cog and Reef add an opening edit.', 1, 5],
]
export function friendship(s) {
  const [a, b] = s.party || []
  if (b == null) return null
  const key = [a, b].sort((a, b) => a - b).join('-')
  const wins = s.tide?.bond[key] || 0
  const duo = matches.findIndex(([, , x, y]) => [a, b].includes(x) && [a, b].includes(y))
  return { key, wins, duo, ready: wins >= 4 }
}
export const roadsFor = (v) => {
  const index = (v.r * 2 + (v.stage === 4 ? 1 : 0) + v.heat) % 6
  return roads.map(([name, hint, loot], i) => ({
    name,
    hint,
    loot: i === 1 ? legacyNames[(v.r + Number(v.stage === 4)) % 3] : loot,
    foe: (index + i) % 6,
  }))
}
export const epilogue = [
  [
    'The forgotten tide',
    'A drowned village hangs above you. An old woman is boiling tea. “Cold again,” she sighs. “You always take three hundred years.”',
  ],
  [
    'The bellmaker',
    'Seven bells. Six cast shadows. The seventh is tolling inside your pack. A voice below whispers your name.',
  ],
  [
    'The ferryman',
    '“I carried you here as a child,” says the ferryman. You remember his funeral. You were the one who sang.',
  ],
  [
    'Star nursery',
    'Tiny stars climb into the empty sockets of a die. One of them burns a hole straight through.',
  ],
  [
    'The last summer',
    'In a field of glass a child is waiting with a kite. She holds out the string. “One more turn?”',
  ],
  [
    'The Last Witness',
    'All this time the whale held a single summer in its mouth. To let the sea rise again, you must give that summer a future.',
  ],
]
export const fragments = [
  'Ida found a seventh notch cut into the wick. Every evening it points away from the sun.',
  'A pearl sings six notes. The seventh comes from a bell below the floor.',
  'Nim found a page sewn into the wing of a moth. It shows a sword beside a cup.',
  'The sword’s shadow points to a clock with no hands. Bring the three old treasures together.',
  '“You kept your promise,” Vela says. You have not made it yet.',
  'Cog remembers the missing summer. “Pack the three treasures together. Let the glass see the sea.”',
  'A star has appeared inside the hangar roof. The builders all insist they painted only six.',
  'Echo lays your palm against the map. “The place beneath your hand is still here.”',
]
export const canSail = (s) => clears(s) === 8 && s.tide?.charted
export function markChart(s) {
  if (!s.tide?.charted && legacyNames.every((id) => s.items.some((it) => it.id === id && it.x >= 0))) {
    settle(s).charted = true
    logNews(s, 'The treasures align. Check the lost pages at Home.')
    return true
  }
  return false
}
export const seals = [
  ['First light', (s) => clears(s) >= 1, 'Restore the first horizon'],
  ['Last call', (s) => s.tide.roads >= 3, 'Win three detours'],
  ['Six notes', (s) => s.tide.records['Perfect Straight'], 'Win with a Perfect Straight played'],
  ['Old friends', (s) => Object.values(s.tide.bond).some((n) => n >= 4), 'Four bond marks with a duo'],
  ['Heat wave', (s) => heats(s) >= 3, 'Clear Heat 1 on three islands'],
  ['Unbroken', (s) => s.tide.clean, 'Finish a voyage without a retry'],
  ['All hands', (s) => s.roster.length >= 15, 'Recruit everyone'],
  ['Summer keeper', (s) => s.tide.veil, 'Find the vanished year'],
]
export function claim(s, i) {
  const d = settle(s)
  if (s.battle || !seals[i] || !seals[i][1](s) || d.pages[i]) return false
  d.pages[i] = true
  s.gems += 2
  return true
}
export function trackWin(s, b) {
  const d = settle(s),
    v = s.voyage
  const id =
    b.monster != null
      ? 32 + b.monster
      : b.trick === 'pirate'
        ? 16
        : b.trick === 'mimic'
          ? 17
          : b.trick === 'vault'
            ? 20
            : b.sprite
  d.records['m' + id] = (d.records['m' + id] || 0) + 1
  for (const k of Object.keys(b.played || {})) d.records[k] = (d.records[k] || 0) + b.played[k]
  d.high = Math.max(d.high || 0, b.high || 0)
  if (s.wins === 1) logNews(s, 'New • Hold a die for next turn with Tricks.')
  const pair = friendship(s)
  if (pair) {
    d.bond[pair.key] = pair.wins + (built(s, 4) ? 2 : 1)
    if (!pair.ready && d.bond[pair.key] >= 4)
      logNews(s, 'Bond formed • ' + (matches[pair.duo]?.[0] || 'Shipmates'))
  }
  d.egg = Math.min(100, d.egg + (built(s, 4) ? 2 : 1))
  if (d.egg === 100 && !s.roster?.includes(14)) {
    ;(s.roster ??= []).push(14)
    logNews(s, 'The golden egg hatches! Sol joins your crew.')
  }
  for (const it of s.items)
    if (it.x >= 0 && legends[it.id]) {
      it.use = (it.use || 0) + 1
      if (it.use === 6 && it.id === 'argument')
        logNews(s, 'A smith waits in Gullhaven to discuss your sword.')
      if (it.use === 12) logNews(s, legends[it.id][0] + ' awakened after 12 wins.')
    }
  if (!v) return
  if (v.stop) {
    d.roads = (d.roads || 0) + 1
    if (d.roads === 1) logNews(s, 'New die • Red moon unlocked at port.')
  }
  if (b.kind === 'boss' && !v.retries) d.clean = true
}
export function remember(s, index) {
  if (s.battle || ![0, 1, 2].includes(index)) return false
  settle(s).layouts[index] = s.items.filter((i) => i.x >= 0).map(({ id, x, y, rot }) => ({ id, x, y, rot }))
  return true
}
export function applyLayout(s, index, valid) {
  const plan = s.tide?.layouts[index]
  if (!plan || s.battle) return false
  const next = s.items.map((it) => ({ ...it, x: -1 })),
    copy = { ...s, items: next }
  for (const pos of plan) {
    const it = next.find((i) => i.id === pos.id)
    if (!it || !valid(copy, it, pos.x, pos.y, pos.rot)) return false
    Object.assign(it, pos)
  }
  s.items = next
  markChart(s)
  return true
}

// Tricks spend a turn resource immediately. Only the held face crosses one deal.
// Banking copies the face for a future turn and never adds a seventh die.
export function trick(s, kind, n) {
  const b = s.battle,
    i = b?.selected
  if (!b?.hp || !s.hp || !b.dice[i]) return false
  if (kind === 'rewind') {
    if (!b.previous || b.rewound) return false
    const { battle, hp, pots } = b.previous
    s.battle = { ...battle, rewound: true, log: 'Time rewound • Last turn restored' }
    s.hp = hp
    s.pots = pots
    return true
  }
  if (kind === 'free') {
    if (i !== b.jammed || !b.rerolls) return false
    b.jammed = -1
    b.rerolls--
    b.spent = (b.spent || 0) + 1
  } else {
    if (i === b.jammed) return false
    if (kind === 'hold' || kind === 'bank') {
      if (!s.wins || !b.rerolls || b.dice[i] === 7) return false
      if (kind === 'bank') {
        if (!built(s, 1) || b.bank || b.banked) return false
        b.bank = b.dice[i]
        b.banked = true
      } else {
        if (b.hold) return false
        b.hold = b.dice[i]
      }
      b.rerolls--
      b.spent = (b.spent || 0) + 1
    } else if (kind === 'use') {
      if (!b.bank || b.banked || b.bank === b.dice[i]) return false
      b.dice[i] = b.bank
      b.bank = 0
    } else if (kind === 'wild') {
      if (
        b.special !== i ||
        dieOf(s) !== 'prism' ||
        b.wildUsed ||
        !Number.isInteger(n) ||
        n < 1 ||
        n > 6 ||
        b.dice[i] === n
      )
        return false
      b.dice[i] = n
      b.wildUsed = true
    } else if (kind === 'spare') {
      if (b.trick !== 'mimic' || s.roster.includes(13) || b.mercy || b.hp > b.max / 2) return false
      b.mercy = true
      b.hp = 0
      b.dealt = 0
    } else return false
  }
  b.undo = []
  return true
}
export function drawSpecial(s, b, rand) {
  b.spent = 0
  b.banked = false
  b.special = dieOf(s) === 'plain' ? -1 : 0
  if (b.special === 0) b.dice[0] = specialRoll(s, rand)
  if (b.hold) {
    b.dice[b.dice.length - 1] = b.hold
    b.hold = 0
  }
  b.jammed = b.monster === 1 ? (b.turn + 1) % b.dice.length : -1
  b.bagHit = 0
  b.siren = false
}
export function afterReroll(s, b, i, t, rand, ordinary) {
  const old = b.dice[i]
  let next = b.special === i ? specialRoll(s, rand) : ordinary
  if (b.monster === 0) b.bagHit = (b.bagHit || 0) + old
  if (b.monster === 2 && !b.siren) {
    next = 6
    s.hp = Math.max(1, s.hp - Math.ceil(t.hp * 0.08))
    b.siren = true
  }
  if (t.argument && next < 6) b.store = Math.min(5, (b.store || 0) + 1)
  return next
}
export function equipment(s, t, cells, adjacent) {
  const list = s.items.filter((i) => i.x >= 0 && i.id !== t.sealed)
  const placed = (id) => list.find((it) => it.id === id)
  const cup = placed('cup')
  if (cup) {
    const touching = (it) => cells(cup).some(([x, y]) => cells(it).some(([u, v]) => adjacent(x, y, u, v)))
    const near = (ids) => list.some((it) => ids.includes(it.id) && touching(it))
    t.thirst = near(['blade', 'rod', 'bow', 'bud', 'argument'])
    t.cupGuard = near(['shield', 'mail'])
  }
  for (const id of legacyNames) {
    const it = placed(id)
    if (!it) continue
    if (it.use >= 12) t[id + 'Awake'] = true
    if (id === 'cup') continue
    const axis = id === 'glass' ? 0 : 1
    const lines = cells(it).map((p) => p[axis])
    const total = list.filter((j) => j !== it && cells(j).some((p) => lines.includes(p[axis]))).length
    if (axis === 0) t.mag += total * (t.glassAwake ? 3 : 2)
    else t.atk += total * 2
    t[id + 'Count'] = total
  }
  t.tideSet = t.rod && t.wave && t.frost
  t.nightSet = t.crown && t.ring && t.fang
  if (t.tideSet) t.fp += 3
  if (t.nightSet) t.crit += 10
}
export function scoreTides(s, t, h, record) {
  const b = s.battle,
    c = h.counts
  const f = b.dice[b.special],
    die = dieOf(s)
  if (c[7]) {
    record('power', 'Seventh face', 77)
    record('focus', 'Seventh face', 2)
  }
  if (f && die === 'tide' && f % 2 === 0) record('heal', 'Sea glass', 4)
  if (f && die === 'cursed') record('power', 'Red moon', 65)
  if (t.argument && c[6]) record('power', 'Last Argument', (b.store || 0) * (t.argumentAwake ? 34 : 22))
  if (t.tideSet && h.run >= 3) record('power', 'Tidecaller', 55)
  if (t.nightSet && h.pairs) record('heal', 'Midnight', 6)
  const pair = friendship(s)
  if (pair?.ready) {
    const link = matches[pair.duo]?.[0] || 'Shipmates'
    record('power', 'Shipmates', 12)
    if (pair.duo === 0 && h.pairs) record('focus', link, 2)
    if (pair.duo === 2) record('power', link, (b.rolled || 0) * 16)
    if (pair.duo === 3 && h.sum % 2 === 0) record('heal', link, 9)
    if (pair.duo === 4 && h.run >= 3) record('block', link, 25)
    if (pair.duo === 5 && c[1] && c[6]) record('power', link, 65)
  }
  if (t.cupGuard) record('block', 'Chalice', t.cupAwake ? 23 : 15)
  if (s.voyage && s.c === 2 && h.pairs) record('power', 'Ranger • Crossfire', 40)
}
export function resist(b, h) {
  if (b.monster === 3 && !b.cracked && h.run < 3) return true
  if (b.monster !== 4) return false
  const odd = h.counts[1] + h.counts[3] + h.counts[5] + h.counts[7]
  return b.turn % 2 ? odd <= b.dice.length / 2 : odd >= b.dice.length / 2
}
export function history(s, b, t) {
  if (!t.glass || b.rewound) return null
  const { previous, ...battle } = b
  // Dice and edit arrays are never mutated by the resolver. They are replaced on deal.
  return { hp: s.hp, pots: s.pots, battle }
}
