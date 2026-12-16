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
  biome,
} from './world.js'
import {
  classes,
  gear,
  goods,
  labels,
  bagSizes,
  costs,
  specials,
  valid,
  cells,
  shape,
  give,
  newGame,
  nodes,
  branches,
  stats,
  need,
  gain,
  target,
  encounter,
  actions,
  turn,
  intent,
  reward,
} from './engine.js'
import { icon, logo, canvas, beasts, draw, objectAt } from './art.js'
const $ = (q) => document.querySelector(q),
  game = $('#game'),
  modal = $('#modal'),
  notice = $('#notice')
const slot = 'skybound.act1',
  prefs = 'skybound.prefs'
function load(k) {
  try {
    return JSON.parse(localStorage.getItem(k))
  } catch {
    return null
  }
}
let s = load(slot),
  cfg = load(prefs) || { sound: true, music: false, fast: false },
  playing = false,
  map,
  tick = 0,
  route = [],
  timer,
  hold,
  toastTimer,
  audio,
  beat = 0,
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
  } catch {
    toast('Storage unavailable • Save at risk')
  }
}
function tone(n = 72, d = 0.06, g = 0.035, kind = 'square') {
  if (!cfg.sound) return
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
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
setInterval(() => {
  if (!cfg.music || !audio || document.hidden) return
  const battle = playing && s.battle,
    chord = (battle ? [45, 41, 43, 40] : [48, 43, 45, 41])[Math.floor(beat / 8) % 4]
  if (beat % 4 === 0) tone(chord, 0.75, 0.04, 'triangle')
  tone(
    chord + (battle ? [12, 19, 24, 19, 15, 22, 24, 27] : [12, 19, 24, 28, 31, 28, 24, 19])[beat % 8],
    0.28,
    0.014,
    'triangle',
  )
  beat++
}, 205)
function ding() {
  ;[72, 76, 79, 84].forEach((n, i) => setTimeout(() => tone(n, 0.22), i * 95))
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
  if (!el || el.disabled) return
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
function close() {
  modal.innerHTML = ''
  game.inert = false
  stop()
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
function home() {
  save()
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
      ? primary(icon('play') + 'Continue', resume) + btn(icon('star') + 'New Game', choose)
      : primary(icon('play') + 'New Game', choose)) +
    btn(icon('book') + 'How to Play', () => help()) +
    '</div>'
}
function settings() {
  const option = (k, l) =>
    btn(
      l + ' <b>' + (cfg[k] ? 'On' : 'Off') + '</b>',
      () => {
        cfg[k] = !cfg[k]
        storePrefs()
        if (k === 'sound' && cfg[k]) tone()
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
      btn('How to Play', () => help(settings)) +
      (playing ? btn('Save & return to title', home) : '') +
      '<p>Autosaves on this device. On iPhone, open in Safari and use Share → Add to Home Screen. Start your adventure from the installed app to keep one save.</p>' +
      (s
        ? tag(classes[s.c][0] + ' • Lv ' + s.lv + ' • ' + loc() + ' • ' + Math.floor(s.seconds / 60) + ' min')
        : ''),
  )
}
function help(back = close) {
  panel(
    'How to Play',
    tag('Explore') +
      '<p>Tap a tile to walk. Tap a person or object to approach and interact. Or hold the D-pad and press A on or beside a target. Tap the map button to see the whole area and plot a route.</p>' +
      tag('Follow the gold arrow') +
      '<p>Talk to the keeper in town. Blue marks offer side quests. Take the north gate for the story or the east gate for a side expedition. Use Atlas to return to a discovered area. Towns restore life.</p>' +
      tag('Watch their intent') +
      '<p>Attacks restore 1 focus (FP). Guard big hits to block 80% and restore 3 FP. Use magic against Shell. Guests join halfway through each region. Retreat or retry freely.</p>' +
      tag('Pack for power') +
      '<p>Only packed items grant bonuses. Tap gear, rotate, then tap the top left of its new space. Touch matching edges for links. Gold cells add 50% of base power. Spend gems on gear and gold at shops.</p>' +
      tag('Grow & discover') +
      '<p>Spend points on the six branches. Learn both paths to a diamond for a shared power. Pack the lens to spot secret stars. Press A on hearts to rest or train. Read the tablets listed in Quests to strengthen your guest.</p>' +
      primary('Got it', back),
    back,
  )
}
let chosen = 0
function choose() {
  panel(
    'Choose a class',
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
          ),
        )
        .join('') +
      '</div>' +
      tag(classes[chosen][2] + ' • ' + gear[classes[chosen][4]][0]) +
      '<p>' +
      classes[chosen][3] +
      '</p>' +
      primary('Begin adventure', () =>
        s
          ? panel(
              'Replace save?',
              '<p>This replaces your level ' +
                s.lv +
                ' ' +
                classes[s.c][0] +
                ' in ' +
                loc() +
                '.</p>' +
                row(btn('Cancel', choose), primary('Replace', start)),
              choose,
            )
          : start(),
      ),
  )
}
function start() {
  s = newGame(chosen)
  resume()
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
function resume() {
  stamp = Date.now()
  playing = true
  document.body.className = 'play'
  map = mapFor(s.r, s.f)
  close()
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
  save()
  if (s.battle) return battleView()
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
  if (!playing || s.battle || modal.innerHTML) return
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
  if (!playing || modal.innerHTML || s.battle) return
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
      loot += ' • ' + give(s, goods[(s.r + s.f * 3) % goods.length])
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
  if (trialFloors.includes(s.f) && !flag(s, 'solved')) {
    mark(s, 'trial')
    close()
    return trial()
  }
  const z = zone(s),
    a = act(),
    f = s.f
  if (f > 6) z.extra = Math.max(z.extra, f - 6)
  else z.clear = Math.max(z.clear, f)
  if (f === 3) z.guest = true
  const level = gain(s, 30 + s.r * 14),
    msg =
      f === 3
        ? a.join
        : f === 6
          ? a.end
          : f === 9
            ? 'The vault is safe. Report back to ' + a.npc[2].split(' •')[0] + '.'
            : f > 6
              ? 'The path deeper into the vault opens.'
              : a.lines[f - 1 - (f > 3 ? 1 : 0)]
  if (f === 6 && s.r < 7) s.zones[s.r + 1].open = true
  save()
  ding()
  close()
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
      goods
        .slice(0, 8 + s.r)
        .filter((id) => !s.items.find((it) => it.id === id))
        .map((id) => {
          let [label, , , , desc, img] = gear[id],
            p = 35 + goods.indexOf(id) * 9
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
  select(0)
}
function select(i) {
  selected = i
  rotation = s.items[i].rot
  packing()
}
function packing() {
  const it = s.items[selected],
    id = it.id,
    [name, , attr, val, desc, img] = gear[id],
    t = stats(s),
    [w, h] = bagSizes[s.bag],
    price = it.lv + 1
  function update() {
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
      name +
      ' +' +
      it.lv +
      '</b>　+' +
      (t.bonus[id] || Math.ceil(val * (1 + it.lv * 0.5))) +
      ' ' +
      labels[attr] +
      '<small>' +
      (t.links[id] ? '✓ Linked • ' : '') +
      desc +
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
                it.lv++
                s.gems -= price
                ding()
                update()
              }
            : null,
        ),
      ) +
      '<small>Pick gear, rotate, then tap its top-left position. Gold cells boost base stats by 50%.</small>' +
      tag('Packed') +
      '<div class="tray">' +
      inventory(false) +
      '</div>' +
      tag('Reserve • inactive') +
      '<div class="tray">' +
      (inventory(true) || 'Empty') +
      '</div>' +
      btn('Visit outfitter', () => {
        enter(s.r, 0)
        shop()
      }),
    close,
    'packing',
  )
}
let focusNode = 0
function skillList() {
  panel(
    'Skill paths',
    branches
      .map(
        (name, i) =>
          tag(name) +
          nodes
            .map((n, j) =>
              n.i === i
                ? btn(
                    '<span>' +
                      n.name +
                      '<small>' +
                      n.info +
                      '</small></span>' +
                      (s.perks.includes(n.id) ? '✓' : '▸'),
                    () => {
                      focusNode = j
                      tree()
                    },
                    'option',
                  )
                : '',
            )
            .join(''),
      )
      .join(''),
    tree,
  )
}
function tree() {
  const known = (id) => s.perks.includes(id),
    avail = (n) => n.req.every(known),
    node = nodes[focusNode]
  function coord(n) {
    if (!n) return [180, 180]
    let a = ((n.i + (n.bond ? 0.5 : 0)) * Math.PI) / 3 - Math.PI / 2,
      r = n.d * 26 + (n.bond ? 9 : 4)
    return [180 + r * Math.cos(a), 180 + r * Math.sin(a)]
  }
  let lines = '',
    buttons = ''
  nodes.forEach((n, i) => {
    let [x, y] = coord(n)
    for (let req of n.req.length ? n.req : [null]) {
      let [u, v] = coord(nodes.find((m) => m.id === req))
      lines +=
        '<line x1="' +
        x +
        '" y1="' +
        y +
        '" x2="' +
        u +
        '" y2="' +
        v +
        '" stroke="' +
        (known(n.id) ? '#ffd458' : avail(n) ? '#a9e0ff' : '#43608b') +
        '" stroke-width="2"/>'
    }
    buttons += btn(
      n.bond ? '◆' : n.d === 1 ? branches[n.i][0] : n.d,
      () => {
        focusNode = i
        tree()
      },
      'node ' + (known(n.id) ? 'learned' : avail(n) ? 'available' : '') + (i === focusNode ? ' focus' : ''),
      'style="left:' + x / 3.6 + '%;top:' + y / 3.6 + '%" aria-label="' + n.name + '"',
    )
  })
  panel(
    'Star tree',
    line('Level ' + s.lv + ' • ' + s.xp + '/' + need(s) + ' XP', s.points + ' points') +
      bar(s.xp, need(s)) +
      '<div class="tree"><svg viewBox="0 0 360 360">' +
      lines +
      '</svg>' +
      icon('star') +
      buttons +
      '</div>' +
      tag(node.name) +
      '<p>' +
      node.info +
      '</p>' +
      (known(node.id)
        ? tag('Learned')
        : avail(node)
          ? primary(
              'Learn • 1 point',
              s.points
                ? () => {
                    s.perks.push(node.id)
                    save()
                    ding()
                    tree()
                  }
                : null,
            )
          : '<p>Requires ' +
            node.req
              .filter((k) => !known(k))
              .map((k) => nodes.find((n) => n.id === k).name)
              .join(' + ') +
            '</p>') +
      btn('Browse skill paths', skillList) +
      '<small>Follow the six paths outward. Diamonds combine adjacent skills. Each level grants a point.</small>' +
      (s.perks.length
        ? btn('Redistribute points', () =>
            panel(
              'Reset skills?',
              primary('Refund ' + s.perks.length + ' points', () => {
                s.points += s.perks.length
                s.perks = []
                s.hp = Math.min(s.hp, stats(s).hp)
                save()
                tree()
              }),
              tree,
            ),
          )
        : ''),
  )
}
function battleView() {
  const b = s.battle,
    t = stats(s),
    e = intent(s),
    guest = zone(s).guest
  const stage = biome(s.r, s.f)
  game.innerHTML =
    '<section class="console fight">' +
    line(
      b.name + (b.kind === 'boss' && b.hp <= b.max / 2 ? ' • Fury' : ''),
      b.hp + '/' + b.max + '　Lv ' + b.l,
    ) +
    bar(b.hp, b.max, 'enemy') +
    '<div class="arena ' +
    stage +
    '"><canvas id="monster" width="160" height="160"></canvas>' +
    icon(s.c) +
    (guest ? icon((s.r + 1) % 4) : '') +
    '</div>' +
    '<div class="intent">' +
    (b.hp ? e.name + ' • ' + e.damage + ' damage' : 'Victory!') +
    '</div><div class="log">' +
    b.log +
    '</div>' +
    line(classes[s.c][0] + (b.charge ? ' ★' : ''), hp(t) + '　' + b.fp + '/' + t.fp + ' FP') +
    bar(s.hp, t.hp) +
    (guest ? '<small>' + act().guest + ' • ' + act().effect + '</small>' : '') +
    '<div class="moves">' +
    actions(s)
      .map(([key, label, cost, desc]) =>
        btn(
          '<span>' + label + (cost ? ' · ' + cost : '') + '<small>' + desc + '</small></span>',
          cost > b.fp || (key === 'guest' && b.cd) || (key === 'pot' && !s.pots) ? null : () => fight(key),
          key === 'attack' ? 'primary' : '',
        ),
      )
      .join('') +
    '</div>' +
    btn(
      b.kind === 'wild' ? 'Flee' : 'Withdraw',
      () => {
        s.battle = null
        close()
        toast('Withdrew safely')
      },
      'flee',
    ) +
    '</section>'
  let c = $('#monster')
  function show() {
    if (beasts.length) c.getContext('2d').drawImage(beasts[b.sprite], 0, 0, 160, 160)
    else if (c.isConnected) setTimeout(show, 150)
  }
  show()
  if (!s.hp) {
    panel(
      'Fallen',
      '<p>No gear or progress lost. Retry at full life with your battle supplies restored.</p>' +
        primary('Retry battle', () => {
          s.hp = t.hp
          s.pots = b.startPots ?? s.pots
          encounter(s, b.kind, b.id)
          close()
        }) +
        btn('Rest & regroup', () => {
          s.battle = null
          s.hp = t.hp
          s.pots = b.startPots ?? s.pots
          close()
        }),
      null,
    )
  }
}
function fight(key) {
  const b = s.battle
  b.startPots ??= s.pots
  if (!turn(s, key)) return
  tone(key === 'guard' ? 54 : 42, 0.18, 0.06, 'triangle')
  if (b.hp) {
    render()
    const damage = b.log.match(/Dealt (\d+)/)
    $('.arena').classList.add(damage ? 'hit' : 'guard')
    if (damage) $('.arena').insertAdjacentHTML('beforeend', '<em>−' + damage[1] + '</em>')
    return
  }
  const prizes = reward(s),
    next = b.kind === 'boss' || (b.kind === 'elite' && (s.f === 1 || flag(s, 'elite', 1 - b.id)))
  ding()
  if (next) {
    complete()
    toast(prizes.join(' • '))
    return
  }
  close()
  toast(prizes.join(' • '))
}
window.addEventListener('pagehide', save)
setInterval(save, 9000)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stop()
    save()
  }
})
home()
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.search.includes('offline'))) {
  let reload = false,
    initial = !!navigator.serviceWorker.controller
  function applyRelease() {
    if (modal.innerHTML || route.length || document.hidden) {
      setTimeout(applyRelease, 1000)
      return
    }
    save()
    try {
      sessionStorage.setItem('skyResume', playing ? 'yes' : 'no')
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
    if (sessionStorage.getItem('skyResume') === 'yes' && s) resume()
    sessionStorage.removeItem('skyResume')
  } catch {}
}
function trial() {
  const puzzle = challenge(s.r, s.f)
  function update() {
    const { name, rules, status, tiles, cols, done, log, tip } = puzzle.view()
    if (done) {
      mark(s, 'solved')
      s.gems += 2
      toast('Gate opened • +2 gems')
      return complete()
    }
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
          btn('Restart', trial),
          btn('Hint', () => {
            puzzle.assist()
            update()
          }),
        ) +
        log.map((l) => '<small>' + l + '</small>').join('') +
        btn('Leave • Retry at north gate', close),
      close,
    )
  }
  update()
}
