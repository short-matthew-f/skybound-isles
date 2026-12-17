import { flag } from './world.js'
import { story } from './story.js'
import { chapters } from './quests.js'
import { callings } from './tempest.js'

// Keep the first trip focused on one objective. Play tips can be switched
// off at any time. Existing players never have to repeat the opening.
export const firstIsland = (s) => s.sailing && s.world === 0 && !s.records.some((x) => x.wins)
export const atVisitor = (v) => !!(v?.visit && (v.visit.open || v.visit.result))

// Derived entirely from the saved encounter. A refresh never chooses a power,
// rerolls dice or spends currency just to make a new summary.
export function checkpoint(s) {
  const v = s.voyage,
    b = s.battle
  const r = v?.r ?? (s.sailing ? s.world : s.r)
  const place = v?.beyond ? 'Everafter' : story[r].town
  const goal = v?.beyond
    ? 'Find the lost summer'
    : chapters[r].steps[Math.floor((v?.stage || 0) / 2)] || 'Defeat ' + story[r].boss
  if (!v) {
    const step = b
      ? b.name
      : s.sailing
        ? s.records[r].briefed || s.records[r].wins
          ? 'In port'
          : 'New chapter'
        : flag(s, 'board')
          ? 'Gate puzzle'
          : s.f
            ? story[r].areas[s.f - 1]
            : 'On foot'
    return { place, step, goal }
  }
  let step
  if (b) step = !s.hp ? 'Retry fight ' + (v.stage + 1) : 'Fight ' + (v.stage + 1) + '/6'
  else if (v.stage === 6) step = 'Victory'
  else if (atVisitor(v)) step = v.stage === 2 ? 'Market' : 'Reef'
  else if (v.fork) step = 'Pick a route'
  else step = callings[v.choices?.[0]] ? 'Pick a calling' : 'Pick a power'
  return { place, step, goal }
}

export function earlyAdvice(s, hand, danger, guard, canHeal) {
  const { battle: b, voyage: v } = s
  if ((b.lesson && !b.turn) || !s.hp) return ''
  if (danger && canHeal) return 'Low life • Use a tonic in Arts & tonics.'
  if (danger && guard) return 'Guard to survive and regain focus.'
  if (!v) return ''
  if (b.trick === 'pirate' && b.stolen && b.rerolls && !b.turn) return 'Tap Reclaim to recover your die.'
  if (b.trick === 'mimic' && b.hp <= b.max / 2 && !s.roster.includes(13))
    return 'Tap Spare to befriend the mimic.'
  if (!firstIsland(s) || !v.calling) return ''
  if (b.turn === 0 && b.trick === 'pirate' && !b.stolen) {
    return {
      summoner: hand.pairs ? 'Match ready! Attack to call your crew.' : 'Match two dice to call your crew.',
      frostMage: hand.run >= 3 ? 'Run ready! Act to freeze Vix.' : 'Try a Run like 2, 3, 4 to freeze Vix.',
      gambler: hand.chain?.risk ? 'Edit away 1s to protect your life.' : 'Reroll to bet. No bet, no risk.',
      bloodKnight: b.paid ? 'Blood sets a 6. Undo refunds your life.' : 'Blood costs life. Pairs heal you.',
    }[v.calling]
  }
  if (!b.turn && v.stage === 2 && !hand.hunt && !v.stop && !b.trick) return 'More dice! A Run is 3 in a row.'
  if (!b.turn && v.stage === 4 && !hand.hunt && !v.stop && !b.trick)
    return 'Tricks can hold a die for next turn.'
  return ''
}
