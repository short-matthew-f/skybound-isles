import { firstIsland } from './pacing.js'
import { trick } from './tides.js'
import { finishStage } from './voyage.js'
import { callings, bondsFor, targets, targetEffects, travelFoes, aim, reclaim } from './tempest.js'
import { gear, stats, fusionCost } from './engine.js'
import { describe, gearRules, crew, pattern, weakness, rules } from './dice.js'
import { actor, paintActors, icon, landscape } from './art.js'
import { bargain, draft, haul } from './voyage.js'
import { story } from './story.js'

const small = (txt) => '<small>' + txt + '</small>'
const text = (txt) => '<span>' + txt + '</span>'
const item = (id) => gear[id][0]
const tint = (c) => 'style="--accent:' + c.color + '"'
const details = {
  gambler:
    'No reroll, no risk. Each reroll adds damage. After a reroll, each 1 left when you act costs 6% of max life, down to 1 HP. Edit away any 1s to stay safe.',
  frostMage:
    'Play 3 consecutive faces in any order to stop the incoming hit. Your next damaging move shatters the ice for 2 magic shards. Shattering and freezing alternate.',
  bloodKnight:
    'Tap Blood once per hand. Pay 8% of max life to set a die to 6 and add +0.45 damage. No edit needed. Undo refunds the cost. Matches heal 9% of max life.',
  summoner:
    'Use a damaging move with matching dice. A spirit strikes, then each ally attacks. Triples also trigger the first equipped hero’s art if the shared cooldown is ready.',
}
export function tempestView(ui, die) {
  const { btn, panel, primary, game, close, tag, line, state, ding, tone } = ui
  function links(c) {
    return [item(c.gear), c.path + ' path', c.allies.map((id) => crew[id].name).join(' or '), item(c.charm)]
  }
  function info(key, selecting = false, back = close) {
    const s = state(),
      v = s.voyage,
      c = callings[key]
    const active = bondsFor({ ...s, voyage: { ...v, calling: key } }, stats(s))
    const labels = links(c)
    const first = selecting && ui.tips() && firstIsland(s)
    const combo =
      tag('Build • ' + active.filter((x) => x[1]).length + '/4') +
      small(c.combo) +
      '<div class="deck">' +
      active
        .map(([, on], i) =>
          line(labels[i], on ? '✓ Active' : first ? 'Optional' : ['Pack', 'Learn', 'Equip', 'Pack'][i]),
        )
        .join('') +
      '</div>'
    panel(
      c.name,
      '<div class="call-detail" ' +
        tint(c) +
        '>' +
        actor(c.art) +
        text(
          first && key === 'summoner'
            ? 'Play a pair and attack. A spirit and your crew strike with you. Their damage is already in the preview.'
            : details[key],
        ) +
        '</div>' +
        (first
          ? '<details class="optional"><summary>Extra bonuses</summary>' +
            (key === 'summoner' ? small(details[key]) : '') +
            combo +
            '</details>'
          : combo) +
        (selecting
          ? small('Lasts until you leave this voyage. Choose any calling again next time.') +
            primary('Choose ' + c.name, () => {
              if (draft(s, key)) {
                ding()
                close()
              }
            })
          : tag('Voyage powers') +
            (v.boons.length
              ? v.boons.map((k) => small(describe(k))).join('')
              : small('Pick your first upgrade after fight 2.')) +
            primary('Back', back)),
      back,
      'calling-sheet',
    )
  }
  function pick(key, spotlight = false) {
    const c = callings[key]
    return btn(
      actor(c.art) +
        text(
          (spotlight && key === 'summoner' ? '<em>Try first</em>' : '') +
            '<b>' +
            c.name +
            '</b>' +
            (spotlight && key !== 'summoner'
              ? ''
              : small(
                  spotlight && state().party.includes(8)
                    ? 'Match two dice and attack. Mochi joins in!'
                    : c.tip,
                )),
        ) +
        '<b>›</b>',
      () => info(key, true),
      'calling blessing' + (spotlight && key === 'summoner' ? ' suggested' : ''),
      tint(c) + ' aria-label="' + c.name + '"',
    )
  }
  function visitor(s, v, pause) {
    const { visit, stage, calling, r } = v,
      c = callings[calling],
      early = stage === 2
    const deal = (k, offering) => () => {
      if (bargain(s, k, offering)) {
        if (k !== 'leave') ding()
        close()
      }
    }
    const sign = (title, words, action, confirm) => () =>
      panel(title, '<p>' + words + '</p>' + primary(confirm, action) + btn('Go back', close))
    const cost = visit.cost
    const shop = () =>
      panel(
        'The travelling shop',
        tag(s.gold + ' gold • Choose one') +
          [c.gear, visit.special]
            .map((id, i) => {
              const price = cost + i * 12,
                owned = s.items.find((it) => it.id === id),
                mythic = owned && !fusionCost(owned)
              const offer = sign(
                item(id),
                describeItem(id) +
                  ' ' +
                  (mythic
                    ? 'Already Mythic. This copy turns into 1 gem.'
                    : owned
                      ? 'This buys a spare for fusion.'
                      : 'New gear starts in reserve. Pack it to use its power.'),
                deal('buy', id),
                'Pay ' + price + ' gold',
              )
              return btn(
                icon(gear[id][5]) +
                  text(
                    item(id) +
                      ' • ' +
                      price +
                      ' gold' +
                      small(
                        (mythic ? '1 gem' : owned ? 'Copy' : 'New') +
                          ' • ' +
                          (i ? 'Island special' : c.name + ' gear'),
                      ) +
                      small(describe(gearRules[id])),
                  ),
                s.gold >= price ? offer : null,
                'product',
              )
            })
            .join('') +
          btn('Go back', close),
      )
    const bet = () =>
      panel(
        'Odd or even?',
        actor(3) +
          '<p>“One die, one guess. Even the captain plays fair at my table.”</p>' +
          small(
            'Stake 1 gem. Each guess has a 50% chance. Win 3 gems on a match. Otherwise you lose the stake.',
          ) +
          '<div class="row">' +
          btn('Odd • 1 3 5', deal('odd')) +
          btn('Even • 2 4 6', deal('even')) +
          '</div>' +
          btn('Go back', close),
        close,
        'coin-toss',
      )
    const curse = sign(
      'The black pearl',
      'Add +0.60 to your damage multiplier. Lose one reroll per turn (minimum one left). Defeat the guardian for ' +
        (haul(v.heat) * 2 + Number(!!s.tide.town.includes(3))) +
        ' copies of ' +
        item(v.target) +
        '. The curse ends with this voyage.',
      deal('curse'),
      'Take the curse',
    )
    const sacrifice = () =>
      panel(
        'Wind shrine',
        '<p>Give up one of these powers. Gain an extra die every turn for this voyage, up to six dice.</p>' +
          v.boons
            .map((k) =>
              btn(
                text('Offer ' + rules[k][0] + small(rules[k][1])),
                sign(
                  'Offer ' + rules[k][0] + '?',
                  'This power will be gone for the rest of the voyage. Your gear, skills and calling stay.',
                  deal('offer', k),
                  'Trade for +1 die',
                ),
                'product',
              ),
            )
            .join('') +
          btn('Go back', close),
      )
    const option = (symbol, name, desc, fn) =>
      btn(symbol + text('<b>' + name + '</b>' + small(desc)) + '<b>›</b>', fn, 'product market-option')
    const quotes = [
      [
        'I take gold. My sweet little business partner prefers a wager.',
        'Two voices speak from inside a shell. Each wants a price.',
      ],
      [
        'Reef paid for his first boat with a single throw. Lost it on the second.',
        'The pearl hums with the voices of sailors who won too much.',
      ],
      [
        'I traded away my name down here. My partner keeps it in his hat.',
        'A moth folds its wings. In the dark you can hear the wind thinking.',
      ],
      [
        'Everything’s fireproof. Well, everything except the rabbit.',
        'The forge is cold. It wants a memory hot enough to melt glass.',
      ],
      [
        'Rain money spends just as well upside down.',
        'A chest floats past in the sky. A voice asks which way you want to fall.',
      ],
      [
        'Yesterday’s prices. Tomorrow’s goods. No returns.',
        'The shrine ticks twice for every beat of your heart.',
      ],
      [
        'Don’t let him roll near the edge. We’re down to our last die.',
        'A feather hangs in the air, perfectly still. It weighs as much as a storm.',
      ],
      [
        'One last trade before we wake. Will you remember us?',
        'The pearl reflects an island you have yet to visit.',
      ],
    ][r]
    const intro = early ? '“' + quotes[0] + '”' : quotes[1]
    const actions = early
      ? option(
          icon(gear[c.gear][5]),
          'Browse gear',
          item(c.gear) + ' or ' + item(visit.special) + ' • From ' + cost + ' gold',
          shop,
        ) + option(icon('die'), 'Play odd or even', 'Risk 1 gem • Win 3 on a match', s.gems ? bet : null)
      : option(icon('chest'), 'Cursed treasure', 'Double boss loot • Lose a reroll', curse) +
        option(
          icon('wing'),
          'Make an offering',
          'Give a power • Gain a die each turn',
          v.boons.length ? sacrifice : null,
        )
    game.innerHTML =
      '<section class="console chapter visitor"><div class="chapter-title"><b>' +
      (v.beyond ? 'Everafter' : story[r].town) +
      ' • ' +
      stage +
      '/6</b><strong>' +
      (early ? 'The floating market' : 'The whispering reef') +
      '</strong></div>' +
      '<div class="story-scene" style="background-image:url(' +
      landscape(r) +
      ')">' +
      (early ? actor(2) + actor(3) : icon(s.c) + actor(1)) +
      '</div>' +
      '<div class="dispatch"><p>' +
      (visit.result || intro) +
      '</p></div>' +
      '<div class="market-funds">' +
      icon('crown') +
      s.gold +
      ' gold ' +
      icon('gem') +
      s.gems +
      ' gems</div>' +
      (visit.result
        ? primary('Open chart', deal('leave'))
        : small('Optional • Choose one deal or keep your supplies.') +
          actions +
          '<div class="row">' +
          btn('Back to chart', () => {
            delete visit.open
            close()
          }) +
          btn('Pause', pause) +
          '</div>') +
      '</section>'
    paintActors(game)
  }
  function describeItem(id) {
    return item(id) + ' • ' + describe(gearRules[id])
  }
  function passage(s, v, go) {
    const c = callings[v.calling],
      id = c.charm
    panel(
      'Secret • The sunken court',
      actor(4) +
        '<p>“You saw through my little trick. Ready to play by my rules?”</p>' +
        tag('Queen of Odds • Elite +50% life') +
        small(travelFoes.vault.clue) +
        '<div class="deck">' +
        line(icon(id) + ' ' + item(id), '×' + (1 + Math.floor(v.heat / 2))) +
        small(describe(gearRules[id])) +
        small(gear[id][4]) +
        small('Win to keep this gear. Pack it for an extra ' + c.name + ' bonus.') +
        '</div>' +
        primary('Enter the secret passage', go) +
        btn('Back to the chart', close),
      close,
      'coin-toss',
    )
  }
  function tactics(s, hand) {
    const b = s.battle,
      v = s.voyage
    if (!v) return ''
    const button = (label, fn, aria, style = '') =>
      btn(label + ' ›', fn, 'tactic ' + style, 'aria-label="' + aria + '"')
    if (b.kind === 'boss') {
      const parts = targets(v.r, v.beyond)
      const pick = () =>
        panel(
          'Choose a target',
          small(
            'Aim before acting. Match the goal and deal damage to break a part. The core stays available.',
          ) +
            parts
              .map((name, i) => {
                const broken = b.broken & (1 << i)
                return btn(
                  text(
                    name + ' • ' + (broken ? 'Broken' : weakness(s, hand, i).label) + small(targetEffects[i]),
                  ),
                  broken
                    ? null
                    : () => {
                        if (aim(s, i)) close()
                      },
                  'product ' + ((b.aim || 0) === i ? 'selected' : ''),
                )
              })
              .join('') +
            btn('Back to battle', close),
        )
      return button('Aim • ' + parts[b.aim || 0], pick, 'Choose target')
    }
    if (!b.trick) return ''
    const foe = travelFoes[b.trick]
    const copied = b.copy ? pattern(b.copy) : null
    const rescue = () => {
      if (reclaim(s)) {
        tone(84)
        close()
        if (s.party.includes(8)) {
          if (!b.fx?.fast)
            ui.game.querySelector('.arena')?.classList.add(s.party[0] === 8 ? 'fetch' : 'fetch-second')
          ui.toast('Mochi retrieved your die!')
        }
      }
    }
    const rulesPanel = () =>
      panel(
        foe.name,
        '<p>' +
          foe.clue +
          '</p>' +
          (copied
            ? tag('Copied • ' + copied.name) + '<div class="mini-hand">' + b.copy.map(die).join('') + '</div>'
            : '') +
          (b.passage ? tag('✓ Passage opens on victory') : '') +
          (copied && !s.roster.includes(13)
            ? small('The chest is shivering. Lower it to half life, then offer mercy to recruit Tuppence.') +
              primary(
                'Spare Mirror Maw',
                b.hp <= b.max / 2
                  ? () => {
                      if (trick(s, 'spare') && finishStage(s)) close()
                    }
                  : null,
              )
            : '') +
          (b.stolen ? primary('Reclaim ' + b.stolen + ' • 1 reroll', b.rerolls ? rescue : null) : '') +
          btn('Back to battle', close),
      )
    if (b.trick === 'pirate')
      return button(
        b.stolen ? 'Stolen ' + b.stolen + ' • Reclaim' : 'Die recovered ✓',
        rulesPanel,
        'Stolen die',
        b.stolen ? '' : 'good',
      )
    if (copied)
      return button(
        (b.hp <= b.max / 2 && !s.roster.includes(13) ? 'Spare? • ' : 'Copy • ') +
          copied.name +
          (hand.name === copied.name ? ' −50%' : ' ✓'),
        rulesPanel,
        'Mimic hand',
        hand.name === copied.name ? '' : 'good',
      )
    return button(
      (b.turn % 2 ? 'Odd' : 'Even') + ' total • ' + (hand.matched ? 'Win ✓' : 'Miss'),
      rulesPanel,
      'Queen’s wager',
      hand.matched ? 'good' : '',
    )
  }
  return { info, pick, visitor, passage, tactics }
}
