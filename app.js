import { soundtrack } from './score.js'
import { checkpoint } from './pacing.js'
import { markChart, legends } from './tides.js'
import { impact, victoryTime } from './impact.js'
import { voyageView } from './voyage-view.js'
import { describe, gearRules, recruit } from './dice.js'
import { finishStage, unlocked } from './voyage.js'
import { showTree } from './star-view.js'
import { challenge, trialFloors } from './trials.js'
import { story, endings, letters } from './story.js'
import {
  mapFor,
  path,
  flag,
  mark,
  zone,
  ready,
  cleared,
  objective,
  riddles,
  runes,
  sequence,
} from './world.js'
import {
  firstRoll,
  migrate,
  upgradeCost,
  gearPower,
  tiers,
  fusionCost,
  upgrade,
  classes,
  gear,
  storyGoods,
  labels,
  bagSizes,
  costs,
  specials,
  valid,
  cells,
  shape,
  give,
  newGame,
  stats,
  need,
  gain,
  target,
  encounter,
  turn,
  reward,
} from './engine.js'
import { icon, logo, draw, objectAt, paintActors } from './art.js'
const $ = (q) => document.querySelector(q),
  game = $('#game'),
  modal = $('#modal'),
  notice = $('#notice')
// This release starts a fresh campaign once per storage area. Old tabs can
// still save on pagehide, so they must never write to the new hero's slot.
// Keep these keys stable across service worker releases.
const slot = 'skybound.dawn.hero',
  prefs = 'skybound.dawn.prefs',
  reset = 'skybound.dawn.initialized'
try {
  if (!localStorage.getItem(reset)) {
    localStorage.removeItem('skybound.act1')
    localStorage.removeItem('skybound.prefs')
    localStorage.setItem(reset, '1')
  }
} catch {}
try {
  sessionStorage.removeItem('skyResume')
} catch {}
function load(k) {
  try {
    return JSON.parse(localStorage.getItem(k))
  } catch {
    return null
  }
}
let s = migrate(load(slot)),
  cfg = load(prefs) || { sound: true, music: false, fast: false },
  playing = false,
  map,
  tick = 0,
  route = [],
  timer,
  hold,
  toastTimer,
  pendingWin,
  audio,
  stamp = Date.now()
const act = () => story[s.r],
  loc = () => (s.f ? act().areas[s.f - 1] : act().town)
function toast(msg) {
  notice.textContent = msg
  notice.className = 'show'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (notice.className = ''), 2400)
}
function save() {
  if (!playing) return
  s.seconds += Math.max(0, Math.min(10, (Date.now() - stamp) / 1000))
  stamp = Date.now()
  try {
    localStorage.setItem(slot, JSON.stringify(s))
    return true
  } catch {
    toast('Storage unavailable • Keep this game open')
    return false
  }
}
function tone(n = 72, d = 0.06, g = 0.035, kind = 'square', music = false) {
  if (music ? !cfg.music : !cfg.sound && !cfg.music) return
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    if (!music && !cfg.sound) return
    let o = audio.createOscillator(),
      v = audio.createGain(),
      t = audio.currentTime
    o.type = kind
    o.frequency.value = 440 * 2 ** ((n - 69) / 12)
    v.gain.value = g
    v.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(v)
    v.connect(audio.destination)
    o.start()
    o.stop(t + d)
  } catch {}
}
const scoreMusic = soundtrack((...notes) => tone(...notes, true))
setInterval(() => {
  if (cfg.music && audio && !document.hidden)
    scoreMusic.tick(playing ? s : null, !!modal.querySelector('.town'))
}, 40)
function ding(boss = false) {
  const r = s?.voyage?.beyond ? 8 : (s?.voyage?.r ?? s?.r ?? 0)
  const win = boss || s?.voyage?.stage === 6 || s?.battle?.hp === 0
  const melody = win ? [0, 4, 7, 12, 7, 12, 16] : [0, 4, 7, 12]
  scoreMusic.stinger(melody.length * 96)
  melody.forEach((n, i) =>
    setTimeout(() => tone(70 + [2, 4, 0, 1, 7, 3, 5, 0, 4][r] + n, 0.22, 0.035, 'triangle'), i * 92),
  )
}
const handlers = new Map()
let uid = 0
function button(label, fn, cls = '', attr = '') {
  const key = ++uid
  handlers.set(key, fn)
  return (
    '<button class="' +
    cls +
    '" data-id="' +
    key +
    '" ' +
    (fn ? '' : 'disabled ') +
    attr +
    '>' +
    label +
    '</button>'
  )
}
const btn = button,
  primary = (l, f) => btn(l, f, 'primary'),
  row = (...items) => '<div class="row">' + items.join('') + '</div>'
const mini = (i, text, fn) => btn(icon(i), fn, 'square', 'aria-label="' + text + '"')
const tag = (t) => '<div class="tag">' + t + '</div>',
  title = (t) => '<h2>' + t + '</h2>'
const line = (l, r) => '<div class="line"><span>' + l + '</span><b>' + r + '</b></div>'
function prune() {
  const used = new Set([...document.querySelectorAll('[data-id]')].map((el) => +el.dataset.id))
  for (let id of handlers.keys()) if (!used.has(id)) handlers.delete(id)
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('button')
  if (pendingWin || !el || el.disabled) return
  let fn = handlers.get(+el.dataset.id)
  if (fn) {
    tone()
    fn()
    prune()
  }
})
function stop() {
  route = []
  clearTimeout(timer)
  clearInterval(hold)
}
function hide() {
  modal.innerHTML = ''
  game.inert = false
  stop()
}
function close() {
  hide()
  if (playing) render()
}
function panel(name, html, back = close, cls = '') {
  stop()
  game.inert = true
  modal.innerHTML =
    '<section class="panel ' +
    cls +
    '"><header>' +
    title(name) +
    (back ? btn('×', back, 'close', 'aria-label="Close"') : '') +
    '</header><article>' +
    html +
    '</article></section>'
  paintActors(modal)
}
function talk(who, lines, done = close, last = 'Done', i = 0) {
  panel(
    who,
    '<p class="speech">' +
      lines[i] +
      '</p>' +
      primary(i < lines.length - 1 ? 'Next ▸' : last, () =>
        i < lines.length - 1 ? talk(who, lines, done, last, i + 1) : done(),
      ),
    null,
    'dialogue',
  )
}
function sound() {
  cfg.sound = !cfg.sound
  storePrefs()
  if (!playing) home()
  else render()
  if (cfg.sound) tone(80)
}
function storePrefs() {
  try {
    localStorage.setItem(prefs, JSON.stringify(cfg))
  } catch {}
}
const motes = Array.from(
  { length: 26 },
  (_, i) =>
    '<i class="mote" style="left:' +
    ((i * 53 + 3) % 98) +
    '%;top:' +
    ((i * 29 + 9) % 93) +
    '%;animation-delay:-' +
    i * 0.31 +
    's"></i>',
).join('')
function voyages() {
  if (!s) return choose(true)
  if (!s.battle && !s.voyage) {
    if (!s.sailing && !s.records.some((r) => r.wins)) {
      s.world = s.r
      s.heat = 0
    }
    s.sailing = true
  }
  resume()
}
function modeButtons() {
  return (
    primary(icon('die') + 'Dice Voyages', () => choose(true)) +
    btn(icon('map') + 'Explore on foot', () => choose(false))
  )
}
function noteMode() {
  return '<p>Choose how to begin. You can switch modes in town or at port. Starting a new hero will replace your current save after confirmation.</p>'
}
function home() {
  if (playing && !save()) return false
  const here = s && checkpoint(s)
  playing = false
  stop()
  modal.innerHTML = ''
  game.inert = false
  document.body.className = 'home'
  game.innerHTML =
    motes +
    '<div class="tools">' +
    mini(cfg.sound ? 'sound' : 'mute', 'Toggle sound', sound) +
    mini('settings', 'Settings', settings) +
    '</div>' +
    '<div class="brand">' +
    logo() +
    '</div><div class="menu">' +
    (s
      ? btn(
          icon('play') +
            '<span><span>Continue</span><small>' +
            here.place +
            ' • ' +
            here.step +
            '</small></span>',
          resume,
          'primary continue',
          'aria-label="Continue"',
        ) +
        (!s.sailing && !s.battle ? btn(icon('die') + 'Dice Voyages', voyages) : '') +
        btn(icon('star') + 'New Game', () => panel('Start over?', noteMode() + modeButtons()))
      : modeButtons()) +
    btn(icon('book') + 'How to Play', () => help()) +
    '</div>'
}
function tips() {
  return cfg.tips !== false
}
function toggleTips() {
  cfg.tips = !tips()
  storePrefs()
}
function whereabouts() {
  return s.sailing ? checkpoint(s).place + (s.voyage ? ' • Voyage' : ' • Port') : loc()
}
function settings() {
  const option = (k, l) =>
    btn(
      l + ' <b>' + (cfg[k] ? 'On' : 'Off') + '</b>',
      () => {
        cfg[k] = !cfg[k]
        storePrefs()
        if (cfg[k] && (k === 'sound' || k === 'music')) tone()
        if (!playing) home()
        settings()
      },
      'option',
    )
  panel(
    'Settings',
    option('sound', 'Sound') +
      option('music', 'Music') +
      option('fast', 'Fast walking') +
      option('quickFX', 'Fast battles') +
      btn(
        'Play tips <b>' + (tips() ? 'On' : 'Off') + '</b>',
        () => {
          toggleTips()
          settings()
        },
        'option',
      ) +
      btn('How to Play', () => help(settings)) +
      btn('Try the skill planner', () => tree(true)) +
      (playing ? btn('Save & return to title', home) : '') +
      '<p>Autosaves on this device. On iPhone, open in Safari and use Share → Add to Home Screen. Start your adventure from the installed app to keep one save.</p>' +
      (s
        ? tag(
            classes[s.c][0] +
              ' • Lv ' +
              s.lv +
              ' • ' +
              whereabouts() +
              ' • ' +
              Math.floor(s.seconds / 60) +
              ' min',
          )
        : ''),
  )
}
function help(back = close) {
  const topics = [
    [
      'die',
      'Your first roll',
      'Tap one die. Reroll it for a random face, or use a move from your pack to set its value. Three consecutive faces make a Run. Four, five or six make stronger straights. Order doesn’t matter.',
      'Watch the damage on the attack buttons change. Tap your hand name to see why. Attack, Guard or use an art to play the hand. Your dice and edits refresh each turn.',
      'FP is focus. Attack to recover 1, or Guard to block 80% and recover 3. If you see Shell, try magic from Arts & tonics.',
    ],
    [
      'book',
      'Voyage quests',
      'Win six fights to finish a chapter. Your first victory offers a calling for this voyage. Tap its name in battle to see what boosts it. The next four wins each grant a power.',
      'On the chart, take Port to heal or Hunt for a relic. For a hunt, play the requested hand once and win. Tap the map for optional stops. Home in port holds your dice case and journal.',
      'Recover a die stolen by Captain Vix or beat Mirror Maw with a different hand. Win to open a secret route for special gear. Market deals, wagers and sacrifices are optional.',
      'Open Quests at port, between fights or from the battle heading. A companion’s request counts one win per fight if you played the right hand. Two such wins earn gems, a letter and a new dice power for that ally.',
      'Pause and save to return to this exact turn. Retry restores your supplies. End voyage keeps loot, request progress and recruits, but ends your run and its powers.',
    ],
    [
      'bag',
      'Pack and Forge',
      'Only packed gear grants bonuses. Select gear from the grid or reserve. Rotate it, then tap the top left of its new space. Stow gear to free up cells. Gold cells add half the base power.',
      'Check the link description and fit the matching pieces edge to edge. Two links grant another die edit. Buy more space at the outfitter.',
      'Choose your boss drop at port. The Forge spends gems for upgrades and spare copies for fusion. A + means at least one piece is ready to fuse.',
    ],
    [
      'star',
      'Skills and crew',
      'Level up to earn points. Pick a section and learn its first skill. Each specialty gives you a dice power. Grow neighboring sections together to unlock their shared powers. You can refund skills.',
      'In Crew, pick up to two heroes or pets. Both give passive bonuses. Heroes can also act from Arts & tonics. Those moves share a cooldown.',
    ],
    [
      'crown',
      'Bosses and Heat',
      'Tap Aim to target the core or a body part. Match the Break pattern and deal damage. Breaking a part weakens the boss until the fight ends. The hand gains +1.00 damage multiplier and 50 points of block. Watch for the new pattern at half life.',
      'Winning opens another island. Revisit a cleared world to raise Heat. Higher Heat earns more XP and gold and adds new dangers. Tap Heat to inspect them before you sail.',
    ],
    [
      'map',
      'Explore on foot',
      'Walk by tapping a destination or holding the D-pad. Tap a person or object to approach and interact, or press A beside them. The map button shows the whole area.',
      'Follow the gold arrow to the keeper. Blue marks offer side quests. The north gate advances the story. The east gate leads to a side expedition. Use Atlas to revisit discovered places.',
      'Rest or train at hearts. Pack the lens to spot secret stars. Read the tablets listed in Quests to strengthen your guest.',
    ],
  ]
  const menu = () => help(back)
  panel(
    'How to Play',
    '<p>Begin with Dice Voyages for quick battles, or explore on foot for towns and puzzles. Both share your hero and loot.</p>' +
      topics
        .map(([symbol, name, ...paragraphs]) =>
          btn(
            icon(symbol) + '<span>' + name + '</span>›',
            () =>
              panel(
                name,
                paragraphs.map((p) => '<p>' + p + '</p>').join('') + primary('Back to guide', menu),
                menu,
              ),
            'guide-topic',
          ),
        )
        .join('') +
      primary('Got it', back),
    back,
  )
}
let chosen = 0,
  sailing = false
function choose(dice = sailing) {
  sailing = dice
  panel(
    'Choose a class',
    '<small>' +
      (sailing
        ? 'Six fights per island. Pause after any turn. Vanguard is a steady first choice.'
        : 'Explore on foot • Walk the islands, meet locals and solve puzzles.') +
      '</small>' +
      '<div class="classes">' +
      classes
        .map(([name, desc, skill, info, id], i) =>
          btn(
            icon(i) + '<span>' + name + '<small>' + desc + '</small></span>',
            () => {
              chosen = i
              choose()
            },
            chosen === i ? 'selected' : '',
            'aria-pressed="' + (chosen === i) + '"',
          ),
        )
        .join('') +
      '</div>' +
      '<div class="loadout"><b>' +
      classes[chosen][2] +
      '</b> • ' +
      (chosen === 3 && sailing ? '2s boost damage • Heal 25%' : classes[chosen][3]) +
      '<small>' +
      icon(gear[classes[chosen][4]][5]) +
      ' ' +
      gear[classes[chosen][4]][0] +
      ' grants ' +
      describe(gearRules[classes[chosen][4]]) +
      '</small></div>' +
      primary(sailing ? 'Begin voyages' : 'Begin adventure', () =>
        s
          ? panel(
              'Replace save?',
              '<p>This replaces your level ' +
                s.lv +
                ' ' +
                classes[s.c][0] +
                ' in ' +
                whereabouts() +
                '.</p>' +
                row(btn('Cancel', choose), primary('Replace', start)),
              choose,
            )
          : start(),
      ),
    close,
    'class-choice',
  )
}
function start() {
  s = migrate(newGame(chosen))
  s.sailing = sailing
  s.lessons.walk = !sailing
  resume()
  if (s.sailing) return
  talk(
    'Act I • The Hollow Sky',
    [
      'You wake to the smell of salt and the sound of bells. The sea is falling into the sky.',
      'Ida, the keeper with the gold mark, is waiting in the square. Tap her to talk.',
    ],
    close,
    'Explore',
  )
}
function explore() {
  const first = s.lessons && !s.lessons.walk
  if (first) s.lessons.walk = true
  s.sailing = false
  close()
  if (first && tips())
    talk(
      'Explore on foot',
      [
        'Your gear and crew travel with you. Story has its own quests. Tap Ida with the gold mark to walk over and talk. Tap Voyages to return to port.',
      ],
      close,
      'Explore',
    )
}
function resume() {
  stamp = Date.now()
  playing = true
  document.body.className = 'play'
  map = mapFor(s.r, s.f)
  close()
  if (s.sailing || s.battle) return
  if (flag(s, 'trial') && !cleared(s)) trial()
  if (s.zones[7].clear === 6 && s.ending == null) ending()
}
function enter(r, f) {
  s.r = r
  s.f = f
  map = mapFor(r, f)
  s.x = map.x
  s.y = map.y
  if (!f) s.hp = stats(s).hp
  s.steps = Math.max(8, s.steps)
  close()
  toast(loc() + (f ? ' • Lv ' + target(s) : ' • Rested'))
}
function bar(cur, max, cls = '') {
  return '<i class="bar ' + cls + '"><i style="width:' + Math.min(100, (cur / max) * 100) + '%"></i></i>'
}
const hp = (t) => icon('heart') + s.hp + '/' + t.hp
function render() {
  firstRoll(s, tips())
  save()
  if (s.battle) return battleView()
  if (s.voyage) return views.stageWin()
  if (s.sailing) return views.port()
  let t = stats(s)
  game.innerHTML =
    '<section class="console">' +
    '<div class="hud">' +
    icon(s.c) +
    '<div><strong>' +
    loc() +
    '</strong><div class="status">Lv ' +
    s.lv +
    '　' +
    hp(t) +
    '</div></div>' +
    mini('map', 'Area map', areaMap) +
    mini('settings', 'Settings', settings) +
    '</div>' +
    '<canvas id="world" aria-label="Walkable map"></canvas><div class="mission">' +
    objective(s) +
    '</div>' +
    '<div class="controls"><div class="pad">' +
    ['▲', '◀', '▶', '▼'].map((a, i) => '<button data-dir="' + i + '">' + a + '</button>').join('') +
    '</div>' +
    '<div class="action">' +
    btn('A', interact, 'primary') +
    '<small>Interact</small></div></div>' +
    '<nav>' +
    [
      ['bag', 'Pack', pack],
      ['star', 'Skills' + (s.points ? ' +' : ''), tree],
      ['book', 'Quests', journal],
      ['atlas', 'Atlas', atlas],
      ['die', 'Voyages', voyages],
    ]
      .map(([i, l, f]) => btn(icon(i) + l, f))
      .join('') +
    '</nav></section>'
  repaint()
  $('#world').onclick = (e) => walkTo(e)
}
function repaint() {
  let c = $('#world')
  if (c && playing && !s.battle) draw(c, s, map, tick, false, route)
}
setInterval(() => {
  if (!document.hidden && playing && !modal.innerHTML) {
    tick++
    repaint()
  }
}, 430)
function areaMap() {
  panel(
    loc(),
    '<canvas id="area"></canvas>' +
      tag(objective(s)) +
      '<p>Tap a destination to walk there. S • Sun, W • Wave, L • Leaf. Hearts heal. Stars hide treasure.</p>',
  )
  draw($('#area'), s, map, 0, true)
  $('#area').onclick = (e) => walkTo(e, true)
}
function walkTo(e, full = false) {
  const c = e.currentTarget,
    rect = c.getBoundingClientRect(),
    n = full ? map.size : 11
  let x = +c.dataset.x + Math.floor(((e.clientX - rect.left) / rect.width) * n),
    y = +c.dataset.y + Math.floor(((e.clientY - rect.top) / rect.height) * n)
  if (full) close()
  stop()
  if (s.x === x && s.y === y) return interact()
  route = path(map, s.x, s.y, x, y)
  if (!route.length) return toast('Pick an open tile')
  function next() {
    if (!route.length || s.battle || modal.innerHTML) return
    const [u, v] = route.shift()
    step(u, v, !route.length)
    if (route.length) timer = setTimeout(next, cfg.fast ? 66 : 125)
  }
  next()
}
function step(x, y, last) {
  if (!map.tiles[y]?.[x]) return
  s.x = x
  s.y = y
  repaint()
  const o = objectAt(s, map, x, y)
  if (last && o) {
    save()
    return interact(o)
  }
  if (s.f && --s.steps <= 0 && !o && !cleared(s)) {
    s.steps = 12 + Math.floor(Math.random() * 8) + (stats(s).boots ? 4 : 0) + (s.c === 2 ? 2 : 0)
    stop()
    encounter(s)
    render()
  }
  save()
}
function move(i) {
  if (!playing || s.sailing || s.battle || modal.innerHTML) return
  let [x, y] = [
    [0, -1],
    [-1, 0],
    [1, 0],
    [0, 1],
  ][i]
  step(s.x + x, s.y + y, false)
}
game.addEventListener('pointerdown', (e) => {
  let d = e.target.dataset.dir
  if (d == null) return
  e.preventDefault()
  stop()
  move(+d)
  hold = setInterval(() => move(+d), cfg.fast ? 106 : 175)
})
for (let k of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(k, () => clearInterval(hold))
window.addEventListener('keydown', (e) => {
  if (!playing || pendingWin || s.sailing || modal.innerHTML || s.battle) return
  let d = ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].indexOf(e.key)
  if (d >= 0) {
    e.preventDefault()
    stop()
    move(d)
  }
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault()
    interact()
  }
})
function interact(o) {
  stop()
  o ??= [
    [0, 0],
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ]
    .map(([x, y]) => objectAt(s, map, s.x + x, s.y + y))
    .find(Boolean)
  if (!o) return toast('Move next to a person or object')
  let { k, id } = o,
    z = zone(s),
    a = act()
  if (k === 'elder') {
    if (z.active) return talk(a.elder, [a.lore, objective(s)])
    return talk(
      a.elder,
      a.intro,
      () => {
        z.active = true
        close()
        ding()
      },
      'Accept quest',
    )
  }
  if (k === 'quest') return quest(id)
  if (k === 'shop') return shop()
  if (k === 'port') return atlas()
  if (k === 'exit' || k === 'side') {
    if (!s.f) {
      if (k === 'side') {
        if (!z.quests[2]) return toast('Speak to ' + a.npc[2].split(' •')[0] + ' first')
        return enter(s.r, Math.min(9, 7 + z.extra))
      }
      if (!z.active) return toast(objective(s))
      if (z.clear === 6) return atlas()
      return enter(s.r, z.clear + 1)
    }
    if (flag(s, 'trial') && !cleared(s)) return trial()
    if (!cleared(s)) return toast(objective(s))
    return enter(s.r, s.f === 6 || s.f === 9 ? 0 : s.f + 1)
  }
  if (k === 'chest' || k === 'secret') {
    mark(s, k, id)
    ding()
    let n = (s.r + 1) * 8 + 10
    s.gold += n
    let loot = n + ' gold'
    if (k === 'secret') {
      s.gems += 2
      loot += ' • 2 gems'
      loot += ' • ' + give(s, storyGoods[(s.r + s.f * 3) % storyGoods.length])
    } else if (id) {
      s.gems++
      loot += ' • 1 gem'
    } else {
      s.pots++
      loot += ' • 1 tonic'
    }
    save()
    return talk(k === 'chest' ? 'Treasure' : 'Hidden cache', [loot])
  }
  if (k === 'camp') {
    s.hp = stats(s).hp
    render()
    return panel(
      'Wayfarer’s camp',
      tag('Rested • Full life') +
        '<p>Practice against a local beast or return to the trail.</p>' +
        primary('Spar • Lv ' + target(s), () => {
          encounter(s)
          close()
        }) +
        btn('Break camp', close),
    )
  }
  if (k === 'tablet') {
    const index = [1, 3, 5].indexOf(s.f)
    let notes = [a.lore]
    if (index >= 0) {
      mark(s, 'letter')
      z.bond = [1, 3, 5].every((f) => z.flags[f + 'letter0'])
      notes = [letters[s.r][index + 1]]
      if (z.bond) notes.push('Bond with ' + a.guest + ' • Guest cooldown reduced by one turn.')
      save()
    }
    const extra = stats(s).lamp && !flag(s, 'insight')
    if (extra) {
      mark(s, 'insight')
      s.gems += 2
      save()
    }
    return talk(index < 0 ? 'Inscription' : letters[s.r][0], [
      ...notes,
      extra ? 'Your moth lantern uncovers a second inscription and two gems.' : objective(s),
    ])
  }
  if (k === 'boss' || k === 'elite') {
    return talk(
      k === 'elite' ? 'Sentinel' : s.f === 9 ? 'Vault guardian' : a.boss,
      [
        k === 'elite'
          ? 'A sentinel blocks the way. Brace for heavy hits.'
          : s.f === 9
            ? a.quests[2][1]
            : a.warning,
      ],
      () => {
        encounter(s, k, id)
        close()
      },
      'Fight',
    )
  }
  if (k === 'relic') {
    mark(s, k)
    z.relic = true
    save()
    return talk('Lost keepsake', [
      'You found the keepsake for ' + a.npc[0].split(' •')[0] + '. Return it in town.',
    ])
  }
  if (k === 'key') {
    mark(s, k, id)
    save()
    return flag(s, k, 1 - id) ? complete() : talk('First shard', ['The second shard is across the map.'])
  }
  if (k === 'riddle') {
    if (cleared(s)) return toast('The riddle is solved')
    let [text, ...answers] = riddles[s.r]
    return panel(
      'Carved in stone',
      '<p>' +
        text +
        '</p>' +
        sequence(s.r, s.f)
          .map((i) => btn(answers[i], () => (i ? toast('The stone remains cold') : complete())))
          .join(''),
    )
  }
  if (k === 'rune') {
    if (cleared(s)) return toast('Seal open')
    let n = flag(s, 'seq') || 0
    if (sequence(s.r, s.f)[n] !== id) {
      mark(s, 'seq', 0, 0)
      render()
      return toast('Sequence reset')
    }
    mark(s, 'seq', 0, n + 1)
    tone(72 + 3 * n, 0.18)
    if (n === 2) return complete()
    render()
  }
}
function complete() {
  const present = clearArea()
  ding()
  close()
  present()
}
// Apply the unlock now, even if the victory animation is still playing.
function clearArea() {
  if (trialFloors.includes(s.f) && !flag(s, 'solved')) {
    mark(s, 'trial')
    return trial
  }
  const z = zone(s),
    a = act(),
    f = s.f
  if (f > 6) z.extra = Math.max(z.extra, f - 6)
  else z.clear = Math.max(z.clear, f)
  if (f === 3) {
    z.guest = true
    recruit(s, s.r)
  }
  const level = gain(s, 30 + s.r * 14),
    msg =
      f === 3
        ? a.join + (s.party.includes(s.r) ? '' : ' Find me in Crew at the voyage port.')
        : f === 6
          ? a.end
          : f === 9
            ? 'The vault is safe. Report back to ' + a.npc[2].split(' •')[0] + '.'
            : f > 6
              ? 'The path deeper into the vault opens.'
              : a.lines[f - 1 - (f > 3 ? 1 : 0)]
  if (f === 6 && s.r < 7) s.zones[s.r + 1].open = true
  return () =>
    talk(
      f === 3 ? a.guest + ' joins you' : f === 6 ? a.title : 'Seal broken',
      [msg, ...(level ? [level] : [])],
      () => {
        if (f === 6 && s.r === 7) return ending()
        if (f === 6 || f === 9) return enter(s.r, 0)
        close()
      },
      f === 6 || f === 9 ? 'Continue' : 'Explore',
    )
}
function ending() {
  panel(
    'The final turn',
    '<p>Where should the people of Aurelia wake up?</p>' +
      ['Land on the sea', 'Ride the wind']
        .map((l, i) =>
          btn(l, () => {
            s.ending = i
            save()
            ding()
            talk(
              'Act I complete',
              [
                endings[i],
                s.wins +
                  ' victories • ' +
                  s.zones.flatMap((z) => z.quests).filter((i) => i === 2).length +
                  '/24 quests. You can return to every island.',
              ],
              () => enter(7, 0),
              'Free roam',
            )
          }),
        )
        .join(''),
    null,
  )
}
function quest(i) {
  let z = zone(s),
    a = act(),
    [name, pitch, done] = a.quests[i],
    who = a.npc[i]
  if (z.quests[i] === 2) return talk(who, [done])
  if (!z.quests[i])
    return talk(
      who,
      [name + ' • ' + pitch],
      () => {
        z.quests[i] = 1
        save()
        quest(i)
      },
      'Accept',
    )
  if (!ready(z, i, s.r))
    return talk(who, [pitch, i === 2 ? 'Take the blue gate on the east side of town.' : progress(s.r, i)])
  z.quests[i] = 2
  s.gold += 50 + s.r * 20
  s.gems += 3
  let level = gain(s, 85 + 32 * s.r)
  save()
  ding()
  talk(who, [done, 50 + s.r * 20 + ' gold • 3 gems • ' + (85 + 32 * s.r) + ' XP. ' + level])
}
function progress(r, i) {
  let a = story[r],
    z = s.zones[r]
  return z.quests[i] === 2
    ? 'Complete'
    : ready(z, i, r)
      ? 'Return to ' + a.npc[i].split(' •')[0]
      : [
          a.areas[1] + ' • Find the book',
          z.kills + '/' + a.hunt + ' victories',
          'East gate • ' + z.extra + '/3',
        ][i]
}
function journal() {
  const a = act(),
    z = zone(s)
  panel(
    'Quest log',
    btn('Manage crew', () => views.party()) +
      tag('Act I • Chapter ' + (s.r + 1) + '/8') +
      title(a.title) +
      '<p>' +
      objective(s) +
      '</p>' +
      (z.guest ? line(a.guest, a.skill) + '<p>' + a.effect + '</p>' : '') +
      tag('Side quests • ' + a.town) +
      a.quests
        .map(
          ([name, desc], i) =>
            '<div class="entry">' +
            line(name, z.quests[i] ? progress(s.r, i) : 'Available') +
            '<p>' +
            a.npc[i] +
            (z.quests[i] ? ' • ' + desc : '') +
            '</p></div>',
        )
        .join('') +
      tag(letters[s.r][0]) +
      line('Guest letters', z.bond ? 'Bond forged' : 'Find the stone tablets') +
      [1, 3, 5]
        .map((f, i) =>
          z.flags[f + 'letter0']
            ? btn(a.areas[f - 1] + ' ✓', () => talk(letters[s.r][0], [letters[s.r][i + 1]], journal))
            : line(a.areas[f - 1], 'Missing'),
        )
        .join('') +
      line('Secrets', Object.keys(z.flags).filter((k) => k.includes('secret')).length + '/9') +
      (s.ending != null ? '<p>' + endings[s.ending] + '</p>' : ''),
  )
}
function atlas() {
  panel(
    'Atlas',
    tag('Choose a region') +
      story
        .map((a, r) => {
          let z = s.zones[r],
            accessible = !r || z.open
          return btn(
            '<span>' +
              a.town +
              '<small>' +
              a.travel +
              ' • ' +
              z.clear +
              '/6 seals • ' +
              z.quests.filter((q) => q === 2).length +
              '/3 quests</small></span>' +
              (s.r === r ? '◆' : accessible ? '▸' : '—'),
            accessible ? () => travel(r) : null,
            'option',
          )
        })
        .join(''),
  )
}
function travel(r) {
  let z = s.zones[r],
    a = story[r]
  panel(
    a.town,
    primary(a.travel + ' • ' + a.town, () => enter(r, 0)) +
      a.areas
        .map((name, i) =>
          (i < 6 && z.active && i <= z.clear) || (i >= 6 && z.quests[2] && i <= 6 + z.extra)
            ? btn(name + '　' + ((i < 6 ? i < z.clear : i < 6 + z.extra) ? '✓' : '▸'), () => enter(r, i + 1))
            : '',
        )
        .join('') +
      '<p>Visiting town restores all life. Revisit any open gate here.</p>',
    atlas,
  )
}
function money() {
  return '<div class="funds">' + icon('gem') + s.gems + ' gems　' + icon('crown') + s.gold + ' gold</div>'
}
function shop() {
  let cost = costs[s.bag],
    buy = (price, fn) => {
      s.gold -= price
      fn()
      save()
      ding()
      shop()
    }
  panel(
    'Island outfitter',
    money() +
      (cost
        ? primary(
            'Expand to ' + bagSizes[s.bag + 1].join('×') + ' • ' + cost + 'g',
            s.gold >= cost ? () => buy(cost, () => s.bag++) : null,
          )
        : tag('Pack fully expanded')) +
      btn('Tonic • 8g', s.gold >= 8 ? () => buy(8, () => s.pots++) : null) +
      btn('Gem • 25g', s.gold >= 25 ? () => buy(25, () => s.gems++) : null) +
      tag('Local gear') +
      storyGoods
        .slice(0, 8 + (s.sailing && unlocked(s, s.world) ? s.world : s.r))
        .filter((id) => !s.items.find((it) => it.id === id))
        .map((id) => {
          let [label, , , , desc, img] = gear[id],
            p = 35 + storyGoods.indexOf(id) * 9
          return btn(
            icon(img) + '<span>' + label + ' • ' + p + 'g<small>' + desc + '</small></span>',
            s.gold >= p ? () => buy(p, () => give(s, id)) : null,
            'product',
          )
        })
        .join('') +
      line('Tonics', s.pots),
  )
}
let selected = 0,
  rotation = 0
function pack() {
  const found = s.voyage?.report?.relic
  select(
    found
      ? Math.max(
          0,
          s.items.findIndex((it) => it.id === found),
        )
      : 0,
  )
}
function select(i) {
  selected = i
  rotation = s.items[i].rot
  packing()
}
function packing() {
  const it = s.items[selected],
    id = it.id,
    [name, , attr, , desc] = gear[id],
    t = stats(s),
    [w, h] = bagSizes[s.bag],
    price = upgradeCost(s, it)
  function update() {
    if (markChart(s)) toast('The treasures align • Visit Home')
    s.hp = Math.min(s.hp, stats(s).hp)
    save()
    select(selected)
  }
  let board = ''
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let i = s.items.findIndex((j) => cells(j).some(([u, v]) => x === u && y === v)),
        hot = specials(s).some(([u, v]) => x === u && y === v)
      let occupied = i >= 0
      let piece = occupied ? s.items[i] : null
      let isFirst = occupied && cells(piece)[0].join() === x + ',' + y
      board += btn(
        isFirst ? icon(gear[piece.id][5]) : hot ? '✦' : '',
        () => {
          if (occupied && i !== selected && !valid(s, it, x, y, rotation)) return select(i)
          if (!valid(s, it, x, y, rotation)) return toast('No room here • Try rotating')
          Object.assign(it, { x, y, rot: rotation })
          update()
        },
        'cell ' +
          (occupied ? 'filled color' + (i % 6) : '') +
          (i === selected ? ' active' : '') +
          (hot ? ' hot' : ''),
        'aria-label="' + (occupied ? gear[piece.id][0] : 'Place') + ' ' + (x + 1) + ',' + (y + 1) + '"',
      )
    }
  let preview = shape(id, rotation)
    .map(([x, y]) => '<i style="left:' + x * 11 + 'px;top:' + y * 11 + 'px"></i>')
    .join('')
  const inventory = (reserve) =>
    s.items
      .map((j, i) =>
        j.x < 0 === reserve
          ? btn(
              icon(gear[j.id][5]),
              () => select(i),
              i === selected ? 'selected' : '',
              'aria-label="' + gear[j.id][0] + '"',
            )
          : '',
      )
      .join('')
  panel(
    'Backpack',
    money() +
      (s.party.includes(8) && s.wins % 4 === 1
        ? '<div class="asleep">' + icon('mochi') + ' Mochi is asleep in the pocket. <b>z Z</b></div>'
        : '') +
      (tips()
        ? '<small class="coach-note">Only packed gear changes your dice. Tap a piece to see its powers. Stow it to free up space.</small>'
        : '') +
      '<div class="stats">' +
      Object.entries(labels)
        .map(([k, l]) => '<div><b>' + t[k] + '</b>' + l + '</div>')
        .join('') +
      '</div>' +
      '<div class="grid" style="--w:' +
      w +
      '">' +
      board +
      '</div>' +
      '<div class="item"><div class="preview">' +
      preview +
      '</div><div><b>' +
      tiers[it.tier] +
      ' ' +
      (id === 'argument' && s.tide.vow === 'mercy' ? '✦ ' + name : name) +
      ' +' +
      it.lv +
      '</b>　+' +
      (t.bonus[id] || gearPower(it)) +
      ' ' +
      labels[attr] +
      '<small>' +
      (t.links[id] ? '✓ Linked • ' : '') +
      desc +
      '</small><small class="dice-rule">' +
      describe(gearRules[id]) +
      (legends[id]
        ? '</small><small>' +
          (it.use >= 12 ? 'Awakened ✓' : (it.use || 0) + '/12 wins') +
          ' • ' +
          (id === 'argument'
            ? (it.use >= 12 ? '+0.34' : '+0.22') + ' per charge'
            : id === 'glass'
              ? (it.use >= 12 ? '+3' : '+2') + ' per item'
              : (it.use >= 12 ? '23%' : '15%') + ' block') +
          (id === 'cup'
            ? (t.thirst ? ' • Thirst ✓' : '') + (t.cupGuard ? ' • Block ✓' : '')
            : ' • ' + (t[id + 'Count'] || 0) + ' aligned')
        : '') +
      '</small></div></div>' +
      row(
        btn('Rotate', () => {
          rotation = (rotation + 1) % 4
          packing()
        }),
        btn(
          'Stow',
          it.x >= 0
            ? () => {
                it.x = -1
                update()
              }
            : null,
        ),
        primary(
          it.lv === 5 ? 'Max' : icon('gem') + price + ' ↑',
          it.lv < 5 && s.gems >= price
            ? () => {
                upgrade(s, it)
                ding()
                update()
              }
            : null,
        ),
      ) +
      btn('Layouts & sets', () => views.harbor.layouts(() => select(selected))) +
      btn('Forge • ' + (fusionCost(it) ? it.copies + '/' + fusionCost(it) + ' copies' : 'Mythic'), () =>
        views.forge(it),
      ) +
      '<small>Pick gear, rotate, then tap its top-left position. Gold cells boost base stats by ' +
      (50 + (t.hot || 0)) +
      '%.' +
      (t.corners ? ' Diagonal links active.' : '') +
      (t.seams ? ' Opposite edges connect.' : '') +
      (t.linkDamage ? ' +' + t.linkDamage + '% damage from links.' : '') +
      '</small>' +
      tag('Packed') +
      '<div class="tray">' +
      inventory(false) +
      '</div>' +
      tag('Reserve • inactive') +
      '<div class="tray">' +
      (inventory(true) || 'Empty') +
      '</div>' +
      (s.voyage
        ? ''
        : btn('Visit outfitter', () => {
            if (!s.sailing) enter(s.r, 0)
            shop()
          })),
    close,
    'packing' + (s.tide.vow === 'mercy' ? ' blooming' : ''),
  )
}
function tree(trial = false) {
  const state = trial ? { perks: [], points: 45 } : s
  showTree(state, {
    btn,
    primary,
    panel,
    close,
    ding,
    trial,
    tips: tips(),
    save: () => {
      if (trial) return
      s.hp = Math.min(s.hp, stats(s).hp)
      save()
    },
  })
}
function retreat() {
  s.battle = null
  close()
  toast('Withdrew safely')
}
const views = voyageView({
  state: () => s,
  explore,
  tips,
  toggleTips,
  toast,
  btn,
  primary,
  mini,
  panel,
  close,
  hide,
  ding,
  tone,
  quickFX: () => !!cfg.quickFX,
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
  home,
})
function battleView() {
  const b = s.battle,
    t = stats(s)
  views.battle()
  if (!s.hp) {
    panel(
      'Fallen',
      '<p>You keep your gear and rewards. Retry this fight at full life with your supplies restored.</p>' +
        (tips() && s.voyage
          ? '<small>' +
            (b.kind === 'boss'
              ? 'Try Guard before a big hit. It also restores focus for ' + classes[s.c][2] + '.'
              : 'Running low on life? Open Arts & tonics for a healing tonic.') +
            '</small>'
          : '') +
        primary('Retry battle', () => {
          s.hp = stats({ ...s, battle: null }).hp
          s.pots = b.startPots ?? s.pots
          if (s.voyage) s.voyage.retries = (s.voyage.retries || 0) + 1
          encounter(s, b.kind, b.id)
          close()
        }) +
        btn('Save & return to title', home) +
        (s.voyage
          ? btn('End voyage & keep loot', views.leave)
          : btn('Rest & regroup', () => {
              s.battle = null
              s.hp = t.hp
              s.pots = b.startPots ?? s.pots
              close()
            })),
      null,
    )
  }
}
function fight(key) {
  const b = s.battle
  const before = {
    enemy: $('.enemy-life .bar i').style.width,
    player: $('.player-life .bar i').style.width,
  }
  b.startPots ??= s.pots
  if (!turn(s, key)) return
  b.fx.fast = !!cfg.quickFX
  if (b.hp) {
    if (b.fx.rare && !cfg.quickFX) scoreMusic.stinger(1200)
    render()
    impact($('.arena'), b, tone, before)
    return
  }

  // Keep the live battlefield in place, but bank everything before the pause.
  // A reload during the last hit must resume at the already rolled rewards.
  const delay = victoryTime(b)
  let prizes, present
  if (delay) views.finalVitals()
  if (s.voyage) finishStage(s)
  else {
    prizes = reward(s)
    if (b.kind === 'boss' || (b.kind === 'elite' && (s.f === 1 || flag(s, 'elite', 1 - b.id))))
      present = clearArea()
  }
  save()
  function reveal() {
    pendingWin = null
    close()
    present?.()
    if (prizes) toast(prizes.join(' • '))
    if (delay && !document.hidden) {
      $('.win-heading')?.animate?.(
        [
          { transform: 'translateY(6px)', opacity: 0.5 },
          { transform: 'translateY(-2px)' },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 240, easing: 'steps(5)' },
      )
    }
    prune()
  }
  const fanfare = () => {
    if (!document.hidden) ding(b.kind === 'boss')
  }
  if (!delay) {
    fanfare()
    return reveal()
  }
  game.inert = true
  scoreMusic.stinger(delay)
  // Begin the victory phrase during the celebration and resolve it on the reward screen.
  const music = setTimeout(fanfare, delay - (b.kind === 'boss' ? 550 : 275))
  const timeout = setTimeout(reveal, delay)
  pendingWin = () => {
    clearTimeout(music)
    clearTimeout(timeout)
    reveal()
  }
  impact($('.arena'), b, tone, before)
}
window.addEventListener('pagehide', save)
setInterval(save, 9000)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pendingWin?.()
    stop()
    save()
  }
})
home()
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.search.includes('offline'))) {
  let reload = false,
    initial = !!navigator.serviceWorker.controller
  function applyRelease() {
    if (pendingWin || modal.innerHTML || route.length || document.hidden) {
      setTimeout(applyRelease, 1000)
      return
    }
    save()
    try {
      sessionStorage.setItem('skybound.dawn.resume', playing ? 'yes' : 'no')
    } catch {}
    location.reload()
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reload || !navigator.serviceWorker.controller) return
    if (!initial) {
      initial = true
      return
    }
    reload = true
    applyRelease()
  })
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then((reg) => {
      const update = () => {
        if (!document.hidden) reg.update().catch(() => {})
      }
      document.addEventListener('visibilitychange', update)
      setInterval(update, 900000)
    })
    .catch(() => toast('Offline mode unavailable'))
  try {
    if (sessionStorage.getItem('skybound.dawn.resume') === 'yes' && s) resume()
    sessionStorage.removeItem('skybound.dawn.resume')
  } catch {}
}
function openPlanner() {
  pendingWin?.()
  if (location.hash === '#voyages') {
    history.replaceState(null, '', location.pathname + location.search)
    return voyages()
  }
  if (location.hash !== '#skills') return
  history.replaceState(null, '', location.pathname + location.search)
  tree(true)
}
window.addEventListener('hashchange', openPlanner)
openPlanner()
function trial(restart = false) {
  const puzzle = challenge(s.r, s.f, restart ? null : flag(s, 'board'))
  function update() {
    const { name, rules, status, tiles, cols, done, log, tip } = puzzle.view()
    if (done) {
      mark(s, 'board', 0, null)
      mark(s, 'solved')
      s.gems += 2
      toast('Gate opened • +2 gems')
      return complete()
    }
    mark(s, 'board', 0, puzzle.snapshot())
    save()
    const tile = (t, i) =>
      btn(
        typeof t.symbol === 'string' && /^[a-z]/.test(t.symbol) ? icon(t.symbol) : t.symbol,
        t.disabled
          ? null
          : () => {
              puzzle.press(i)
              update()
            },
        (t.lit ? 'primary ' : '') + (t.hint ? 'hint' : ''),
        'aria-label="Tile ' + (i + 1) + '"',
      )
    panel(
      name,
      '<p>' +
        rules +
        '</p>' +
        tag(tip || status) +
        '<div class="puzzle" style="--cols:' +
        cols +
        '">' +
        tiles.map(tile).join('') +
        '</div>' +
        row(
          btn('Restart', () => trial(true)),
          btn('Hint', () => {
            puzzle.assist()
            update()
          }),
        ) +
        log.map((l) => '<small>' + l + '</small>').join('') +
        btn('Leave • Resume at north gate', close) +
        btn('Save & return to title', home),
      close,
    )
  }
  update()
}
