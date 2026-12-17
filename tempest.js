// Callings last one voyage. Each one has a distinct trigger and two powers
// that can appear in later drafts. Gear, paths and allies are read live.
export const callings = {
  gambler: {
    name: 'Gambler',
    art: 4,
    charm: 'coin',
    color: '#ffd164',
    tip: 'Reroll for power. Then each 1 costs life.',
    perks: ['jackpot', 'insurance'],
    gear: 'boots',
    path: 'Fortune',
    allies: [1, 9],
    combo: 'Each link adds +0.05 more per reroll.',
  },
  frostMage: {
    name: 'Frost Mage',
    art: 5,
    charm: 'rime',
    color: '#8decff',
    tip: 'Roll a Run to freeze. Attack again to shatter.',
    perks: ['blizzard', 'snowblind'],
    gear: 'stone',
    path: 'Storm',
    allies: [2, 4],
    combo: 'Each link adds another shard when you shatter.',
  },
  bloodKnight: {
    name: 'Blood Knight',
    art: 6,
    charm: 'garnet',
    color: '#ffadbd',
    tip: 'Pay life to set a 6. Matching dice heal you.',
    perks: ['crimson', 'feast'],
    gear: 'shield',
    path: 'Blood pact',
    allies: [3, 6],
    combo: 'Each link heals another 3% of life with matches.',
  },
  summoner: {
    name: 'Summoner',
    art: 7,
    charm: 'paw',
    color: '#c9adff',
    tip: 'Match dice to call a spirit and your crew.',
    perks: ['chorusCall', 'stampede'],
    gear: 'lamp',
    path: 'Kinship',
    allies: [0, 5, 7, 8, 10, 11, 12, 13, 14],
    combo: 'Each link boosts every spirit and ally hit by 20%.',
  },
}
export const callingPowers = {
  jackpot: ['Jackpot', 'Two 6s after a reroll add +1.20 damage.'],
  insurance: ['Insurance', 'Each reroll blocks 10% of the incoming hit.'],
  blizzard: ['Blizzard', 'Shatter launches 3 extra shards.'],
  snowblind: ['Snow veil', 'Shatter blocks 50% and restores 2 FP.'],
  crimson: ['Crimson tide', 'Paying life adds another +0.75 damage.'],
  feast: ['Feast', 'Triples heal 20% life and restore 2 FP.'],
  chorusCall: ['Spirit song', 'Matching dice heal 6% life and restore 2 FP.'],
  stampede: ['Stampede', 'Triples double the entire spirit attack.'],
  shadow: ['Black pearl', '+0.60 damage. Lose one reroll each turn.'],
  wildwind: ['Wild wind', 'An extra die every turn, up to six.'],
}
export function bondsFor(s, t) {
  const c = callings[s.voyage?.calling]
  if (!c) return []
  return [
    [c.gear, !!t[c.gear]],
    [c.path, t.paths.includes(c.path)],
    ['crew', c.allies.some((id) => s.party.includes(id))],
    [c.charm, !!t[c.charm]],
  ]
}
export const bloodPrice = (t) => Math.ceil(t.hp * 0.08)
export const canBleed = (s, t) =>
  s.voyage?.calling === 'bloodKnight' &&
  s.hp > bloodPrice(t) &&
  !s.battle.paid &&
  s.battle.selected !== s.battle.jammed &&
  s.battle.dice[s.battle.selected] < 6
export function reclaim(s) {
  const b = s.battle
  if (!b?.stolen || b.rerolls < 1 || !s.hp || !b.hp) return false
  b.rerolls--
  b.ransom = 1
  b.dice.push(b.stolen)
  b.selected = b.dice.length - 1
  if (b.stoleSpecial) b.special = b.selected
  b.stolen = 0
  b.undo = []
  return true
}
export function combo(s, t, kit, h, record) {
  const b = s.battle,
    v = s.voyage,
    c = callings[v?.calling]
  if (!c) return
  const link = bondsFor(s, t).filter((x) => x[1]).length
  const spent = b.rolled ?? kit.rolls - b.rerolls - (b.ransom || 0) - (b.spent || 0)
  const has = (key) => v.boons.includes(key)
  const out = { hits: [], risk: 0, freeze: false, shatter: false, tip: '' }
  switch (v.calling) {
    case 'gambler': {
      const bonus = spent * (20 + 5 * link)
      record('power', 'Gambler', bonus)
      if (has('insurance')) record('block', 'Insurance', spent * 10)
      if (has('jackpot') && spent && h.counts[6] >= 2) record('power', 'Jackpot', 120)
      // A wager starts only when the player chooses to reroll. Reclaiming,
      // holding, banking and edits never count as bets.
      out.risk = spent > 0 ? Math.min(Math.max(0, s.hp - 1), Math.ceil(t.hp * 0.06) * h.counts[1]) : 0
      out.tip = !spent
        ? 'Reroll to bet • 1s cost HP'
        : 'Rolls +' + (bonus / 100).toFixed(2) + (out.risk ? ' • Risk −' + out.risk + ' HP' : ' • Safe')
      break
    }
    case 'frostMage':
      if (b.frozen) {
        out.shatter = true
        out.hits = Array(2 + link + (has('blizzard') ? 3 : 0)).fill(Math.ceil(t.mag * 0.44))
        if (has('snowblind')) {
          record('block', 'Snow veil', 50)
          record('focus', 'Snow veil', 2)
        }
        out.tip = 'Strike • ' + out.hits.length + ' shards'
      } else {
        out.freeze = h.run >= 3
        out.tip = out.freeze ? 'Freeze ready!' : '3 in a row to freeze'
      }
      break
    case 'bloodKnight':
      if (b.paid) record('power', 'Blood rite', has('crimson') ? 120 : 45)
      if (h.pairs) record('heal', 'Blood pact', 9 + 3 * link)
      if (has('feast') && h.top >= 3) {
        record('heal', 'Feast', 20)
        record('focus', 'Feast', 2)
      }
      out.tip = b.paid ? 'Blood rite active' : h.pairs ? 'Drain ready' : 'Match dice to drain'
      break
    case 'summoner': {
      if (h.pairs) {
        const size = 1 + link * 0.2
        const strength = Math.max(t.atk, t.mag) * size * (h.top >= 3 && has('stampede') ? 2 : 1)
        out.hits.push(Math.ceil(strength * 0.48))
        for (const id of s.party) {
          out.hits.push(Math.ceil(strength * (id >= 8 ? 0.28 : 0.38)))
          if ([0, 4, 8, 10].includes(id)) record('heal', 'Ally spirit', 3)
          else if ([1, 5, 7, 9].includes(id)) record('focus', 'Ally spirit', 1)
          else record('block', 'Ally spirit', 12)
        }
        if (has('chorusCall')) {
          record('heal', 'Spirit song', 6)
          record('focus', 'Spirit song', 2)
        }
      }
      if (h.top >= 3 && !b.cd) out.hero = s.party.find((id) => id < 8)
      out.tip =
        out.hero != null
          ? 'Triple • Hero ready!'
          : h.pairs
            ? 'Spirits ×' + out.hits.length + ' ready'
            : 'Match dice to summon'
      break
    }
  }
  return out
}

// 0 is the core. Each other target can be broken once in a battle.
const parts = [
  ['Pincer', 'Lantern'],
  ['Fangs', 'Scales'],
  ['Mandibles', 'Web'],
  ['Talons', 'Plumes'],
  ['Tentacles', 'Mantle'],
  ['Horns', 'Furnace'],
  ['Claws', 'Halo'],
  ['Horns', 'Wings'],
]
export const targets = (r, beyond = false) => (beyond ? ['Core', 'Antlers', 'Halo'] : ['Core', ...parts[r]])
export const targetEffects = [
  'Repeatable • Heavy damage and +50 block. The goal changes at half life.',
  'Break once • Cut enemy power by 25% for this battle.',
  'Break once • Remove Shell and add +0.40 damage for this battle.',
]
export function aim(s, index) {
  const b = s.battle
  if (
    !s.voyage ||
    b?.kind !== 'boss' ||
    !s.hp ||
    !b.hp ||
    ![0, 1, 2].includes(index) ||
    b.broken & (1 << index)
  )
    return false
  b.aim = index
  return true
}
export const travelFoes = {
  pirate: {
    name: 'Captain Vix',
    art: 0,
    clue: 'She steals your highest die each turn. Spend one reroll to reclaim it. Win after a reclaim to reveal a secret passage.',
  },
  mimic: {
    name: 'Mirror Maw',
    art: 1,
    clue: 'It copies your previous dice. Higher totals make its bite stronger. Repeat the same hand type and it halves your damage. Change the pattern and win to reveal a secret passage.',
  },
  vault: {
    name: 'Queen of Odds',
    art: 4,
    clue: 'Her coin flips each turn. Match the requested total, odd or even, to double your block and boost damage. Miss and she hits harder.',
  },
}
export function foeDisplay(b) {
  if (b.monster != null) return 32 + b.monster + Number(b.monster === 6 && b.hp <= b.max / 2)
  if (b.trick) return 16 + travelFoes[b.trick].art
  return b.kind === 'boss' && b.hp <= b.max / 2 ? b.sprite + 16 : b.sprite
}
