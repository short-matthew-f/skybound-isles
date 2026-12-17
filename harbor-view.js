import { village, passageMap, icon, portrait, actor, lostSky, paintActors } from './art.js'
import { gear, stats, valid, give } from './engine.js'
import { crew, describe, gearRules } from './dice.js'
import { story } from './story.js'
import { sailBeyond, returnToPort } from './voyage.js'
import {
  commission,
  foes,
  buildings,
  settle,
  dieOf,
  diceTypes,
  facesFor,
  tune,
  timber,
  restore,
  clears,
  built,
  friendship,
  matches,
  stories,
  awakenings,
  legacyNames,
  fragments,
  seals,
  claim,
  roadsFor,
  epilogue,
  canSail,
  remember,
  applyLayout,
  trick,
  logNews,
} from './tides.js'
const small = (m) => '<small>' + m + '</small>'
const para = (m) => '<p>' + m + '</p>'
const name = (id) => gear[id][0]
const sprite = (n) => actor(n - 16)
const list = (a, f) => a.map(f).join('')
const blank = (k) => '<span class="hidden-art">' + k + '</span>'
const guides = [
  'Look for the enemy’s next move. A Guard restores focus and stops most of a heavy hit.',
  'A Shell weakens physical strikes. Save focus for spells or wait until it passes.',
  'Vix takes the highest die. Reclaim it and win to find a sunken court.',
  'Play a different hand from its copy. Below half life a mimic may listen to a peace offer.',
  'Alternate odd and even totals to double your block.',
]
const wildlife = ['Clawling', 'Dewdrop', 'Firefinch', 'Fangbat', 'Warden', 'Prowler', 'Wisp', 'Valkyrie']
const notes = [
  'Pip whistles before a storm. Mochi has learned the last two notes.',
  'Reef says his pockets are full of seawater. He keeps the pearls for his father.',
  'Nim writes the names of every lost moth on her sleeves.',
  'Cinder sleeps in the engine room. She says she likes the heartbeat.',
  'Vela carries a sail needle behind her ear. She can mend a kite in a gale.',
  'Cog saves exactly one second each evening for doing nothing.',
  'Lark sings so softly that only sleeping children know the words.',
  'When Echo dreams, a city wakes up somewhere else.',
  'Mochi has never stolen a biscuit. He has retrieved several from the wrong hands.',
  'Kiko cannot count past six. He insists this makes him a professional.',
  'Sprig grows a new leaf whenever a ship makes it home.',
  'Flick claims to have invented lightning. Nim has asked for proof.',
  'Nimbus swallowed a cloud and hiccups little showers.',
  'Tuppence keeps a tooth under each coin. Please knock before opening.',
  'Sol spent a hundred battles learning the tune of your footsteps.',
]
const lore = [
  'A shell scratched with a sailor’s name. Once, these little crabs carried letters from ship to ship.',
  'Condensed from a dream of rain. It always leans toward a full moon.',
  'Fishermen follow its tail home on foggy evenings.',
  'Its echo arrives a heartbeat before the sound.',
  'A sentry forgotten by the king who set it to watch.',
  'Its footprints are filled with salt, even underground.',
  'A lost lantern still looking for a hand to hold.',
  'The oldest island songs say the sky learned to fly from her.',
]
export function harborView(ui) {
  const { state, btn, primary, tag, line, bar, save, panel, close, ding, tone, game } = ui
  const entry = (art, title, desc, fn, css = '') =>
    btn(art + '<span><b>' + title + '</b>' + small(desc) + '</span>', fn, 'product log-entry ' + css)
  const row = (...items) => '<div class="row">' + items.join('') + '</div>'
  const feedback = (fn, back) => () => {
    if (fn()) {
      save()
      ding()
      back()
    }
  }
  const page = (title, html, back = close, css = '') => panel(title, html, back, 'harbor ' + css)
  const card = (title, body) => '<div class="deck">' + tag(title) + small(body) + '</div>'
  const badge = (iconId, count) => icon(iconId) + ' ' + count
  function town() {
    const s = state(),
      d = settle(s)
    const ready = timber(s)
    const early = ui.tips() && clears(s) < 2
    const firstBuild = early && ready > 0 && !d.town.length
    const projects = () =>
      page(
        'Rebuild Gullhaven',
        line('Timber available', ready) +
          small(
            'Earn one timber for each new island cleared, and one more for its first Heat clear. Each project costs one timber.',
          ) +
          (firstBuild ? tag('Try the Lighthouse for healing') : '') +
          list(buildings, ([title, n, hint], i) =>
            early && clears(s) && n > clears(s)
              ? ''
              : entry(
                  icon(['star', 'wave', 'chest', 'crown', 'wing', 'atlas', 'map'][i]),
                  title +
                    ' • ' +
                    (built(s, i) ? 'Built' : clears(s) < n ? 'Clear ' + n + ' worlds' : '1 timber'),
                  hint,
                  !built(s, i) && clears(s) >= n && ready ? feedback(() => restore(s, i), town) : null,
                  built(s, i) ? 'done' : '',
                ),
          ) +
          (early && clears(s) ? small('More projects open as you clear new islands.') : '') +
          (d.town.length === buildings.length
            ? tag('Master shipyard') +
              small(
                'Trade leftover timber for one legendary copy, even if you have never found it. Each different island cleared at Heat 1 earns another timber.',
              ) +
              list(legacyNames, (id) =>
                entry(
                  icon(id),
                  name(id),
                  'Commission • 1 timber',
                  ready ? feedback(() => commission(s, id, give), town) : null,
                ),
              )
            : '') +
          btn('Back to town', town),
        town,
      )
    const merchant = () =>
      page(
        'The seventh purse',
        actor(2) +
          para('“Seventy-seven on the nose. I have been waiting.”') +
          small(
            'Pay 77 gold for a legendary copy. One visit per restored building, plus one for finding me.',
          ) +
          list(legacyNames, (id) =>
            entry(
              icon(id),
              name(id),
              gear[id][4],
              feedback(() => {
                if (s.gold !== 77 || (d.trades || 0) > d.town.length) return false
                s.gold = 0
                d.trades = (d.trades || 0) + 1
                logNews(s, give(s, id))
                return true
              }, town),
            ),
          ),
        town,
        'merchant',
      )
    const house = () =>
      page(
        'Your cottage',
        '<img class="harbor-art" src="' +
          village(s) +
          '" alt="Cottage and trophy">' +
          tag('Choose a keepsake') +
          list(['First horizon', 'Sunken relic', 'Crown of flame', 'Seventh face'], (label, i) => {
            const open = [
              true,
              s.items.some((it) => legacyNames.includes(it.id)),
              s.records.some((rec) => rec.best >= 1),
              d.veil,
            ][i]
            return entry(
              icon(['star', 'gem', 'crown', 'die'][i]),
              label,
              open
                ? d.trophy === i
                  ? 'On display'
                  : 'Put on the roof'
                : ['', 'Collect a legendary', 'Clear Heat 1', 'Return from the lost island'][i],
              open
                ? () => {
                    d.trophy = i
                    save()
                    house()
                  }
                : null,
            )
          }),
        town,
      )
    const sword = s.items.find((i) => i.id === 'argument')
    const offer = () =>
      page(
        'The quiet blade',
        actor(28) +
          para(
            '“Sell me the curse,” the smith says. “I can lift it with a hammer.” The sword whispers, just once. “I can learn.”',
          ) +
          small(
            'Both choices keep the weapon. Refuse to sell its curse to give it the power to start every battle with two charges. Sell the curse for 150 gold instead.',
          ) +
          primary('Keep the curse', () => {
            d.vow = 'mercy'
            logNews(s, 'The blade blooms • Start with two charges.')
            save()
            town()
          }) +
          btn('Sell the curse', () => {
            d.vow = 'gold'
            s.gold += 150
            save()
            town()
          }),
        town,
        'merchant',
      )
    page(
      'Gullhaven',
      '<div class="harbor-scene"><img class="harbor-art" src="' +
        village(s) +
        '" alt="Your rebuilt town">' +
        (built(s, 4) && s.party.length ? portrait(s.party.at(-1)) : '') +
        '</div>' +
        line(badge('star', ready + ' timber'), d.town.length + '/7 built') +
        small(
          firstBuild
            ? '“With one timber we can light the beam again.” — Ida'
            : d.news[0] || '“Give us one safe horizon and we can start again.”  — Ida',
        ) +
        row(
          primary(d.town.length === 7 ? 'Shipyard' : ready ? 'Build +' : 'Projects', projects),
          btn('Journal', () => journal(town)),
        ) +
        row(
          btn('Dice case', () => caseView(town)),
          btn('Crew bonds', () => bonds(town)),
        ) +
        (built(s, 6) ? btn('Decorate cottage', house) : '') +
        (s.gold === 77 && clears(s) > 0 && (d.trades || 0) <= d.town.length
          ? entry(actor(2), 'A stranger waits', '“Exactly enough. Just as the tide said.”', merchant, 'shine')
          : '') +
        (sword?.use >= 6 && !d.vow
          ? entry(icon('argument'), 'A smith’s offer', 'The sword grows quiet.', offer)
          : '') +
        (early ? '<details class="optional"><summary>Secrets, egg &amp; harbor vault</summary>' : '') +
        entry(
          actor(31),
          canSail(s) ? 'World 09 • Everafter' : 'The seventh face',
          d.charted
            ? 'Treasures aligned • ' + clears(s) + '/8 worlds'
            : 'Read the lost pages • ' + clears(s) + '/8',
          () => mystery(town),
          'shine',
        ) +
        tag('The golden egg') +
        line(actor(27), d.egg === 100 ? 'Sol hatched!' : d.egg + ' / 100 warmth') +
        bar(d.egg, 100, 'xp') +
        small('Win battles in either mode. The sanctuary doubles warmth.') +
        tag('Harbor vault') +
        small(
          'A scrap of paper says “After the first guardian, bring exactly seventy-seven.” The vault keeps the rest of your gold safe.',
        ) +
        line('Purse • ' + s.gold + 'g', 'Vault • ' + (d.vault || 0) + 'g') +
        row(
          btn(
            'Keep 77g',
            s.gold > 77
              ? () => {
                  d.vault = (d.vault || 0) + s.gold - 77
                  s.gold = 77
                  save()
                  town()
                }
              : null,
          ),
          btn(
            'Withdraw',
            d.vault
              ? () => {
                  s.gold += d.vault
                  d.vault = 0
                  save()
                  town()
                }
              : null,
          ),
        ) +
        (early ? '</details>' : '') +
        tag('Neighbors') +
        list(
          s.roster.filter((i) => i < 8 || i >= 12),
          (id) => entry(portrait(id), crew[id].name, notes[id], () => biography(id, town)),
        ) +
        btn('Back to port', close),
      close,
      'town',
    )
  }
  function caseView(back = close) {
    const s = state(),
      d = s.tide
    const carve = (k) =>
      page(
        'Carve side ' + (k + 3),
        small('Choose a number. Carving is free. Recut either side between battles.') +
          list([1, 2, 3, 4, 5, 6], (n) =>
            btn('Face ' + n, () => {
              d.carve ??= [3, 5]
              d.carve[k] = n
              save()
              caseView(back)
            }),
          ),
        () => caseView(back),
      )
    page(
      'Dice case',
      small(
        'Equip one special die. It rolls first with a colored border. Its own sides apply on rerolls, too. You can still edit it normally.',
      ) +
        (d.die === 'forge'
          ? tag('Carved faces • ' + facesFor(s).join(' ')) +
            row(
              btn('Carve side 3', () => carve(0)),
              btn('Carve side 4', () => carve(1)),
            )
          : '') +
        list(Object.entries(diceTypes), ([id, [title, info, goal, test]], i) => {
          const open = test(s)
          return entry(
            id === 'star' ? actor(31) : icon(['die', 'crown', 'wave', 'fang', 'gem', 'chest'][i]),
            title + (d.die === id ? ' ✓' : ''),
            open ? info : goal,
            open
              ? feedback(
                  () => tune(s, id),
                  () => caseView(back),
                )
              : null,
            d.die === id ? 'selected' : '',
          )
        }) +
        primary('Done', back),
      back,
    )
  }
  function mystery(back) {
    const s = state(),
      d = s.tide
    page(
      'The seventh face',
      '<div class="lost" style="background-image:url(' +
        lostSky() +
        ')">' +
        actor(22) +
        '</div>' +
        (canSail(s)
          ? tag('World 09 • Everafter') +
            small(
              'Six encounters • Heat ' +
                Math.min(3, d.veil) +
                ' • A loaned die. Play a 7 to break any target. Win to keep the die and earn two legendary copies.',
            ) +
            primary('Sail to Everafter', () => {
              if (sailBeyond(s)) close()
            })
          : '') +
        para('“They built a world for one summer. It is still waiting for someone to say goodbye.”') +
        line('Return all eight lights', clears(s) + '/8') +
        line('Pack three treasures at once', d.charted ? '✓' : '') +
        small(
          'Find legendary gear on chart detours. Stow your usual gear first, then fit the three together once. Save a layout in Pack to switch back.',
        ) +
        list(legacyNames, (id) => line(name(id), s.items.some((it) => it.id === id) ? 'Found' : '?')) +
        list(fragments, (f, i) =>
          s.records[i].wins
            ? card(story[i].town, f)
            : small('Page ' + (i + 1) + ' • Defeat ' + story[i].boss),
        ),
      back,
    )
  }
  function biography(id, back) {
    const s = state()
    page(
      crew[id].name,
      portrait(id) +
        para(notes[id]) +
        card('On board', describe(crew[id].rule) + (id < 8 ? ' ' + story[id].effect : '')) +
        list(matches, ([title, info, a, b]) =>
          a === id || b === id ? card(title + ' • ' + crew[id === a ? b : a].name, info) : '',
        ) +
        btn('Back', back),
      back,
      'bio',
    )
  }
  function bonds(back = close) {
    const s = state(),
      duo = friendship(s)
    page(
      'Crew bonds',
      small(
        'Win together four times to get +0.12 damage whenever that pair sails together. Certain pairs also learn a shared talent. The sanctuary doubles progress.',
      ) +
        (duo
          ? card(
              s.party.map((i) => crew[i].name).join(' + '),
              Math.min(duo.wins, 4) + '/4 • ' + (matches[duo.duo]?.[0] || 'Shipmates'),
            )
          : small('Equip two companions in Crew.')) +
        list(
          matches,
          ([title, info, a, b]) =>
            '<div class="deck">' +
            line(portrait(a) + portrait(b), Math.min(4, s.tide.bond[a + '-' + b] || 0) + '/4') +
            '<b>' +
            title +
            '</b>' +
            small(crew[a].name + ' + ' + crew[b].name + ' • ' + info) +
            '</div>',
        ) +
        tag('Crew stories') +
        list(s.roster, (id) =>
          entry(portrait(id), crew[id].name, notes[id], () => biography(id, () => bonds(back))),
        ),
      back,
    )
  }
  function journal(back = close) {
    const s = state(),
      d = s.tide
    const here = () => journal(back)
    d.unread = false
    save()
    const book = () =>
      page(
        'Bestiary',
        small('Victory reveals a page. Defeated forms share one entry.') +
          list(
            [
              ...wildlife,
              ...story.map((a) => a.boss),
              'Captain Vix',
              'Mirror Maw',
              'Queen of Odds',
              ...foes.map((f) => f[0]),
            ],
            (title, i) => {
              const id = i < 18 ? i : i === 18 ? 20 : 32 + i - 19
              const seen = d.records['m' + id] || 0
              const text =
                id >= 32
                  ? foes[id - 32][1]
                  : id >= 16
                    ? guides[i - 14]
                    : id >= 8
                      ? story[id - 8].warning
                      : lore[id]
              return (
                '<div class="deck field">' +
                (seen ? sprite(id) : blank(sprite(id))) +
                '<div><b>' +
                (seen ? title + ' ×' + seen : '???') +
                '</b>' +
                small(seen ? text : id >= 32 ? 'Beyond the beaten path' : 'Keep exploring') +
                '</div></div>'
              )
            },
          ),
        here,
      )
    const relics = () =>
      page(
        'Collection',
        line('Discovered', s.items.length + '/' + Object.keys(gear).length) +
          list(Object.keys(gear), (id) => {
            const found = s.items.find((i) => i.id === id),
              i = legacyNames.indexOf(id)
            return (
              '<div class="deck field">' +
              (found ? icon(gear[id][5]) : blank(icon(gear[id][5]))) +
              '<div><b>' +
              (found ? name(id) : '???') +
              '</b>' +
              small(
                found
                  ? describe(gearRules[id]) + (i >= 0 ? ' ' + stories[i] : '')
                  : i >= 0
                    ? 'Seek a detour on the chart.'
                    : 'An empty page.',
              ) +
              '</div></div>'
            )
          }),
        here,
      )
    const records = () =>
      page(
        'Personal records',
        line('Best strike', d.high || 0) +
          line('Wins', s.wins) +
          line('Detours', d.roads || 0) +
          line('Everafter', d.veil) +
          tag('Hands played in victories') +
          list(
            Object.entries(d.records).filter(([key]) => key[0] !== 'm'),
            ([key, n]) => line(key, n),
          ) +
          tag('Recent discoveries') +
          list(d.news, (t) => small(t)),
        here,
      )
    page(
      'Captain’s journal',
      row(btn('Bestiary', book), btn('Gear', relics), btn('Records', records)) +
        row(
          btn('Companions', () => bonds(here)),
          btn('Lost pages', () => mystery(here)),
        ) +
        tag('Distinctions • 2 gems each') +
        list(seals, ([title, test, hint], i) =>
          entry(
            icon('star'),
            title + (d.pages[i] ? ' ✓' : ''),
            d.pages[i] ? 'Collected' : test(s) ? 'Claim 2 gems' : hint,
            !d.pages[i] && test(s) ? feedback(() => claim(s, i), here) : null,
            d.pages[i] ? 'done' : '',
          ),
        ) +
        btn('Back', back),
      back,
    )
  }
  function layouts(back) {
    const s = state(),
      d = s.tide
    const keep = (i) => {
      if (remember(s, i)) {
        save()
        layouts(back)
      }
    }
    const t = stats(s)
    page(
      'Pack layouts',
      small(
        'Save up to three arrangements. Restoring only changes position and rotation. Your upgrades, spare copies and new loot stay with you.',
      ) +
        list(
          [0, 1, 2],
          (i) =>
            '<div class="deck">' +
            line('Layout ' + (i + 1), d.layouts[i] ? d.layouts[i].length + ' items' : 'Empty') +
            (d.layouts[i]
              ? '<div class="strip">' + list(d.layouts[i], (it) => icon(gear[it.id][5])) + '</div>'
              : '') +
            row(
              btn('Save ' + (i + 1), () =>
                d.layouts[i]
                  ? page(
                      'Replace layout?',
                      para('Overwrite layout ' + (i + 1) + ' with the current pack?') +
                        primary('Replace', () => keep(i)),
                      () => layouts(back),
                    )
                  : keep(i),
              ),
              btn(
                'Load ' + (i + 1),
                d.layouts[i]
                  ? () => {
                      if (applyLayout(s, i, valid)) {
                        s.hp = Math.min(s.hp, stats(s).hp)
                        save()
                        back()
                      }
                    }
                  : null,
              ),
            ) +
            '</div>',
        ) +
        tag('Set recipes') +
        card(
          'Tidecaller' + (t.tideSet ? ' ✓' : ''),
          'Tide staff + Pearl horn + Ice bell • +3 FP and +0.55 damage with Runs.',
        ) +
        card(
          'Midnight' + (t.nightSet ? ' ✓' : ''),
          'Night crown + Blood opal + Tiger tooth • +10% crit and matches heal 6%.',
        ) +
        tag('Legendary effects') +
        list(legacyNames, (id) =>
          card(
            name(id),
            gear[id][4] +
              ' ' +
              (id === 'cup'
                ? (t.thirst ? 'Weapon ✓ ' : '') + (t.cupGuard ? 'Armor ✓' : '')
                : (t[id + 'Count'] || 0) + ' items aligned.') +
              ' ' +
              (s.items.find((it) => it.id === id)?.use >= 12 ? 'Awakened ✓ ' : 'After 12 wins equipped • ') +
              awakenings[id],
          ),
        ) +
        btn('Back to pack', back),
      back,
    )
  }

  function detours() {
    const s = state(),
      v = s.voyage
    const choose = (i) => {
      const { foe, loot, name: title, hint } = roadsFor(v)[i]
      const item = i === 1 || i === 3 || (i === 2 && s.roster.includes(12))
      page(
        title,
        actor(16 + foe) +
          tag(foes[foe][0]) +
          small(foes[foe][1]) +
          para(hint) +
          (item
            ? entry(icon(loot), name(loot) + ' ×' + (1 + Math.floor(v.heat / 2)), gear[loot][4], null, 'done')
            : i === 2
              ? card(
                  'A cry in the wind',
                  'Nimbus is caught in a sail. Guard once, then win to recruit this little dragon.',
                )
              : '') +
          primary('Take this path', () => {
            if (ui.sail(s, i)) close()
          }) +
          btn('See other paths', detours),
        detours,
        'merchant',
      )
    }
    page(
      'Off the chart',
      '<div class="road-map"><img class="harbor-art" src="' +
        passageMap(v.r) +
        '" alt="Four branching sea routes">' +
        list(roadsFor(v), (_, i) =>
          btn(
            i + 1,
            () => choose(i),
            'pin',
            'style="left:' + (13.3 + i * 24.45) + '%" aria-label="Route ' + (i + 1) + '"',
          ),
        ) +
        '</div>' +
        small(
          'Choose an alternate elite for this fight. All paths rejoin before the guardian. Tap a marker to see the enemy’s trick.',
        ) +
        list(roadsFor(v), ({ name: title, foe, loot }, i) =>
          entry(
            actor(16 + foe),
            i + 1 + ' • ' + title,
            foes[foe][0] +
              ' • ' +
              (!i ? 'Heal and restock' : i === 2 && !s.roster.includes(12) ? 'Rescue Nimbus' : name(loot)),
            () => choose(i),
          ),
        ) +
        btn('Back to chart', close),
      close,
    )
  }
  function beyondIntro() {
    const s = state(),
      v = s.voyage,
      [title, quote] = epilogue[v.stage]
    game.innerHTML =
      '<section class="console chapter epilogue"><div class="chapter-title"><b>EVERAFTER • ' +
      (v.stage + 1) +
      '/6</b><strong>' +
      title +
      '</strong></div><div class="lost" style="background-image:url(' +
      lostSky() +
      ')">' +
      actor(16 + s.battle.monster) +
      '</div><div class="dispatch">' +
      para(quote) +
      '</div>' +
      card(s.battle.name, foes[s.battle.monster][1]) +
      primary(!v.stage ? 'Roll the seventh die' : 'Enter battle', () => {
        s.battle.introduced = true
        close()
      }) +
      '</section>'
    paintActors(game)
  }
  function endBeyond() {
    const s = state(),
      d = s.tide
    game.innerHTML =
      '<section class="console chapter epilogue"><div class="chapter-title"><b>WORLD 09 • EVERAFTER</b><strong>The summer returns</strong></div><div class="lost" style="background-image:url(' +
      lostSky() +
      ')">' +
      actor(23) +
      '</div><div class="dispatch">' +
      para(
        d.veil === 1
          ? 'You let go of the kite. Below, the sea moves for the first time in three hundred years. In Gullhaven a little girl runs laughing down the pier. Ida sets a third cup on the table.'
          : 'A kite hangs from your mast. Someone has stitched another summer into the tail.',
      ) +
      '</div>' +
      card(
        'The Seventh Die • Equipped',
        'Roll a 7 to break any target. Two extra copies of ' +
          name(legacyNames[(d.veil - 1) % 3]) +
          ' are yours.',
      ) +
      primary('Go home', () => {
        returnToPort(s)
        s.world = 0
        s.heat = 0
        close()
        town()
      }) +
      '</section>'
    paintActors(game)
  }
  function tricks() {
    const s = state(),
      b = s.battle,
      t = stats(s),
      key = dieOf(s),
      n = b.dice[b.selected]
    const doIt = (k, n) => () => {
      if (trick(s, k, n)) {
        tone(81)
        close()
      }
    }
    const locked = b.jammed === b.selected
    const can = !locked && b.rerolls && n !== 7
    page(
      'Dice tricks',
      line('Die ' + (b.selected + 1) + ' • ' + n, b.rerolls + ' rerolls') +
        (b.special === b.selected ? card(diceTypes[key][0], diceTypes[key][1]) : '') +
        (locked ? primary('Unjam • 1 reroll', b.rerolls ? doIt('free') : null) : '') +
        (key === 'prism' && !b.wildUsed && b.selected === b.special && !locked
          ? tag('Prism • Once per battle') +
            '<div class="choose-face">' +
            list([1, 2, 3, 4, 5, 6], (a) => btn(a, n !== a ? doIt('wild', a) : null)) +
            '</div>'
          : '') +
        (t.glass
          ? entry(
              icon('glass'),
              'Rewind one turn',
              b.rewound ? 'Used this battle' : 'Restore life, dice, supplies and enemy. Once per battle.',
              b.previous && !b.rewound ? doIt('rewind') : null,
            )
          : '') +
        entry(
          icon('die'),
          b.hold ? 'Holding ' + b.hold : 'Hold ' + n + ' • 1 reroll',
          s.wins
            ? 'Copy this face onto the last die next turn. You may still edit this hand.'
            : 'Win one fight to learn Hold.',
          can && s.wins && !b.hold ? doIt('hold') : null,
        ) +
        (b.bank
          ? entry(
              icon('chest'),
              'Withdraw ' + b.bank,
              b.banked ? 'Available next turn.' : 'Replace the selected die for free.',
              !b.banked && !locked && n !== b.bank ? doIt('use') : null,
            )
          : entry(
              icon('chest'),
              'Bank ' + n + ' • 1 reroll',
              built(s, 1) ? 'Save this face for any later turn in this fight.' : 'Rebuild the Docks at Home.',
              can && built(s, 1) ? doIt('bank') : null,
            )) +
        (b.monster != null ? card(b.name, foes[b.monster][1]) : '') +
        (t.argument ? small('Sword charges • ' + (b.store || 0) + '/5') : '') +
        small(
          'Tricks commit previous edits. Sevens cannot be held or stored. The pirate can steal a held face.',
        ) +
        btn('Back to battle', close),
    )
  }
  function details(b) {
    const s = state(),
      v = s.voyage
    const [title, info, caption] = foes[b.monster]
    const message =
      b.monster === 0
        ? 'Sack +' + b.bagHit
        : b.monster === 1
          ? b.jammed >= 0
            ? 'Die ' + (b.jammed + 1) + ' locked'
            : 'Unlocked'
          : b.monster === 3 && b.cracked
            ? 'Shell broken'
            : b.monster === 4
              ? b.turn % 2
                ? 'More odds'
                : 'More evens'
              : b.monster === 5
                ? stats(s).sealed
                  ? 'Item sealed'
                  : 'Freed'
                : caption
    return btn(
      message + ' ›',
      () =>
        page(
          title,
          actor(16 + b.monster) +
            para(info) +
            (b.monster === 5 && stats(s).sealed ? small('Sealed • ' + name(b.sealed)) : '') +
            (v.stop ? card(v.stop.name, v.stop.hint) : '') +
            btn('Back to battle', close),
          close,
          'merchant',
        ),
      'tactic',
      'aria-label="Enemy trick"',
    )
  }
  return {
    town,
    caseView,
    journal,
    layouts,
    bonds,
    mystery,
    tricks,
    detours,
    details,
    beyondIntro,
    endBeyond,
  }
}
