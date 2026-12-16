import { callings } from './tempest.js'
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
    firstFoe: r === 0 && !s.records[r].wins ? 'pirate' : rand() < 0.5 ? 'pirate' : 'mimic',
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
  if (callings[key]) v.calling = key
  else v.boons.push(key)
  delete v.choices
  if (v.stage === 2 || v.stage === 4) {
    v.fork = true
    if (v.calling) {
      v.visit = {}
      if (v.stage === 2) {
        const pool = [...new Set([...drops[v.r], ...drops[(v.r + 1) % 8]])].filter(
          (id) => id !== callings[v.calling].gear,
        )
        const newItems = pool.filter((id) => !s.items.some((it) => it.id === id))
        const stock = newItems.length ? newItems : pool
        v.visit = {
          roll: 1 + Math.floor(rand() * 6),
          cost: 22 + v.r * 5,
          special: stock[Math.floor(rand() * stock.length)],
        }
      }
    }
  } else nextFight(s, rand)
  return true
}
// The die is rolled once when the crossroads appear. Closing a panel or
// reloading cannot reroll the wager or apply a transaction a second time.
export function bargain(s, key, offering) {
  const v = s.voyage,
    visit = v?.visit
  if (!visit || !v.fork || s.battle) return false
  if (key === 'leave') {
    delete v.visit
    return true
  }
  if (visit.result) return false
  if (v.stage === 2) {
    if (key === 'buy') {
      const regular = callings[v.calling].gear
      const id = offering ?? regular
      const price = visit.cost + (id === regular ? 0 : 12)
      if ((id !== regular && id !== visit.special) || s.gold < price) return false
      s.gold -= price
      v.loot.push(id)
      const gems = s.gems
      visit.result = give(s, id)
      v.gems += s.gems - gems
    } else if (key === 'odd' || key === 'even') {
      if (!s.gems) return false
      s.gems--
      const won = visit.roll % 2 === (key === 'odd' ? 1 : 0)
      if (won) {
        s.gems += 3
        v.gems += 3
      }
      visit.result = 'Rolled ' + visit.roll + ' • ' + (won ? 'You won 3 gems!' : 'Lost the stake.')
    } else return false
  } else if (v.stage === 4) {
    if (key === 'curse') {
      v.boons.push('shadow')
      visit.result = 'Black pearl • Boss loot doubled'
    } else if (key === 'offer') {
      const i = v.boons.indexOf(offering)
      if (i < 0) return false
      v.boons.splice(i, 1, 'wildwind')
      visit.result = 'Wild wind • +1 die each turn'
    } else return false
  } else return false
  return true
}
export function takeRoute(s, key, rand = Math.random) {
  const v = s.voyage
  if (!v?.fork || v.visit || s.battle || ![2, 4].includes(v.stage)) return false
  if (key === 'secret') {
    if (!v.passage || !v.calling) return false
  } else if (!['port', 'hunt'].includes(key)) return false
  delete v.passage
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
  v.lastHand = [...b.dice]
  if (b.passage) v.passage = true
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
  const secret = v.route === 'secret'
  const relic = secret ? callings[v.calling].charm : onHunt(v) && b.found ? relics[r].id : null
  if (secret) drop(relic, 1 + Math.floor(h / 2))
  if (onHunt(v)) {
    if (relic) drop(relic, huntYield(v))
    else
      extra.push('Relic missed • ' + (v.stage === 2 ? 'Try again at the next fork' : 'Try again next voyage'))
  }
  delete v.route
  if (boss) {
    join(r)
    drop(target, haul(h) * (v.boons.includes('shadow') ? 2 : 1))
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
    if (v.stage === 1) {
      v.firstFoe ??= 'pirate'
      v.choices = Object.keys(callings)
      return true
    }
    const kit = diceKit(s, stats(s))
    let pool = boons.filter((key) => !v.boons.includes(key) && !(techniques[key] && kit.edits.includes(key)))
    v.choices = []
    // Each calling has two guaranteed signature offers. An old save already
    // past the opening draft simply completes its voyage with ordinary powers.
    if (v.calling && (v.stage === 2 || v.stage === 4))
      v.choices.push(callings[v.calling].perks[v.stage / 2 - 1])
    while (v.choices.length < 3) v.choices.push(pool.splice(Math.floor(rand() * pool.length), 1)[0])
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
