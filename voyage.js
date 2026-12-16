import { resolveQuest } from './quests.js'
import { relics, onHunt, huntYield } from './relics.js'
import { boons, diceKit, recruit, techniques } from './dice.js'
import { migrate, encounter, stats, classes, give, gain, gear } from './engine.js'

export const drops = [
  ['blade', 'shield', 'ring'],
  ['rod', 'stone', 'frost'],
  ['bow', 'boots', 'fang'],
  ['bud', 'ring', 'lamp'],
  ['shield', 'lens', 'mail'],
  ['rod', 'lamp', 'wave'],
  ['bow', 'watch', 'wing'],
  ['blade', 'bud', 'crown'],
]
export const heatRules = [
  'Foes scale to your level and gain 22% life and 16% power per Heat.',
  'One fewer reroll each turn.',
  'Combat healing loses 30% effectiveness.',
  'Bosses can use fury at full life.',
  'Start each fight with half focus.',
]
export const unlocked = (s, r) =>
  Number.isInteger(r) && r >= 0 && r < 8 && (!r || s.records[r - 1].wins > 0 || !!s.zones[r].open)
export const limit = (s, r) => Math.min(heatRules.length, s.records[r].best + 1)
export const level = (s, r, h) => Math.max(1 + r * 5, h ? s.lv : 1)
export const haul = (h) => 2 + Math.floor(h / 2)
export const bonus = (h) => 1 + h * 0.35
export const petFor = (r) => (r % 2 === 0 ? 8 + r / 2 : null)
export function beginVoyage(s, r, h, target, rand = Math.random) {
  migrate(s)
  if (
    s.voyage ||
    s.battle ||
    !unlocked(s, r) ||
    !Number.isInteger(h) ||
    h < 0 ||
    h > limit(s, r) ||
    !drops[r].includes(target)
  )
    return false
  s.records[r].briefed = true
  s.world = r
  s.heat = h
  s.sailing = true
  s.voyage = {
    r,
    heat: h,
    level: level(s, r, h),
    stage: 0,
    target,
    boons: [],
    xp: 0,
    gold: 0,
    gems: 0,
    loot: [],
    recruits: [],
  }
  s.hp = stats(s).hp
  nextFight(s, rand)
  return true
}
function nextFight(s, rand) {
  const v = s.voyage
  encounter(s, ['wild', 'wild', 'elite', 'wild', 'elite', 'boss'][v.stage], v.r, rand)
}
export function draft(s, key, rand = Math.random) {
  const v = s.voyage
  if (s.battle || !v?.choices?.includes(key)) return false
  v.boons.push(key)
  delete v.choices
  if (v.stage === 2 || v.stage === 4) v.fork = true
  else nextFight(s, rand)
  return true
}
export function takeRoute(s, key, rand = Math.random) {
  const v = s.voyage
  if (!v?.fork || s.battle || !['port', 'hunt'].includes(key) || ![2, 4].includes(v.stage)) return false
  delete v.fork
  v.route = key
  if (key === 'port') s.hp = stats(s).hp
  nextFight(s, rand)
  return true
}
export function finishStage(s, rand = Math.random) {
  const v = s.voyage,
    b = s.battle
  if (!v || !b || b.hp || !s.hp) return false
  const { r, heat: h, target } = v,
    t = stats(s)
  const boss = v.stage === 5,
    elite = b.kind !== 'wild',
    first = !s.records[r].wins
  const xp = Math.round((130 + r * 98) * (first ? 1 : 0.46) * (boss ? 1.45 : 0.78) * bonus(h))
  const gold = Math.round((12 + r * 4) * (boss ? 3 : 1) * bonus(h) * (1 + (t.fortune || 0) / 100))
  const stolen = elite && !!t.steal
  const rest = v.route === 'port'
  const gift = resolveQuest(s)
  let gems =
    gift +
    (rest && v.stage === 2 ? 2 : 0) +
    (elite ? 1 : 0) +
    (boss ? 2 + h : 0) +
    (stolen ? 2 : 0) +
    Number(rand() < (t.finds || 0) / 100)
  const tonic = Number(elite) + Number(stolen)
  s.gold += gold
  v.gold += gold
  s.gems += gems
  s.pots += tonic
  v.xp += xp
  s.wins++
  const ding = gain(s, xp)
  const extra = []
  const drop = (id, count = 1) => {
    const before = s.gems
    let result
    for (let i = 0; i < count; i++) {
      result = give(s, id)
      v.loot.push(id)
    }
    const converted = s.gems - before
    gems += converted
    if (count === 1 && !converted) extra.push(result)
    else extra.push(gear[id][0] + ' ×' + count + (converted ? ' • ' + converted + ' to gems' : ''))
  }
  const join = (id) => {
    const msg = recruit(s, id)
    if (msg) {
      extra.push(msg)
      v.recruits.push(id)
    }
  }
  if (!v.stage && petFor(r) !== null) join(petFor(r))
  if (v.stage === 1 || v.stage === 3) drop(classes[s.c][4])
  if (v.stage === 2 || v.stage === 4) drop(drops[r][Math.floor(rand() * 3)])
  if (rest && v.stage === 4) drop(target)
  const relic = onHunt(v) && b.found ? relics[r].id : null
  if (onHunt(v)) {
    if (relic) drop(relic, huntYield(v))
    else
      extra.push('Relic missed • ' + (v.stage === 2 ? 'Try again at the next fork' : 'Try again next voyage'))
  }
  delete v.route
  if (boss) {
    join(r)
    drop(target, haul(h))
    const record = s.records[r]
    record.wins++
    record.best = Math.max(h, record.best)
  }
  v.gems += gems
  v.report = {
    relic,
    favor: !!b.favor,
    gift,
    xp,
    gold,
    gems,
    tonic,
    ding,
    extra,
    enemy: b.name,
    damage: b.dealt,
    first,
  }
  v.stage++
  const restoration = 0.16 + (t.after || 0) / 100 + (v.boons.includes('rescue') ? 0.12 : 0)
  s.hp = Math.min(t.hp, s.hp + Math.ceil(t.hp * restoration))
  // A level up may have increased max life.
  if (ding || boss) s.hp = stats(s).hp
  s.battle = null
  if (!boss) {
    const kit = diceKit(s, stats(s))
    let pool = boons.filter((key) => !v.boons.includes(key) && !(techniques[key] && kit.edits.includes(key)))
    v.choices = []
    for (let i = 0; i < 3; i++) v.choices.push(pool.splice(Math.floor(rand() * pool.length), 1)[0])
  }
  return true
}
export function returnToPort(s) {
  if (!s.voyage) return
  if (!s.hp && s.battle) s.pots = s.battle.startPots
  s.battle = null
  s.voyage = null
  s.hp = stats(s).hp
}
