import { firstIsland } from './pacing.js'
import { built } from './tides.js'
import { icon, host, portrait, landscape } from './art.js'
import { story, endings, letters } from './story.js'
import { chapters, progress, fulfilled, requestGems, requestWins } from './quests.js'
import { rules } from './dice.js'
import { gear } from './engine.js'
import { beginVoyage, haul } from './voyage.js'

const small = (msg) => '<small>' + msg + '</small>'
const scene = (r, subject) =>
  '<div class="story-scene" style="background-image:url(' +
  landscape(r) +
  ')">' +
  '<div class="spray" aria-hidden="true">' +
  Array.from(
    { length: 14 },
    (_, i) => '<i style="left:' + (28 + ((i * 43) % 49)) + '%;animation-delay:-' + i * 0.27 + 's"></i>',
  ).join('') +
  '</div>' +
  subject +
  '</div>'
const steps = (r) => [...chapters[r].steps, 'Defeat ' + story[r].boss]
const speaker = (who, line) => '<div class="dispatch"><b>' + who + '</b><p>“' + line + '”</p></div>'
export const requestCount = (s, r) => progress(s, r) + '/' + requestWins
export const rewardText = (r) => story[r].guest + ' learns ' + rules[chapters[r].gift][0]
export function questView({ state, panel, btn, primary, close, tag, game, tips, toggleTips, ding, line }) {
  function book(back = close) {
    const s = state(),
      r = s.world,
      a = story[r],
      q = chapters[r],
      rec = s.records[r],
      v = s.voyage
    const won = rec.wins > 0,
      count = v?.stage || 0
    const status = fulfilled(s, r)
    panel(
      'Quests • ' + a.town,
      tag(a.title) +
        small(
          won
            ? 'Chapter complete • Best Heat ' + rec.best
            : 'Win six fights in one voyage. You can retry any fight.',
        ) +
        '<div class="deck">' +
        steps(r)
          .map((step, i) => {
            const goal = (i + 1) * 2,
              done = won || count >= goal
            return line(
              (done ? '✓ ' : count >= goal - 2 ? '▶ ' : '') + step,
              done ? 'Done' : count < goal - 2 ? 'Later' : count - goal + 2 + '/2',
            )
          })
          .join('') +
        '</div>' +
        '<div class="clue">' +
        portrait(r) +
        '<span><b>' +
        a.guest +
        ' • ' +
        q.request +
        '</b>' +
        small('“' + q.wish + '”') +
        '</span></div>' +
        '<div class="deck">' +
        line(q.goal, requestCount(s, r)) +
        small(
          status
            ? '✓ Earned ' +
                requestGems +
                ' gems. ' +
                (s.roster.includes(r)
                  ? 'Bring ' + a.guest + ' in Crew for the extra bonus.'
                  : 'Defeat ' + a.boss + ' to recruit ' + a.guest + '.')
            : 'Optional • Use any action with this hand, then win. Counts once per battle, across voyages and Heat levels.',
        ) +
        '<b>' +
        (status ? 'Unlocked' : 'Reward • ' + requestGems + ' gems') +
        ' • ' +
        rules[q.gift][0] +
        '</b>' +
        small(a.guest + ' • ' + rules[q.gift][1]) +
        '</div>' +
        (status
          ? btn(icon('book') + 'Letter from ' + a.guest, () =>
              panel(
                letters[r][0],
                portrait(r) +
                  letters[r]
                    .slice(1)
                    .map((l) => '<p>' + l + '</p>')
                    .join('') +
                  primary('Back to quests', () => book(back)),
                () => book(back),
                'letter',
              ),
            )
          : '') +
        btn('Read chapter', () =>
          panel(
            a.title,
            speaker(a.elder, q.call) +
              q.clues.map((clue, i) => (rec.progress >= (i + 1) * 2 ? '<p>' + clue + '</p>' : '')).join('') +
              (rec.warned ? '<p>' + a.warning + '</p>' : '') +
              (won ? '<p>' + a.end + '</p>' : '') +
              (rec.ending != null ? '<p>' + endings[rec.ending] + '</p>' : '') +
              primary('Back to quests', () => book(back)),
            () => book(back),
          ),
        ) +
        primary('Back', back),
      back,
      'quest-book',
    )
  }
  function launch() {
    const s = state(),
      r = s.world
    if (!beginVoyage(s, r, s.heat, s.hunt)) return
    close()
  }
  function arrive() {
    const s = state(),
      r = s.world,
      a = story[r],
      q = chapters[r]
    function accept(start) {
      s.records[r].briefed = true
      if (start) launch()
      else close()
    }
    game.innerHTML =
      '<section class="console chapter">' +
      '<div class="chapter-title"><b>ACT I • ' +
      a.town +
      '</b><strong>' +
      a.title +
      '</strong></div>' +
      scene(r, icon(s.c) + host(r)) +
      speaker(a.elder, q.call) +
      '<div class="deck assignment">' +
      '<div>' +
      icon('map') +
      '<span><b>' +
      q.steps[0] +
      '</b>' +
      small('Win 6 fights • Defeat ' + a.boss) +
      '</span></div>' +
      '<div>' +
      portrait(r) +
      '<span><b>' +
      a.guest +
      ' • ' +
      q.request +
      '</b>' +
      small('Optional • ' + q.goal + ' in ' + requestWins + ' wins') +
      '</span></div></div>' +
      primary(icon('die') + 'Start voyage', () => accept(true)) +
      '<div class="row">' +
      btn('Prepare in port', () => accept(false)) +
      btn(
        'Play tips • ' + (tips() ? 'On' : 'Off'),
        () => {
          toggleTips()
          arrive()
        },
        '',
        'aria-pressed="' + tips() + '"',
      ) +
      '</div>' +
      small(
        tips() && firstIsland(s)
          ? 'No timer • Pause and save after any turn.'
          : 'Boss loot • ' +
              gear[s.hunt][0] +
              ' ×' +
              (haul(s.heat) + Number(!!built(s, 3))) +
              ' • Change at port',
      ) +
      '</section>'
  }
  function resolution(s, v) {
    const r = v.r,
      rec = s.records[r],
      a = story[r],
      finale = r === 7
    function decide(index) {
      rec.ending = index
      ding()
      close()
    }
    game.innerHTML =
      '<section class="console chapter resolution">' +
      '<div class="chapter-title"><b>' +
      (finale && rec.ending != null ? 'ACT I COMPLETE' : 'QUEST COMPLETE') +
      '</b><strong>' +
      a.title +
      '</strong></div>' +
      scene(r, icon(s.c) + portrait(r)) +
      '<div class="dispatch"><p>' +
      (rec.ending != null ? endings[rec.ending] : a.end) +
      '</p></div>' +
      (finale && rec.ending == null
        ? tag('Where should Aurelia wake?') +
          primary('Land on the sea', () => decide(0)) +
          btn('Ride the wind', () => decide(1))
        : '<div class="deck assignment"><div>' +
          portrait(r) +
          '<span><b>' +
          a.guest +
          ' • ' +
          a.skill +
          '</b>' +
          small(a.effect + ' • Arts & tonics') +
          '</span></div>' +
          '<div>' +
          icon('star') +
          '<span><b>' +
          (fulfilled(s, r) ? rewardText(r) : chapters[r].request + ' • ' + requestCount(s, r)) +
          '</b>' +
          small(
            fulfilled(s, r)
              ? rules[chapters[r].gift][1]
              : 'Return for ' + a.guest + '’s request • ' + chapters[r].goal,
          ) +
          '</span></div></div>' +
          (v.report.gift ? small('Request complete • +' + requestGems + ' gems') : '') +
          (tips()
            ? small(
                r === 0
                  ? 'Pip can join your crew now. He can heal you in battle.'
                  : 'A page in your journal tells more of the story.',
              )
            : '') +
          primary('See rewards', () => {
            v.read = true
            close()
          })) +
      '</section>'
  }
  return { book, arrive, launch, resolution }
}
