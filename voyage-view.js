import { celebrateHand } from './impact.js'
import { checkpoint, firstIsland, atVisitor, earlyAdvice } from './pacing.js'
import { harborView } from './harbor-view.js'
import { clears, timber, dieOf, legends, friendship, matches, epilogue, canSail, built } from './tides.js'
import { lostSky } from './art.js'
import { tempestView } from './tempest-view.js'
import { callings, canBleed, bloodPrice, foeDisplay, travelFoes } from './tempest.js'
import { questView, rewardText, requestCount } from './quest-view.js'
import { chapters, fulfilled } from './quests.js'
import { relics, relicById, huntGoal, huntYield } from './relics.js'
import { icon, portrait, landscape, paintSprite, paintActors, actor, chart } from './art.js'
import { story } from './story.js'
import {
  crew,
  activeCrew,
  diceKit,
  changeDie,
  undoEdit,
  resultFace,
  describe,
  equip,
  skies,
  rules,
  sequences,
  pattern,
  score,
  gearRules,
} from './dice.js'
import {
  stats,
  preview,
  intent,
  actions,
  gear,
  goods,
  labels,
  upgradeCost,
  gearPower,
  fusionCost,
  fuse,
  tiers,
  upgrade,
  classes,
  need,
} from './engine.js'
import {
  drops,
  unlocked,
  level,
  limit,
  haul,
  bonus,
  heatRules,
  draft,
  bargain,
  takeRoute,
  returnToPort,
} from './voyage.js'

const lootIcon = (id) => icon(gear[id][5])
const name = (id) => gear[id][0]
const pips = ['', '5', '19', '159', '1379', '13579', '134679', '1345679']
const die = (n) =>
  '<span class="face">' +
  Array.from(
    pips[n],
    (p) => '<i style="grid-area:' + (1 + Math.floor((p - 1) / 3)) + ' / ' + (1 + ((p - 1) % 3)) + '"></i>',
  ).join('') +
  '</span>'
const battleArt = (s, r, extra = '') =>
  '<div class="arena vista" style="background-image:url(' +
  (s.voyage?.beyond ? lostSky() : landscape(r)) +
  ')"><canvas id="monster" width="160" height="160"></canvas>' +
  icon(s.c) +
  activeCrew(s).map(portrait).join('') +
  extra +
  '</div>'
function drawMonster(index) {
  paintSprite(document.querySelector('#monster'), index)
}
const list = (xs) => xs.join('')
const note = (text) => '<small>' + text + '</small>'
const text = (label) => '<span>' + label + '</span>'
const ready = (it) => it.copies >= fusionCost(it)
const pipTrack = (step, n = 6) =>
  '<div class="pip-track">' +
  Array.from(
    { length: n },
    (_, i) => '<i class="' + (step > i ? 'past' : step === i ? 'now' : '') + '"></i>',
  ).join('') +
  '</div>'

export function voyageView(ui) {
  const {
    state,
    btn,
    primary,
    mini,
    panel,
    close,
    ding,
    tone,
    save,
    game,
    pack,
    tree,
    settings,
    shop,
    tag,
    bar,
    line,
    fight,
    retreat,
  } = ui
  // The shop stays on the chart until the player takes a path. All route
  // buttons, including the four detours, leave the same saved offer.
  function setSail(s, key) {
    if (s.voyage.visit && !bargain(s, 'leave')) return false
    return takeRoute(s, key)
  }
  const harbor = harborView({ ...ui, sail: setSail })
  const storm = tempestView(ui, die)
  const { book: oldBook, arrive, launch, resolution } = questView(ui)
  const book = (back = close) =>
    state().voyage?.beyond
      ? panel(
          'Everafter',
          epilogue
            .slice(0, state().voyage.stage + 1)
            .map(([a, b]) => tag(a) + note(b))
            .join('') + btn('Back', back),
          back,
        )
      : oldBook(back)
  const label = (str, fn, css = '', aria = '') => btn(str, fn, css, aria ? 'aria-label="' + aria + '"' : '')
  const nav = () => {
    const s = state()
    return (
      '<nav>' +
      list(
        [
          ['bag', 'Pack', pack],
          ['star', s.points ? 'Skills +' : 'Skills', tree],
          ['chest', s.items.some(ready) ? 'Forge +' : 'Forge', () => forge()],
          ['wing', 'Crew', () => party()],
          ['map', 'Story', ui.explore],
        ].map(([i, l, f]) => btn(icon(i) + l, f)),
      ) +
      '</nav>'
    )
  }
  function go(r, h = 0) {
    const s = state()
    s.sailing = true
    s.world = r
    s.heat = h
    close()
  }
  function selectWorld() {
    const s = state()
    panel(
      'Worlds',
      (canSail(s) ? btn('9 • Everafter', () => harbor.mystery(selectWorld)) : '') +
        list(
          story.map((a, r) => {
            const here = unlocked(s, r),
              rec = s.records[r]
            return btn(
              '<span>' +
                (r + 1) +
                ' • ' +
                a.town +
                note(
                  here
                    ? a.boss +
                        ' • ' +
                        (rec.wins
                          ? 'Best Heat ' + rec.best + ' • ' + rec.wins + ' clears'
                          : 'Lv ' + level(s, r, 0))
                    : 'Clear ' + story[r - 1]?.town,
                ) +
                '</span>' +
                (r === s.world ? '◆' : here ? '▸' : '—'),
              here ? () => go(r) : null,
              'option',
            )
          }),
        ),
    )
  }
  function heatInfo() {
    const s = state(),
      r = s.world,
      h = s.heat
    panel(
      'Heat ' + h,
      tag(story[r].town + ' • Best ' + (s.records[r].best < 0 ? '—' : s.records[r].best)) +
        '<p>Beat your record to unlock the next Heat here. Every step adds 35% XP and gold. Effects stack.</p>' +
        list(
          heatRules.map(
            (rule, i) =>
              '<div class="entry">' +
              line('Heat ' + (i + 1), i < h ? 'Active' : limit(s, r) > i ? 'Available' : 'Locked') +
              note(rule) +
              '</div>',
          ),
        ) +
        primary('Got it', close),
    )
  }
  function lootChoice() {
    const s = state(),
      r = s.world
    panel(
      'Choose your loot',
      note(
        'The boss drops ' +
          (haul(s.heat) + Number(!!built(s, 3))) +
          ' of your choice. New items go to reserve. Copies fuel fusion.',
      ) +
        list(
          drops[r].map((id) => {
            let it = s.items.find((j) => j.id === id)
            return btn(
              lootIcon(id) +
                text(
                  name(id) +
                    note(describe(gearRules[id])) +
                    note(it ? tiers[it.tier] + ' • ' + it.copies + ' spare' : 'Uncollected'),
                ),
              () => {
                s.hunt = id
                close()
              },
              'product' + (s.hunt === id ? ' selected' : ''),
            )
          }),
        ),
    )
  }
  function voyageHelp() {
    panel(
      'Dice Voyages',
      tag('Win six battles') +
        note(
          'Pause after any turn to save. Continue returns to the same roll. Visit Home in port to build, equip a die or read the journal.',
        ) +
        '<p>Open Quests to track your chapter and your companion’s request. Play the requested dice pattern and win two separate fights to give that hero a new dice power.</p>' +
        '<p>Take down the guardian to reach the next world. Win fights to gain dice, pick temporary powers and meet companions. Your life carries over between fights.</p>' +
        tag('Choose a calling') +
        '<p>After your first win, pick a calling for this voyage. Tap its name below the dice to see which gear, skill path and companions strengthen it.</p>' +
        tag('At the crossroads') +
        '<p>After fights two and four, take Port to heal or Hunt for a relic. To win a relic, play the displayed hand once and win the fight. Tap the chart for optional stops before you sail.</p>' +
        '<p>Tap the pirate’s stolen die or the mimic’s copied hand for a clue to a secret route. Beat the Queen of Odds there for a permanent charm.</p>' +
        tag('Target the guardian') +
        '<p>Tap Aim to choose a part. Match its goal and attack to weaken the guardian for the rest of the fight. The core can be broken repeatedly.</p>' +
        tag('Keep the haul') +
        '<p>Keep your skills, crew, loot and levels in both modes. End voyage returns you to port and clears the current run. To keep the run, use Save &amp; return to title.</p>' +
        tag('Hunt gear') +
        '<p>Pick your boss loot. Use copies in the Forge to fuse stronger gear. Pack it to change your dice. Two gear links grant another edit.</p>' +
        primary('How dice work', () => guide(voyageHelp)),
    )
  }
  function port() {
    const s = state(),
      r = s.world,
      a = story[r],
      h = s.heat,
      record = s.records[r],
      allowed = unlocked(s, r)
    if (!drops[r].includes(s.hunt)) s.hunt = drops[r][0]
    if (allowed && !record.briefed && !record.wins) return arrive()
    const slot = (i) => {
      const id = s.party[i]
      return label(
        id == null ? '+ ' + text('Crew ' + (i + 1)) : portrait(id) + crew[id].name,
        () => party(Math.min(s.party.length, i)),
        'slot',
        'Crew slot ' + (i + 1),
      )
    }
    const can = limit(s, r)
    const learning = ui.tips() && clears(s) < 2 && r < 2
    const onward = learning && !h && r === 0 && record.wins && !s.records[1].wins
    const firstBuild = learning && timber(s) > 0 && !s.tide.town.length
    game.innerHTML =
      '<section class="console port">' +
      '<div class="hud">' +
      icon(s.c) +
      '<div><strong>' +
      classes[s.c][0] +
      ' <b>Lv ' +
      s.lv +
      '</b></strong>' +
      bar(s.xp, need(s), 'xp') +
      '</div><div class="purse">' +
      icon('crown') +
      s.gold +
      ' ' +
      icon('gem') +
      s.gems +
      '</div>' +
      mini('settings', 'Settings', settings) +
      '</div>' +
      '<div class="world-top">' +
      label('‹', r ? () => go(r - 1) : null, 'turn-page', 'Previous world') +
      label(
        text('WORLD 0' + (r + 1) + (canSail(s) ? ' / 09' : ' / 08') + '<strong>' + a.town + ' ▾</strong>'),
        selectWorld,
        'world-title',
        'Worlds',
      ) +
      label(
        '›',
        r < 7 ? () => go(r + 1) : canSail(s) ? () => harbor.mystery(close) : null,
        'turn-page',
        'Next world',
      ) +
      '</div>' +
      battleArt(
        s,
        r,
        '<div class="boss-label">' +
          (record.wins ? '★ ' : '') +
          a.boss +
          ' · Lv ' +
          (level(s, r, h) + 2) +
          '</div>',
      ) +
      (firstBuild
        ? label(
            icon('star') + text('First timber • Build at Home ›'),
            harbor.town,
            'first-timber',
            'Build your first project',
          )
        : '<div class="weather">' +
          icon('star') +
          text('<b>' + skies[r][0] + '</b> • ' + rules[skies[r][1]][1]) +
          '</div>') +
      '<div class="deck">' +
      (allowed
        ? label(
            icon('book') +
              text(
                '<b>' +
                  a.title +
                  '</b>' +
                  note(a.guest + ' • ' + chapters[r].request + ' ' + requestCount(s, r)),
              ) +
              '<span>›</span>',
            () => book(),
            'loot-pick quest-card',
            'Quests',
          )
        : '') +
      (can
        ? '<div class="heat-row">' +
          label('−', h ? () => go(r, h - 1) : null, '', 'Lower Heat') +
          btn(
            text(
              'Heat ' +
                h +
                ' <b>?</b>' +
                note(Math.round(100 * bonus(h)) + '% XP & gold • Best ' + record.best),
            ),
            heatInfo,
            'heat-value',
          ) +
          label('+', h < can ? () => go(r, h + 1) : null, '', 'Raise Heat') +
          '</div>'
        : '') +
      label(
        lootIcon(s.hunt) +
          text('Boss loot' + note(name(s.hunt) + ' ×' + (haul(h) + Number(!!built(s, 3))))) +
          '<b>Change ›</b>',
        lootChoice,
        'loot-pick',
        'Choose boss loot',
      ) +
      '</div>' +
      (!learning && !can && s.roster.length ? '<div class="party-row">' + slot(0) + slot(1) + '</div>' : '') +
      '<div class="sail-row">' +
      (onward
        ? primary('Next • ' + story[1].town, () => go(1)) + btn('Replay', launch, 'repeat-run')
        : primary(
            allowed ? icon('die') + (h ? 'Start Heat ' + h : 'Start voyage') : 'Clear ' + story[r - 1]?.town,
            allowed ? launch : null,
          )) +
      label('?', voyageHelp, 'square', 'Voyage guide') +
      '</div>' +
      (learning
        ? '<div class="port-links easy-port">' +
          label(icon('map') + 'Home', harbor.town, '', 'Gullhaven home') +
          label(s.points || s.items.some(ready) ? 'Prepare +' : 'Prepare', preparations, '', 'Prepare') +
          btn(icon('map') + 'Story', ui.explore) +
          '</div>'
        : '<div class="port-links">' +
          label(icon('map') + 'Home' + (timber(s) > 0 ? ' +' : ''), harbor.town, '', 'Gullhaven home') +
          label(icon('die') + 'Dice', () => harbor.caseView(), '', 'Dice case') +
          label(
            icon('book') + 'Journal' + (s.tide.unread ? ' •' : ''),
            () => harbor.journal(),
            '',
            'Captain’s journal',
          ) +
          '</div>' +
          nav()) +
      '</section>'
    drawMonster(8 + r)
    save()
  }
  function party(slot) {
    const s = state(),
      equipped = s.party
    const bond = friendship(s)
    const pick = (id) => {
      if (equip(s, id, slot)) {
        save()
        ding()
        party()
      }
    }
    const info = (id) =>
      note(describe(crew[id].rule)) +
      (id < 8
        ? note(story[id].skill + ' • ' + story[id].effect) +
          (fulfilled(s, id)
            ? '<small class="dice-rule">✓ ' + describe(chapters[id].gift) + '</small>'
            : note(
                chapters[id].request + ' ' + requestCount(s, id) + ' • Unlock ' + rules[chapters[id].gift][0],
              ))
        : '')
    panel(
      'Crew • ' + equipped.length + '/2',
      note(
        slot == null
          ? 'Bring two allies. Pets help every roll. Heroes also have arts that share a cooldown. Tap a slot to swap.'
          : 'Choose a recruit for slot ' + (slot + 1) + '.',
      ) +
        '<div class="party-row">' +
        [0, 1]
          .map((i) =>
            btn(
              equipped[i] == null ? '+ Slot ' + (i + 1) : portrait(equipped[i]) + crew[equipped[i]].name,
              () => party(Math.min(equipped.length, i)),
              slot === i ? 'selected' : '',
            ),
          )
          .join('') +
        '</div>' +
        (slot != null && equipped[slot] != null
          ? btn('Remove ' + crew[equipped[slot]].name, () => pick(null))
          : '') +
        btn(
          bond
            ? (matches[bond.duo]?.[0] || 'Shipmates') + ' • ' + Math.min(4, bond.wins) + '/4 ›'
            : 'Crew bonds ›',
          () => harbor.bonds(() => party(slot)),
        ) +
        tag('Recruits • ' + s.roster.length + '/' + crew.length) +
        list(
          [...s.roster, ...crew.map((a, i) => i).filter((id) => !s.roster.includes(id))].map((id, index) => {
            const a = crew[id],
              owned = s.roster.includes(id),
              aboard = equipped.includes(id)
            const desc = owned
              ? info(id)
              : a.hint
                ? note(a.hint)
                : note(
                    (id < 8 ? 'Clear ' : 'Win fight 1 in ') +
                      story[a.r].town +
                      (id < 8 ? ' or meet in Story.' : '.'),
                  )
            const html =
              portrait(id) + text(a.name + ' • ' + (id >= 8 ? 'Pet' : 'Hero') + (aboard ? ' ✓' : '') + desc)
            return owned
              ? btn(
                  html,
                  () => {
                    if (aboard) return party(equipped.indexOf(id))
                    if (slot == null && equipped.length === 2)
                      return panel(
                        'Replace whom?',
                        tag(a.name) +
                          info(id) +
                          list(
                            equipped.map((other, i) =>
                              btn('Replace ' + crew[other].name, () => {
                                slot = i
                                pick(id)
                              }),
                            ),
                          ),
                        () => party(),
                      )
                    slot ??= equipped.length
                    pick(id)
                  },
                  'product recruit' + (aboard ? ' selected' : ''),
                )
              : (index === s.roster.length
                  ? '<details class="optional"><summary>Where to find more crew</summary>'
                  : '') +
                  '<div class="recruit locked">' +
                  html +
                  '</div>' +
                  (index === crew.length - 1 ? '</details>' : '')
          }),
        ),
    )
  }
  function forge(chosen, returnToPack) {
    const s = state(),
      it = chosen || s.items.find(ready) || s.items[0]
    const id = it.id,
      cost = fusionCost(it),
      enough = ready(it)
    const apply = (fn) => {
      if (fn(s, it)) {
        save()
        ding()
        forge(it, returnToPack)
      }
    }
    const other = goods.filter((k) => !s.items.some((i) => i.id === k))
    panel(
      'Forge • ' + s.items.length + '/' + goods.length,
      '<div class="forge-title">' +
        lootIcon(id) +
        text(name(id) + ' +' + it.lv + note(tiers[it.tier] + ' • ' + (it.x < 0 ? 'Reserve' : 'Packed'))) +
        '<b>' +
        icon('gem') +
        s.gems +
        '</b></div>' +
        (ui.tips()
          ? note('Pick gear below. Upgrade with gems or fuse spare copies. Both boosts stay with you.')
          : '') +
        line('Base ' + labels[gear[id][2]], '+' + gearPower(it)) +
        note(describe(gearRules[id])) +
        (relicById[id] || legends[id] ? note(gear[id][4]) : '') +
        (cost
          ? line('Spare copies', it.copies + ' / ' + cost) +
            bar(it.copies, cost, 'xp') +
            primary(
              'Fuse • ' + tiers[it.tier + 1] + ' +' + gearPower({ ...it, tier: it.tier + 1 }),
              enough ? () => apply(fuse) : null,
            )
          : tag('Mythic • Future copies give gems')) +
        btn(
          it.lv >= 5 ? 'Gem level max' : icon('gem') + 'Upgrade • ' + upgradeCost(s, it) + ' gems',
          it.lv < 5 && s.gems >= upgradeCost(s, it) ? () => apply(upgrade) : null,
        ) +
        note(
          'Fusion uses only spare copies. Each rank adds 75% of base stats and +3% to the dice multiplier while packed.',
        ) +
        tag('Collection • + means ready') +
        '<div class="tray forge-tray">' +
        list(
          s.items.map((j) =>
            label(
              lootIcon(j.id) + (ready(j) ? '<b>+</b>' : ''),
              () => forge(j, returnToPack),
              it === j ? 'selected' : '',
              name(j.id),
            ),
          ),
        ) +
        '</div>' +
        (other.length
          ? '<details class="optional"><summary>Where to find more gear</summary>' +
            list(
              other.map((k) =>
                line(
                  lootIcon(k) + ' ' + name(k),
                  legends[k]
                    ? 'Chart detour'
                    : Object.values(callings).find((c) => c.charm === k)
                      ? 'Secret • ' + Object.values(callings).find((c) => c.charm === k).name
                      : relicById[k]
                        ? 'Hunt • ' + story[relics.indexOf(relicById[k])].town
                        : story[drops.findIndex((pool) => pool.includes(k))].town,
                ),
              ),
            ) +
            '</details>'
          : '') +
        (returnToPack
          ? btn('Back to pack', () => returnToPack(it))
          : !s.voyage
            ? btn('Visit outfitter', shop)
            : ''),
      returnToPack ? () => returnToPack(it) : close,
    )
  }
  function guide(back = close) {
    const s = state(),
      t = stats(s),
      kit = diceKit(s, t)
    panel(
      'Dice guide',
      tag('Tap a die, then edit or reroll') +
        '<p>Build the best hand before acting. Rerolls and edits refill every turn. Dice affect every attack and spell. The damage on each button includes critical hits and Shell.</p>' +
        note('Tap the hand name to see each bonus. Undo restores an edit until your next reroll or action.') +
        (s.c === 3 && s.voyage
          ? tag('Warden • Bloom') +
            note(
              'Excess healing adds damage. One 2 adds 12% of your max life to Bloom damage. Two or more add 20%. Use Petals to set a 2.',
            )
          : '') +
        tag('Hold and bank') +
        note(
          'After one win, select a die and tap Tricks. Spend a reroll to keep its face for next turn. With the Docks you can bank it for later. Tricks commit earlier edits. Equip a special die at port.',
        ) +
        (s.c === 2 && s.voyage ? note('Ranger • Crossfire adds +0.40 when dice match.') : '') +
        tag('Focus and enemy moves') +
        note(
          'FP pays for arts. Attack or Guard to recover it. Guard against big hits. Shell halves physical damage, so use magic. Arts & tonics includes skills from your pack and crew.',
        ) +
        (s.voyage?.calling
          ? btn('View ' + callings[s.voyage.calling].name + ' build', () =>
              storm.info(s.voyage.calling, false, () => guide(back)),
            )
          : '') +
        tag('Break a boss') +
        note(
          'Tap Aim to target a body part. Match its goal and deal damage to weaken the guardian for this battle.',
        ) +
        note(
          'Match the goal over the arena for +1.00 to your multiplier and 50 extra points of block, capped at 90%. At half life the goal changes.',
        ) +
        tag('Best hand wins') +
        note(
          'Start at 38% damage. Each pip adds 5 percentage points. Only the best hand bonus counts. Passive effects stack.',
        ) +
        list(
          [
            ['Pair', 25],
            ['Two pair', 55],
            ['Triple', 80],
            ['Full house', 135],
            ['4, 5 or 6 alike', '170 / 270 / 400'],
          ].map(([a, b]) => line(a, '+' + b + '%')),
        ) +
        tag('Runs and straights') +
        note(
          'Count the longest sequence of consecutive faces in any order. Each face counts once. A roll of 4, 1, 6, 5, 2 gives a Run of 4–5–6.',
        ) +
        list(
          sequences.map(([name, bonus], i) => line(name + ' • ' + (i + 3) + ' faces', '+' + bonus + '%')),
        ) +
        tag('Your build') +
        line('Rerolls • Edits', kit.rolls + ' • ' + kit.changes) +
        note(
          kit.links +
            ' links • +5% each. Two links add an edit. Repeated edit abilities grant another use. ' +
            kit.stars +
            ' fusion ranks • +3% each.',
        ) +
        list(
          kit.sources.map(
            ([key, source]) =>
              '<div class="entry"><b>' +
              (gear[source]?.[0] || source) +
              '</b>' +
              note(describe(key)) +
              '</div>',
          ),
        ) +
        (s.voyage?.heat ? tag('Heat ' + s.heat) + heatRules.slice(0, s.heat).map(note).join('') : '') +
        primary('Got it', back),
      back,
    )
  }
  function stageMenu() {
    const s = state(),
      v = s.voyage,
      here = checkpoint(s)
    if (!v)
      return panel(
        'Paused • ' + here.place,
        tag(s.battle.name + ' • Turn ' + (s.battle.turn + 1)) +
          note('Continue restores this hand and your place on the map.') +
          primary('Resume fight', close) +
          btn('Save & return to title', ui.home) +
          btn('Dice guide', () => guide(stageMenu)) +
          btn(s.battle.kind === 'wild' ? 'Flee' : 'Withdraw', retreat, 'leave-run'),
      )
    panel(
      'Paused • ' + here.place,
      tag(here.step + ' • ' + (s.battle ? s.battle.name : here.goal)) +
        note('Continue brings you back to this spot. No time passes while you’re away.') +
        primary(s.battle ? 'Resume fight' : 'Resume voyage', close) +
        btn('Save & return to title', ui.home) +
        btn(icon('book') + 'Quests', () => book(stageMenu)) +
        (v.calling
          ? btn(callings[v.calling].name + ' • Build', () => storm.info(v.calling, false, stageMenu))
          : '') +
        btn('Dice guide', () => guide(stageMenu)) +
        btn('Play tips • ' + (ui.tips() ? 'On' : 'Off'), () => {
          ui.toggleTips()
          stageMenu()
        }) +
        btn('End voyage', leave, 'leave-run'),
      close,
    )
  }
  function leave() {
    panel(
      'End voyage?',
      note(
        'Returning to port ends this run. You keep gear, levels and recruits. Your next voyage starts at fight 1 without these powers.',
      ) +
        primary('Keep sailing', close) +
        btn('Save & return to title', ui.home) +
        btn('Return to port', () => {
          returnToPort(state())
          close()
        }),
    )
  }
  function preparations() {
    const s = state(),
      fusion = s.items.find(ready)
    const item = (img, title, body, go) =>
      label(icon(img) + text('<b>' + title + '</b>' + note(body)) + '›', go, 'product', title)
    panel(
      'Prepare',
      note('All optional. Your gear, crew and skills stay with you between voyages.') +
        item('bag', 'Pack', 'Pack gear to use its dice powers.', pack) +
        item(
          'star',
          s.points ? 'Skills +' : 'Skills',
          s.points ? 'Spend points now or later. Refund for free.' : 'Level up to earn points.',
          tree,
        ) +
        item(
          'chest',
          fusion ? 'Forge +' : 'Forge',
          fusion ? 'Fuse spare copies of ' + name(fusion.id) + '.' : 'Upgrade gear with gems.',
          () => forge(),
        ) +
        item(
          'wing',
          'Crew',
          s.party.length
            ? 'On board • ' + s.party.map((id) => crew[id].name).join(' & ')
            : 'Recruits help automatically.',
          () => party(),
        ) +
        primary('Back', close),
    )
  }
  function breakRow(s) {
    const simple = ui.tips() && firstIsland(s)
    return (
      (simple ? '' : prepare(s)) +
      '<div class="row draft-nav rest-row">' +
      (simple
        ? label(s.items.some(ready) || s.points ? 'Prepare +' : 'Prepare', preparations, '', 'Prepare')
        : '') +
      btn(icon('book') + 'Quests', () => book()) +
      label('Ⅱ Pause', stageMenu, 'pause-save', 'Pause') +
      '</div>'
    )
  }
  function prepare(s) {
    return (
      '<div class="prep">' +
      btn(icon('bag') + 'Pack', pack) +
      btn('Skills' + (s.points ? ' +' : ''), tree) +
      btn(s.items.some(ready) ? 'Forge +' : 'Forge', () => forge()) +
      btn('Crew', () => party()) +
      '</div>'
    )
  }
  function routeChoice(s, v) {
    const { r, stage } = v,
      a = story[r],
      item = relics[r],
      qty = huntYield(v)
    const sail = (path) => () => {
      if (setSail(s, path)) {
        tone(79, 0.15)
        close()
      }
    }
    const simple = ui.tips() && firstIsland(s)
    const suppliesReward = stage === 2 ? '2 gems' : name(v.target) + ' ×1'
    const supplies = a.areas[stage - 1],
      ruins = a.areas[stage === 2 ? 6 : 8]
    const details = () =>
      panel(
        item.name,
        '<div class="forge-title">' +
          lootIcon(item.id) +
          text(item.name + note('Relic • ' + a.town)) +
          '</div>' +
          line('Base ' + labels[item.stat], '+' + item.base) +
          tag(rules[item.rule][0]) +
          note(rules[item.rule][1]) +
          tag('Pack link') +
          note(gear[item.id][4]) +
          tag('Hunt • ' + huntGoal(v)[0]) +
          '<p>Use any action with this hand once, then win to claim the relic. You still keep the regular rewards if you miss it. Higher Heat adds copies at 2 and 4.</p>' +
          primary('Back to the chart', close),
      )
    const market = stage === 2 ? 'Market' : 'Reef'
    const stops = () =>
      (v.visit
        ? label(
            simple ? (stage === 2 ? 'Floating market' : 'Whispering reef') : market,
            () => {
              v.visit.open = true
              close()
            },
            'inspect',
            stage === 2 ? 'Floating market' : 'Whispering reef',
          )
        : '') +
      label(
        simple ? 'Inspect ' + item.name : 'Inspect relic',
        details,
        'inspect',
        'Inspect ' + item.name + ' ›',
      ) +
      (v.passage && v.calling
        ? label('Secret route', () => storm.passage(s, v, sail('secret')), 'inspect secret', 'Secret route')
        : '')
    const optional = () =>
      panel(
        'Along the way',
        note('These stops are optional. You can return to the chart before choosing a route.') +
          stops() +
          label('Explore four detours', harbor.detours, '', 'Explore detours') +
          primary('Back to chart', close),
      )
    const sideLabel = simple
      ? (v.visit ? market + ' • ' : '') + (v.passage ? 'Secret route found' : 'More paths')
      : '4 detours • Legendary gear'
    game.innerHTML =
      '<section class="console crossroads">' +
      '<div class="chart-title"><strong>Choose a route</strong>' +
      note(
        (v.beyond ? 'Everafter' : a.town) +
          ' • Fight ' +
          (stage + 1) +
          '/6 • ' +
          s.hp +
          '/' +
          stats(s).hp +
          ' HP',
      ) +
      '</div>' +
      label(
        '<img alt="" src="' + chart(r, item.id) + '"><span>' + sideLabel + ' ›</span>',
        simple ? optional : harbor.detours,
        'sea-chart',
        simple ? 'Optional stops' : 'Explore detours',
      ) +
      '<div class="clue">' +
      portrait(r) +
      text(
        v.beyond
          ? epilogue[v.stage][1]
          : s.records[r].wins
            ? '<b>' + a.guest + '</b>\u2003' + (stage === 2 ? item.clue : item.returnClue)
            : '<b>✓ ' + chapters[r].steps[stage / 2 - 1] + '</b><br>' + chapters[r].clues[stage / 2 - 1],
      ) +
      '</div>' +
      '<div class="route-options">' +
      label(
        icon('heart') +
          text(
            (simple ? '<b>Safe route</b> • Port' : '<b>Port</b> • ' + supplies) +
              note('Full life now • Win for ' + suppliesReward),
          ) +
          '<span>›</span>',
        sail('port'),
        'product safe-port',
        'Take the port route',
      ) +
      label(
        lootIcon(item.id) +
          text(
            '<b>Hunt</b> • ' +
              ruins +
              note((simple ? 'Tougher foe' : 'Elite +35% life') + ' • Play ' + huntGoal(v)[0].toLowerCase()) +
              note('Then win for ' + item.name + ' ×' + qty),
          ) +
          '<span>›</span>',
        sail('hunt'),
        'product hunt-route',
        'Hunt for ' + item.name,
      ) +
      '</div>' +
      (simple
        ? note('Either route takes you closer to ' + a.boss + '.')
        : '<div class="row secret-row options-row">' + stops() + '</div>') +
      breakRow(s) +
      '</section>'
  }
  function breakdown(hand, kit, b) {
    const sourceName = (id) => gear[id]?.[0] ?? id
    const linked = stats(state()).links
    const pair = (id) => sourceName(id) + ' + ' + sourceName(linked[id])
    const statName = { power: 'Damage multiplier', block: 'Block', heal: 'Life', focus: 'Focus' }
    const value = (n, k) => (k === 'power' ? (n / 100).toFixed(2) : n + (k === 'focus' ? ' FP' : '%'))
    const group = (k) => {
      const rows = hand.lines.filter((l) => l.stat === k)
      if (!rows.length) return ''
      return (
        '<div class="bonus-group">' +
        tag(statName[k] + ' • ' + (k === 'power' ? '×' : '') + value(hand[k], k)) +
        list(
          rows.map(({ amount, label, sources }) =>
            line(
              label +
                (sources.length
                  ? note(sources.map(label === 'Gear links' ? pair : sourceName).join(' • '))
                  : ''),
              (amount > 0 ? '+' : '') + value(amount, k),
            ),
          ),
        ) +
        '</div>'
      )
    }
    const editing = kit.sources.filter(
      ([key]) => kit.edits.includes(key) || ['reroll', 'craft', 'weight', 'echo'].includes(key),
    )
    panel(
      hand.name + ' • ×' + value(hand.power, 'power'),
      '<div class="mini-hand">' +
        list(b.dice.map(die)) +
        '</div>' +
        (hand.faces ? tag(hand.name + ' • ' + hand.faces) : '') +
        (hand.hunt
          ? note(
              'Hunt • ' +
                hand.hunt.label +
                ' • ' +
                (b.found ? 'Done' : hand.hunt.met ? 'Act now to secure' : 'Keep rolling'),
            )
          : '') +
        (hand.chain?.hero != null
          ? note(
              'A damaging move also triggers ' +
                story[hand.chain.hero].guest +
                ' • ' +
                story[hand.chain.hero].skill +
                ' and starts the hero cooldown.',
            )
          : '') +
        (hand.chain
          ? tag(hand.chain.tip) +
            (hand.chain.hits.length
              ? note(
                  'Damaging moves add ' +
                    hand.chain.hits.join(' + ') +
                    ' before mimic defense. Included in the damage buttons.',
                )
              : '')
          : '') +
        list(Object.keys(statName).map(group)) +
        note(
          'The multiplier applies to outgoing damage. Healing and focus show the dice contribution before combat modifiers and caps.',
        ) +
        tag('Die controls') +
        line('Rerolls • Edits', kit.rolls + ' • ' + kit.changes) +
        list(editing.map(([key, src]) => line(sourceName(src), rules[key][0]))) +
        btn('All dice rules', () => guide(() => breakdown(hand, kit, b))) +
        primary('Back to battle', close),
      close,
      'hand-report',
    )
  }
  function stageWin() {
    const s = state(),
      v = s.voyage,
      { enemy, xp, gold, gems, tonic, extra, ding: lv, damage, first } = v.report
    if (atVisitor(v)) return storm.visitor(s, v, stageMenu)
    if (v.fork) return routeChoice(s, v)
    if (v.stage === 6) {
      const r = v.r
      if (v.beyond) return harbor.endBeyond()
      if (first && !v.read) return resolution(s, v)
      const back = () => {
        returnToPort(s)
        close()
      }
      const rest = () => {
        const snapshot = s.voyage
        returnToPort(s)
        if (ui.home() === false) s.voyage = snapshot
      }
      const next = () => {
        returnToPort(s)
        go(r + 1)
      }
      game.innerHTML =
        '<section class="console clear-screen"><div class="win-heading">' +
        icon('crown') +
        'World ' +
        (r + 1) +
        ' clear!</div>' +
        battleArt(s, r) +
        '<strong>' +
        story[r].town +
        ' • Heat ' +
        v.heat +
        '</strong>' +
        note(
          v.report.gift
            ? rewardText(r) + ' • +' + v.report.gift + ' gems'
            : enemy + ' defeated • ' + damage + ' damage',
        ) +
        (first && r < 7
          ? tag(story[r + 1].town + ' unlocked')
          : tag(r === 7 ? 'All eight horizons reached' : 'Best Heat ' + s.records[r].best)) +
        '<div class="deck">' +
        line('Voyage XP', '+' + v.xp) +
        line('Gold • Gems', v.gold + ' • ' + v.gems) +
        '<div class="haul">' +
        list(
          [...new Set(v.loot)].map((id) => text(lootIcon(id) + ' ×' + v.loot.filter((k) => k === id).length)),
        ) +
        '</div></div>' +
        note(
          ui.tips() && first && !r
            ? 'You earned timber! Visit Home in port to build.'
            : v.recruits.map((id) => crew[id].name).join(' & ') +
                (v.recruits.length ? ' recruited • ' : '') +
                s.points +
                ' unspent skill points' +
                (timber(s) > 0 ? ' • Timber at Home' : ''),
        ) +
        (ui.tips() && first && !r
          ? primary('Return to port', back) +
            '<div class="row after-voyage">' +
            btn('Next • ' + story[1].town, next) +
            btn('Save & rest', rest) +
            '</div>'
          : (r < 7 ? primary('Next • ' + story[r + 1].town, next) : '') +
            '<div class="row after-voyage">' +
            btn('Return to port', back) +
            btn('Save & rest', rest) +
            '</div>') +
        '</section>'
      drawMonster(r + 8)
      return
    }
    const choosing = !!callings[v.choices[0]]
    const c = callings[v.calling]
    const q = chapters[v.r]
    const teaching = ui.tips() && firstIsland(s)
    const focusCalling = choosing && teaching
    const nextTip = [
      '',
      s.party.includes(8)
        ? 'Mochi boosts pairs. Pick one power for this voyage.'
        : 'Pick one power. It lasts for this voyage.',
      s.points ? 'Skill points can wait. Pick one bonus.' : 'One bonus until the end of this voyage.',
      'For this voyage • Bonuses stack.',
      s.items.some(ready) ? 'Fuse spare gear in Prepare → Forge.' : 'Your voyage powers work together.',
      'Boss next! Match the Break goal for damage and block.',
    ][v.stage]
    const symbol = ['star', 'gem', 'wing']
    const choice = (key, i) =>
      btn(
        (c?.perks.includes(key) ? actor(c.art) : icon(symbol[i])) +
          text(rules[key][0] + note(rules[key][1])) +
          '<b>›</b>',
        () => {
          if (draft(s, key)) {
            tone(84, 0.15)
            close()
          }
        },
        'blessing pick' + i + (c?.perks.includes(key) ? ' exclusive' : ''),
        'data-power="' + key + '"',
      )
    game.innerHTML =
      '<section class="console draft' +
      (choosing ? ' call-draft' : '') +
      (focusCalling ? ' guided' : '') +
      '">' +
      '<div class="win-heading">' +
      icon('star') +
      'Victory!' +
      icon('star') +
      '</div>' +
      pipTrack(v.stage) +
      note(
        v.report.gift
          ? '✓ ' + rewardText(v.r) + ' • Letter in Quests'
          : v.report.favor
            ? '✓ ' + q.request + ' • ' + requestCount(s, v.r) + ' wins'
            : enemy + ' • ' + damage + ' damage',
      ) +
      '<div class="deck">' +
      line(
        '+' + xp + ' XP',
        '+' + gold + ' gold' + (gems ? ' • ' + gems + ' gems' : '') + (tonic ? ' • ' + tonic + ' tonic' : ''),
      ) +
      (lv ? note(lv) : '') +
      list(extra.map((x) => '<b>' + x + '</b>')) +
      '</div>' +
      (choosing
        ? '<div><strong>Choose a calling</strong>' +
          note(
            focusCalling
              ? 'A bonus for this voyage. Tap to preview.'
              : 'This voyage only • Tap to see your build',
          ) +
          '</div>'
        : '<div><strong>Pick a voyage power</strong>' +
          note(teaching ? nextTip : 'Lasts until the end of this voyage') +
          '</div>') +
      '<div class="blessings">' +
      (focusCalling
        ? storm.pick('summoner', true) +
          '<div class="alternatives">Other callings</div>' +
          list(v.choices.filter((k) => k !== 'summoner').map((k) => storm.pick(k, true)))
        : list(v.choices.map(choosing ? (k) => storm.pick(k) : choice))) +
      '</div>' +
      '<b>Next • ' +
      (v.beyond
        ? [2, 4].includes(v.stage)
          ? 'Choose a route'
          : epilogue[v.stage][0]
        : choosing
          ? travelFoes[v.firstFoe || 'pirate'].name
          : [2, 4].includes(v.stage)
            ? v.passage && !teaching
              ? 'Secret route found!'
              : 'Choose a route'
            : v.stage === 5
              ? story[v.r].boss
              : 'Fight ' + (v.stage + 1) + ' / 6') +
      ([2, 4].includes(v.stage) ? ' • +1 die' : '') +
      '</b>' +
      breakRow(s) +
      '</section>'
    paintActors(game)
  }
  function guardian(s, v, b, goal) {
    const a = story[v.r]
    game.innerHTML =
      '<section class="console chapter guardian">' +
      '<div class="chapter-title"><b>GUARDIAN • ' +
      a.town +
      '</b><strong>' +
      b.name +
      '</strong></div>' +
      battleArt(s, v.r, '<div class="boss-label">Lv ' + b.l + ' • ' + b.max + ' HP</div>') +
      '<div class="dispatch"><p>' +
      a.warning +
      '</p></div>' +
      '<div class="deck assignment"><div>' +
      icon('die') +
      '<span><b>Break • ' +
      goal.label +
      '</b>' +
      note(
        ui.tips()
          ? 'Play this hand to hit harder and block more. Watch for a new goal at half life.'
          : '+1.00 damage multiplier • +50% block',
      ) +
      '</span></div></div>' +
      primary(icon('sword') + 'Face ' + b.name, () => {
        s.records[v.r].warned = true
        tone(48, 0.33, 0.06, 'triangle')
        close()
      }) +
      '<div class="row">' +
      btn('Quests', () => book()) +
      btn('Dice guide', () => guide()) +
      btn('Pause', stageMenu) +
      '</div></section>'
    drawMonster(b.sprite)
  }
  function playerLife(s, t, b) {
    return (
      line(
        icon('heart') + s.hp + '/' + t.hp + '\u2003' + icon('gem') + b.fp + '/' + t.fp + ' FP',
        (b.charge ? '★ ' : '') + 'Turn ' + (b.turn + Number(b.hp > 0)),
      ) + bar(s.hp, t.hp)
    )
  }
  function finalVitals() {
    const s = state()
    game.querySelector('.player-life').innerHTML = playerLife(s, stats(s), s.battle)
  }
  function battle(animate = 'deal', previous) {
    if (ui.quickFX()) animate = ''
    const s = state(),
      v = s.voyage,
      b = s.battle,
      r = v?.r ?? s.r,
      t = stats(s),
      kit = diceKit(s, t)
    const c = callings[v?.calling]
    const e = intent(s),
      hand = score(s, t),
      skills = actions(s)
    if (v?.beyond && !b.introduced) return harbor.beyondIntro()
    if (v && hand.goal && !s.records[r].warned && !s.records[r].wins && !b.turn)
      return guardian(s, v, b, hand.goal)
    const ask = v && !v.beyond && !v.stop && !fulfilled(s, r) && !hand.hunt && !hand.goal
    const met = ask && chapters[r].test(hand)
    const teaching = ui.tips() && (b.lesson || (v && !s.records[r].wins))
    const technique = gearRules[classes[s.c][4]]
    const deal = teaching && b.lesson && b.turn === 0
    const unedited = deal && kit.rolls === b.rerolls && !b.undo.length
    const picking = unedited && (b.lesson === 'pick' || b.selected !== 0)
    // All controls stay live. Once the player diverges, coach the actual hand.
    function suggestion() {
      if (!teaching) return ''
      if (deal) {
        if (unedited)
          return !picking
            ? 'Tap ' + rules[technique][0] + ' to make a pair.'
            : 'Tap the first die. Let’s make a pair.'
        if (hand.pairs) return 'Pair! Try ' + classes[s.c][2] + ' for 3 focus (FP).'
        return b.rerolls
          ? 'Reroll one die or act now. Rolls refill next turn.'
          : 'Use an attack. Your dice refresh each turn.'
      }
      if (b.turn) {
        if (firstIsland(s) && b.turn === 1 && v.stage === 0)
          return 'Fresh dice each turn. Attack restores FP.'
        if (b.kind === 'boss' && e.i === 4 && !hand.goal?.met && !hand.chain?.freeze)
          return 'Guard blocks most of this hit and restores FP.'
        return ''
      }
      if (b.trick === 'pirate')
        return b.stolen
          ? b.rerolls
            ? 'Tap Reclaim. Buy your die back for 1 reroll.'
            : 'No rerolls left. Attack with these dice.'
          : 'Use this hand to reveal a secret route.'
      if (b.trick === 'mimic')
        return hand.name === pattern(b.copy).name
          ? 'Change your hand to avoid half damage.'
          : 'Your hand beats the copy. Try attacking.'
      if (b.trick === 'vault') return 'Make your total match the Queen’s wager.'
      if (hand.hunt) return 'Play the hunt hand once, then win for the relic.'
      if (hand.goal)
        return hand.goal.met
          ? 'Break ready! Strike now for extra damage.'
          : 'Aim is optional. The core is a good start.'
      if (r === 0)
        return [
          'Tap a die, then edit or reroll. Pairs hit harder.',
          'Try a Run of three. Rerolls refill each turn.',
          'New die! Match more faces for bigger hits.',
          'Expecting a big hit? Guard blocks and refills FP.',
          'Tap the hand name to see all your bonuses.',
        ][v.stage]
      return skies[r][0] + ' • ' + rules[skies[r][1]][1]
    }
    // Compare real outcomes. A finishing hit or a healing art can be safer
    // than guarding, especially with a crew or a charged class skill.
    const strike = preview(s, 'attack')
    const art = preview(s, 'class')
    const guard = preview(s, 'guard')
    const danger = strike && !strike.life && !art?.life
    const advice = ui.tips() && earlyAdvice(s, hand, danger, guard?.life, danger && preview(s, 'pot')?.life)
    const hint =
      advice ||
      (b.turn === 0 &&
        ui.tips() &&
        (b.monster === 6
          ? 'A 7 breaks any target. Choose with Aim.'
          : v?.stop?.kind === 2
            ? 'Guard once to save the castaway.'
            : v?.stop?.kind === 3
              ? 'Play a Run to earn the Hourglass.'
              : b.monster != null
                ? 'Tap the enemy trick to learn its counter.'
                : '')) ||
      suggestion()
    function mutate(key) {
      if (!changeDie(s, t, key)) return
      tone(key === 'reroll' ? 63 : 79, 0.12)
      save()
      ui.hide()
      battle('change', hand)
    }
    function edit(key, verbose = false) {
      const n = resultFace(b, key),
        ok = b.edits && n !== b.dice[b.selected]
      return label(
        text(
          rules[key][0] +
            ' ' +
            (ok ? '› ' + n + (key === 'split' ? '+3' : '') : '') +
            (verbose ? note(rules[key][1]) : ''),
        ),
        ok ? () => mutate(key) : null,
        verbose ? 'product' : 'alter' + (unedited && !picking && key === technique ? ' teach' : ' '),
        rules[key][0],
      )
    }
    function toolbox() {
      panel(
        'Edit die ' + (b.selected + 1),
        tag('Face ' + b.dice[b.selected] + ' • ' + b.edits + ' edits left') +
          list(kit.edits.map((key) => edit(key, true))),
      )
    }
    const more = () =>
      panel(
        'Arts & tonics',
        tag(b.fp + '/' + t.fp + ' focus') +
          list(skills.slice(3).map((a) => action(a, true))) +
          note('Heroes share a cooldown. Use Guard to refill focus.'),
      )
    function action([key, l, cost, desc, id], full = false) {
      const result =
        key === 'attack' ? strike : key === 'class' ? art : key === 'guard' ? guard : preview(s, key)
      const caption = full
        ? (id != null ? crew[id].name + ' • ' : '') +
          desc +
          (result?.damage ? ' • ' + result.damage + ' dmg' : '')
        : key === 'guard'
          ? (result?.taken === 0 ? 'Block all' : 'Take ' + result?.taken) +
            ' • +' +
            (3 + (t.recharge || 0)) +
            ' FP'
          : (result ? result.damage + ' dmg' : 'Need ' + cost + ' FP') +
            (key === 'attack' ? ' • +' + (t.quick ? 2 : 1) + ' FP' : '')
      return label(
        text(l + (cost ? ' · ' + cost + ' FP' : '') + note(caption)),
        result
          ? () => {
              ui.hide()
              fight(key)
            }
          : null,
        key === 'attack'
          ? 'primary'
          : key === 'class'
            ? 'art-btn' + (deal && hand.pairs ? ' teach' : '')
            : '',
        '',
      )
    }
    const incoming = hand.chain?.freeze ? 0 : Math.round(e.damage * (1 - hand.block / 100))
    const extras = [
      hand.block ? 'Block ' + hand.block + '%' : '',
      hand.heal ? 'Heal ' + hand.heal + '%' : '',
      hand.focus ? '+' + hand.focus + ' FP' : '',
      b.special >= 0 && dieOf(s) === 'cursed' ? '−' + Math.ceil(t.hp * 0.05) + ' HP' : '',
    ].filter(Boolean)
    const handInfo =
      hand.sum + ' pips' + (extras.length ? ' • ' + extras.join(' • ') : ' • Tap a die to edit')
    const handDice = b.dice.map((n, i) =>
      label(
        die(n),
        () => {
          b.selected = i
          if (b.lesson) b.lesson = 'edit'
          save()
          battle('select')
        },
        'cube' +
          (i === b.jammed ? ' jammed' : '') +
          (b.special === i ? ' etched ' + dieOf(s) : '') +
          (n === 7 ? ' seventh-face' : '') +
          (i === b.selected && !picking ? ' focus-die' : '') +
          (picking && i === 0 ? ' teach' : '') +
          (hand.counts[n] > 1 ? ' match' : '') +
          (animate === 'select' && i === b.selected ? ' picked' : '') +
          (animate === 'deal' || (animate === 'change' && i === b.selected) ? ' tumble' : ''),
        'Die ' + (i + 1) + ', face ' + n,
      ),
    )
    const blood = v?.calling === 'bloodKnight'
    const showAll = kit.edits.length <= (blood ? 1 : 2)
    const tools =
      deal && kit.edits.includes(technique)
        ? edit(technique) + (kit.edits.length > 1 ? btn('More', toolbox) : '')
        : kit.edits.length
          ? list(kit.edits.slice(0, showAll ? 2 : blood ? 0 : 1).map((key) => edit(key))) +
            (showAll ? '' : btn(blood ? 'Edit ×' + b.edits : 'More +' + (kit.edits.length - 1), toolbox))
          : ''
    const status = b.kind === 'boss' ? 'Boss' : b.kind === 'elite' ? 'Elite' : 'Wild'
    game.innerHTML =
      '<section class="console fight roll-fight' +
      (c ? ' empowered' : '') +
      (b.kind === 'boss' && b.hp <= b.max / 2 ? ' furious' : '') +
      (b.frozen ? ' frozen' : '') +
      '">' +
      '<div class="fight-head">' +
      label('Ⅱ', stageMenu, 'pause', 'Pause') +
      (v
        ? label(
            text(
              icon('book') +
                (v.stage + 1) +
                '/6 • ' +
                (v.beyond
                  ? 'Everafter'
                  : s.records[r].wins
                    ? story[r].town + ' • H' + v.heat
                    : chapters[r].steps[Math.floor(v.stage / 2)] || b.name),
            ) + pipTrack(v.stage),
            () => book(),
            'fight-book',
            'Voyage quests',
          )
        : '<div>' + text(status + ' • ' + story[r].town) + '</div>') +
      label('?', () => guide(), 'pause', 'Dice guide') +
      '</div>' +
      '<div class="enemy-life">' +
      line(b.name + (b.kind === 'boss' && b.hp <= b.max / 2 ? ' • Fury' : ''), b.hp + '/' + b.max) +
      bar(b.hp, b.max, 'enemy') +
      '</div>' +
      battleArt(
        s,
        r,
        (b.monster != null && b.kind !== 'boss' ? harbor.details(b) : storm.tactics(s, hand)) +
          (hand.hunt
            ? '<div class="break-goal hunt-goal ' +
              (b.found || hand.hunt.met ? 'met' : '') +
              '">' +
              (b.found
                ? '✓ Relic on victory'
                : hand.hunt.met
                  ? '✓ ' + hand.hunt.label + ' • Act now'
                  : 'Hunt • ' + hand.hunt.label) +
              '</div>'
            : hand.goal
              ? '<div class="break-goal ' +
                (hand.goal.met ? 'met' : '') +
                '">' +
                (hand.goal.met ? 'Break! +1.00 • Block +50%' : 'Break • ' + hand.goal.label) +
                '</div>'
              : ask && (!deal || met)
                ? '<div class="break-goal request-goal ' +
                  (met || b.favor ? 'met' : '') +
                  '">' +
                  (b.favor
                    ? '✓ ' + story[r].guest + ' • Win for credit'
                    : met
                      ? '✓ ' + chapters[r].goal + ' • Act now'
                      : story[r].guest + ' • ' + chapters[r].goal + ' · ' + requestCount(s, r)) +
                  '</div>'
                : ''),
      ) +
      '<div class="intent">' +
      e.name +
      ' • ' +
      incoming +
      ' incoming</div>' +
      '<div class="player-life">' +
      playerLife(s, t, b) +
      '</div>' +
      '<div class="log' +
      (hint ? ' tip' : '') +
      '" role="status">' +
      (hint || b.log) +
      '</div>' +
      '<div class="dice-mat">' +
      '<div class="dice-head">' +
      label(
        '<span class="hand-line"><strong>' +
          hand.name +
          (hand.faces && hand.run === 3 ? ' <span class="run-faces">' + hand.faces + '</span>' : '') +
          '</strong><b>×' +
          (hand.power / 100).toFixed(2) +
          ' ›</b></span>' +
          note(
            deal && unedited
              ? 'Higher rolls hit harder'
              : deal && hand.pairs
                ? 'Matching faces boost your damage'
                : extras.length > 1
                  ? hand.sum + ' pips • ' + extras.join(' • ')
                  : handInfo +
                    (c && kit.edits.length ? ' • ' + b.edits + ' edit' + (b.edits === 1 ? '' : 's') : ''),
          ),
        () => breakdown(hand, kit, b),
        'show-hand',
        'Hand breakdown',
      ) +
      (s.wins || s.tide.die !== 'plain' || b.monster != null || t.glass
        ? label(
            (b.bank
              ? 'Bank ' + b.bank
              : b.hold
                ? 'Held ' + b.hold
                : b.jammed === b.selected
                  ? 'Unlock'
                  : dieOf(s) === 'prism' && !b.wildUsed && b.selected === b.special
                    ? 'Wild'
                    : 'Tricks') + ' ›',
            harbor.tricks,
            'tricks',
            'Dice tricks',
          )
        : '') +
      '</div>' +
      '<div class="hand" style="--count:' +
      b.dice.length +
      '">' +
      list(handDice) +
      '</div>' +
      '<div class="die-tools">' +
      label(
        b.jammed === b.selected
          ? 'Locked'
          : b.monster === 2 && !b.siren
            ? 'Siren 6 −' + Math.ceil(t.hp * 0.08)
            : 'Reroll ×' + b.rerolls,
        b.rerolls && b.jammed !== b.selected ? () => mutate('reroll') : null,
        'reroll',
        'Reroll',
      ) +
      tools +
      (blood
        ? label(
            'Blood −' + bloodPrice(t),
            canBleed(s, t) ? () => mutate('blood') : null,
            'blood',
            'Blood die',
          )
        : '') +
      (b.undo?.length
        ? label(
            'Undo',
            () => {
              if (undoEdit(s)) {
                save()
                battle('change')
              }
            },
            'undo',
            'Undo edit',
          )
        : '') +
      '</div>' +
      (c
        ? label(
            '<b>' + c.name + '</b>' + text(hand.chain.tip) + ' ›',
            () => storm.info(v.calling),
            'calling-bar',
            'Calling details',
          )
        : note(
            deal && unedited
              ? 'Watch your attack damage below'
              : kit.edits.length
                ? 'Die ' +
                  (b.selected + 1) +
                  ' selected • ' +
                  b.edits +
                  ' edit' +
                  (b.edits === 1 ? '' : 's') +
                  ' left'
                : 'Pack gear to unlock die edits',
          )) +
      '</div>' +
      '<div class="moves">' +
      action(skills[0]) +
      action(skills[2]) +
      action(skills[1]) +
      btn(text('Arts & tonics' + note('Magic • Crew • ×' + s.pots)), more) +
      '</div></section>'
    drawMonster(foeDisplay(b))
    if (animate === 'deal') {
      game.querySelectorAll('.cube').forEach((die, i) => {
        die.style.animationDelay = i * 22 + 'ms'
      })
    }
    if (animate === 'change' && previous) celebrateHand(game, previous, hand, b.dice, tone)
  }
  return { port, party, forge, battle, finalVitals, stageWin, harbor, leave }
}
