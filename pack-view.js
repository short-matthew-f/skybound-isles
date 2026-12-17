import { icon } from './art.js'
import { describe, diceKit, gearRules, rules } from './dice.js'
import { relicById } from './relics.js'
import { legends, markChart } from './tides.js'
import {
  bagSizes,
  cells,
  fusionCost,
  gear,
  gearPower,
  labels,
  shape,
  specials,
  stats,
  tiers,
  upgrade,
  upgradeCost,
  valid,
} from './engine.js'
import { findFit, spaces, targets, withPosition } from './packing.js'

const name = (it) => gear[it.id][0]
const art = (it) => icon(gear[it.id][5])
const power = (it) => rules[gearRules[it.id]][0]
const signed = (n) => (n > 0 ? '+' + n : String(n))
const coord = (x, y) => x + ',' + y
const label = (text) => 'aria-label="' + text + '"'
const note = (text) => '<small>' + text + '</small>'
const statNames = { atk: 'Attack', mag: 'Magic', def: 'Armor', hp: 'Life', crit: 'Crit', fp: 'Focus' }
const shortName = (it) => name(it) + (it.lv ? ' +' + it.lv : '')
const atGold = (s, it) => specials(s).some(([x, y]) => cells(it).some(([u, v]) => x === u && y === v))

// Position the art over the entire footprint, independent of which tile the
// player grabs. Irregular pieces use the occupied cell nearest their center.
function emblem(it) {
  const p = shape(it.id, it.rot)
  const w = 1 + Math.max(...p.map(([x]) => x)),
    h = 1 + Math.max(...p.map(([, y]) => y))
  let x = (w - 1) / 2,
    y = (h - 1) / 2
  if (w * h !== p.length) {
    const distance = ([u, v]) => Math.hypot(u - x, v - y)
    ;[x, y] = p.sort((a, b) => distance(a) - distance(b))[0]
  }
  const size = w === 2 && h === 2 && p.length === 4 ? 1.18 : 0.72
  return (
    '<span class="piece-art" data-art="' +
    it.id +
    '" style="--x:' +
    (x + it.x + 0.5) +
    ';--y:' +
    (y + it.y + 0.5) +
    ';--size:' +
    size +
    '">' +
    art(it) +
    '</span>'
  )
}

// The inspector gives the short version. The expanded card always uses
// the full descriptions shared with the dice guide and combat system.
const briefRules = {
  flip: 'Opposite die face',
  double: 'Double up to 6',
  mirror: 'Copy die on right',
  bloom: 'Set to 2 • Heal 3% per 2',
  guard: 'Each 1 blocks 16%',
  drain: 'Matches heal 5%',
  fours: 'Each 4 blocks 10%',
  fang: '+18% damage per 5',
  focus: '+1 FP per 3',
  ward: 'Matches block 18%',
  run: '3 in a row, +45% dmg',
  echo: '+1 die on turn 1 (max 6)',
  split: 'Turn a 6 into two 3s',
  spin: 'Add 2 • Wrap past 6',
  ebb: 'Subtract 2 • Wrap below 1',
  left: 'Copy die on left',
  cinders: '1 and 6 • +45% damage',
  shower: '3 in a row, block 24%',
  gears: '2 pairs, +40%, +2 FP',
  glide: 'All different • 20% block',
  moon: '21 pips, +100% & heal',
  chase: '+9% dmg per reroll',
  pair: 'Matches deal +25%',
  wrath: 'Spend charges on 6',
  rewind: 'Undo 1 turn per fight',
  thirst: 'Near a weapon, heals hit',
}
const briefEffects = {
  boots: 'Fewer battles on foot',
  lens: 'Reveals hidden caches',
  ring: 'Next to blade • Drain 10%',
  lamp: 'Near staff • Guard for +1 FP',
  wave: 'Tsunami • 3× magic for 4 FP',
  argument: 'Reroll below 6 to charge',
  glass: 'Share columns for magic',
  cup: 'Next to armor • Gain block',
}
function effect(it, t) {
  const id = it.id,
    relic = relicById[id]
  if (relic) return (t.links[id] ? '✓ ' : '') + gear[relic.link][0] + ' • ' + rules[relic.linked][0]
  const summary = briefEffects[id] || gear[id][4]
  if (t.links[id]) return '✓ ' + gear[t.links[id]][0] + ' • ' + summary.split(' • ').at(-1)
  return summary
}
function silhouette(id, rot) {
  const p = shape(id, rot)
  const w = 1 + Math.max(...p.map(([x]) => x)),
    h = 1 + Math.max(...p.map(([, y]) => y))
  return (
    '<span class="footprint" aria-hidden="true" style="--cols:' +
    w +
    ';--rows:' +
    h +
    '">' +
    p.map(([x, y]) => '<i style="grid-area:' + (y + 1) + '/' + (x + 1) + '"></i>').join('') +
    '</span>'
  )
}
function metrics(s) {
  const t = stats(s)
  return {
    t,
    kit: diceKit(s, t),
    free: bagSizes[s.bag].reduce((a, b) => a * b) - s.items.flatMap(cells).length,
  }
}
function summary({ t, kit, free }, base) {
  const values = Object.entries(statNames)
    .map(([k, l]) => {
      const delta = t[k] - base.t[k]
      return (
        '<span class="' +
        (delta > 0 ? 'gain' : delta < 0 ? 'loss' : '') +
        '"><b>' +
        t[k] +
        (k === 'crit' ? '%' : '') +
        '</b>' +
        l +
        '</span>'
      )
    })
    .join('')
  return (
    '<span class="pack-stats">' +
    values +
    '</span><span class="pack-totals">' +
    free +
    ' free\u2003<span>✦ +' +
    (50 + (t.hot || 0)) +
    '%</span>\u2003' +
    kit.links +
    ' link' +
    (kit.links === 1 ? '' : 's') +
    '\u2003' +
    kit.changes +
    ' edit' +
    (kit.changes === 1 ? '' : 's') +
    ' ›</span>'
  )
}
function difference(base, next) {
  const parts = []
  for (const [k, title] of Object.entries(statNames)) {
    const n = next.t[k] - base.t[k]
    if (n) parts.push(signed(n) + (k === 'crit' ? '%' : '') + ' ' + title)
  }
  for (const [k, title] of [
    ['links', 'link'],
    ['changes', 'edit'],
    ['rolls', 'reroll'],
  ]) {
    const n = next.kit[k] - base.kit[k]
    if (n) parts.push(signed(n) + ' ' + title + (Math.abs(n) === 1 ? '' : 's'))
  }
  const text = parts.join(' • ')
  return text.length > 36 ? parts.slice(0, 2).join(' • ') + ' +' + (parts.length - 2) + ' more' : text
}

// One editor session. Only placements are undoable. Never roll back a gem
// purchase, a fusion, a discovered secret or an item added by the outfitter.
export function showPack(s, ui) {
  const { btn, panel, close, save, tag, line, tone, ding, toast } = ui
  const history = []
  let selected =
    s.items.find((it) => it.id === s.voyage?.report?.relic)?.id ||
    s.items.find((it) => it.x >= 0)?.id ||
    s.items[0].id
  const item = () => s.items.find((it) => it.id === selected)
  let rot = item().rot,
    preview = null
  const take = () => ({ hp: s.hp, selected, items: s.items.map(({ id, x, y, rot }) => ({ id, x, y, rot })) })
  const remember = (before) => {
    history.push(before)
    if (history.length > 40) history.shift()
  }
  function choose(id, feedback = '') {
    selected = id
    preview = null
    rot = item().rot
    render(feedback)
  }
  function undo() {
    if (preview || rot !== item().rot) return choose(selected)
    const last = history.pop()
    if (!last) return
    for (const pos of last.items)
      Object.assign(
        s.items.find((it) => it.id === pos.id),
        pos,
      )
    s.hp = Math.min(last.hp, stats(s).hp)
    save()
    choose(last.selected, 'Move undone')
  }
  function place(it, pos) {
    if (s.battle || (pos.x >= 0 && !valid(s, it, pos.x, pos.y, pos.rot)))
      return choose(it.id, 'Blocked • Pick a free space')
    if (it.x === pos.x && it.y === pos.y && it.rot === pos.rot) return choose(it.id)
    const base = metrics(s)
    remember({ ...take(), selected: it.id })
    Object.assign(it, pos)
    const next = metrics(s)
    if (markChart(s)) toast('The treasures align • Visit Home')
    s.hp = Math.min(s.hp, next.t.hp)
    save()
    tone(it.x < 0 ? 55 : 79, 0.15, 0.04, 'triangle')
    if (next.kit.links > base.kit.links) tone(86, 0.3, 0.05, 'triangle')
    const changes = difference(base, next)
    choose(it.id, changes || (it.x < 0 ? 'Stowed in reserve' : 'Placed'))
    if (it.x >= 0) document.querySelector('.piece-art[data-art="' + it.id + '"]')?.classList.add('landed')
  }
  function layouts() {
    const before = take()
    ui.layouts(() => {
      if (
        before.items.some(({ id, x, y, rot }) => {
          const it = s.items.find((j) => j.id === id)
          return it.x !== x || it.y !== y || it.rot !== rot
        })
      )
        remember(before)
      choose(selected)
    })
  }
  function showPosition(pos) {
    rot = pos.rot
    preview = pos
    render()
  }
  function rotate(options) {
    const next = options[(rot + 1) % options.length]
    rot = next.rot
    const origin = preview || item()
    preview = null
    if (origin.x >= 0 && next.places.length) {
      const distance = (pos) => Math.abs(pos.x - origin.x) + Math.abs(pos.y - origin.y)
      preview = next.places.sort((a, b) => distance(a) - distance(b))[0]
    }
    render(next.places.length ? '' : 'No space this way • Rotate or stow gear')
  }
  function forge() {
    ui.forge(item(), (chosen) => (chosen.id === selected ? render() : choose(chosen.id)))
  }
  function upgradeItem() {
    const it = item(),
      price = upgradeCost(s, it)
    const next = { ...it, lv: it.lv + 1 }
    const amount = (j) => gearPower(j, atGold(s, it) ? 0.5 + (stats(s).hot || 0) / 100 : 0)
    const back = () => render()
    panel(
      'Upgrade gear',
      '<div class="gear-hero">' +
        art(it) +
        shortName(it) +
        '</div>' +
        line(labels[gear[it.id][2]], '+' + amount(it) + ' → +' + amount(next)) +
        line('Gems', s.gems + ' → ' + (s.gems - price)) +
        btn(
          'Spend ' + price + (price === 1 ? ' gem' : ' gems'),
          () => {
            if (upgrade(s, it)) {
              save()
              ding()
              render('Upgraded • ' + shortName(it))
            }
          },
          'primary',
        ) +
        btn('Cancel', back),
      back,
    )
  }

  function details() {
    const it = item(),
      { id } = it,
      t = stats(preview ? withPosition(s, it, preview) : s),
      cost = fusionCost(it)
    const back = () => render()
    panel(
      name(it),
      '<div class="gear-hero">' +
        art(it) +
        tiers[it.tier] +
        ' +' +
        it.lv +
        ' • ' +
        (preview ? 'Preview' : it.x < 0 ? 'Reserve' : 'Packed') +
        '</div>' +
        line('Base ' + labels[gear[id][2]], '+' + gearPower(it)) +
        (atGold(s, preview ? { ...it, ...preview } : it)
          ? line('Gold square', '+' + (t.bonus[id] - gearPower(it)))
          : '') +
        tag('Dice power') +
        '<p>' +
        describe(gearRules[id]) +
        '</p>' +
        tag(t.links[id] ? '✓ Linked to ' + gear[t.links[id]][0] : 'Gear effect') +
        '<p>' +
        gear[id][4] +
        '</p>' +
        Object.entries(t.links)
          .filter(([, to]) => to === id)
          .map(([from]) => note('✓ Powers ' + gear[from][0] + ' • ' + gear[from][4]))
          .join('') +
        (legends[id]
          ? note(
              (it.use >= 12 ? 'Awakened ✓' : (it.use || 0) + '/12 wins') +
                ' • ' +
                (id === 'argument'
                  ? (it.use >= 12 ? '+0.34' : '+0.22') + ' per charge'
                  : id === 'glass'
                    ? (it.use >= 12 ? '+3' : '+2') + ' per item'
                    : (it.use >= 12 ? '23%' : '15%') + ' block') +
                (id === 'cup'
                  ? (t.thirst ? ' • Thirst ✓' : '') + (t.cupGuard ? ' • Block ✓' : '')
                  : ' • ' + (t[id + 'Count'] || 0) + ' aligned'),
            )
          : '') +
        (it.x < 0 && !preview ? note('Pack this piece to activate its powers.') : '') +
        btn('Forge • ' + (cost ? it.copies + '/' + cost + ' copies' : 'Mythic'), forge) +
        btn('Back to pack', back),
      back,
    )
  }

  function guide() {
    const { t, kit } = metrics(preview ? withPosition(s, item(), preview) : s)
    const back = () => render()
    panel(
      'Pack guide',
      tag('Move gear') +
        '<p>Drag a piece onto the grid. Or select gear, tap a + to preview, then tap Place. Rotate turns the shape. Undo reverses moves until you close the pack.</p>' +
        note(
          'Stow sends gear to reserve. Only packed gear is active. Find fit looks for links and gold squares without moving other gear.',
        ) +
        tag('✦ Gold squares') +
        note(
          'Cover a star with any part of a piece for +' +
            (50 + (t.hot || 0)) +
            '% of its base power. One boost per piece.',
        ) +
        tag('Links • ' + kit.links) +
        note(
          'Touch matching gear along an edge. Each link adds 0.05 to the multiplier. Two links unlock another edit.' +
            (t.corners ? ' Diagonals count.' : '') +
            (t.seams ? ' Opposite edges connect.' : '') +
            (t.linkDamage ? ' +' + t.linkDamage + '% damage from links.' : ''),
        ) +
        Object.entries(t.links)
          .map(([from, to]) => line(gear[from][0], gear[to][0]))
          .join('') +
        tag(preview ? 'Preview stats' : 'Equipped stats') +
        Object.entries(labels)
          .map(([k, l]) => line(l, t[k]))
          .join('') +
        tag('Opening roll') +
        line('Edits', kit.changes) +
        line('Rerolls', kit.rolls) +
        kit.edits.map((key) => note(describe(key))).join('') +
        (s.party.includes(8) && s.wins % 4 === 1
          ? '<div class="asleep">' + icon('mochi') + ' Mochi is asleep in the pocket. <b>z Z</b></div>'
          : '') +
        btn('Back to pack', back),
      back,
    )
  }

  function inventory(filter = 'reserve') {
    const reserved = s.items.filter((it) => it.x < 0)
    const packed = s.items.filter((it) => it.x >= 0)
    const fits = reserved.filter((it) => spaces(s, it).some((g) => g.places.length))
    const list = { reserve: reserved, packed, fits }[filter]
    const back = () => render()
    panel(
      'Choose gear',
      '<div class="row gear-tabs">' +
        [
          ['reserve', 'Reserve', reserved],
          ['packed', 'Packed', packed],
          ['fits', 'Fits', fits],
        ]
          .map(([key, title, group]) =>
            btn(
              title + ' ' + group.length,
              () => inventory(key),
              filter === key ? 'selected' : '',
              'aria-pressed="' + (filter === key) + '"',
            ),
          )
          .join('') +
        '</div>' +
        (list.length
          ? list
              .map((it) =>
                btn(
                  art(it) +
                    '<span>' +
                    shortName(it) +
                    note(power(it) + ' • +' + gearPower(it) + ' ' + statNames[gear[it.id][2]]) +
                    '</span>' +
                    silhouette(it.id, it.rot),
                  () => choose(it.id),
                  'gear-choice' + (it.id === selected ? ' selected' : ''),
                  label(name(it)),
                ),
              )
              .join('')
          : note(
              filter === 'fits' ? 'Nothing fits right now. Stow a piece to make room.' : 'No gear here yet.',
            )) +
        btn('Back to pack', back),
      back,
      'gear-browser',
    )
  }

  function render(feedback = '') {
    const it = item(),
      { id } = it,
      [w, h] = bagSizes[s.bag]
    const options = spaces(s, it),
      places = options[rot % options.length].places
    const open = targets(it, places)
    const base = metrics(s),
      current = preview ? metrics(withPosition(s, it, preview)) : base
    const { t } = current,
      price = upgradeCost(s, it)
    const reserve = s.items.filter((j) => j.x < 0)
    const quick =
      reserve.includes(it) && reserve.indexOf(it) >= 4 ? [it, ...reserve.slice(0, 3)] : reserve.slice(0, 4)
    const stars = new Set(specials(s).map((p) => p.join(',')))
    const artLayer =
      s.items
        .filter((j) => j.x >= 0 && (!preview || j !== it))
        .map(emblem)
        .join('') + (preview ? emblem({ ...it, ...preview }) : '')
    const owners = new Map()
    s.items.forEach((j, i) => cells(j).forEach((p, k) => owners.set(p.join(','), { j, i, first: !k })))
    const proposed = new Set(preview ? cells({ ...it, ...preview }).map((p) => p.join(',')) : [])
    const board = []
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const key = coord(x, y),
          cell = owners.get(key),
          owner = cell?.j
        const drop = proposed.has(key),
          hot = stars.has(key),
          pos = open.get(key)
        const linked = owner && (t.links[id] === owner.id || t.links[owner.id] === id)
        const action = () => {
          if (drop) return place(it, preview)
          if (owner) return choose(owner.id)
          if (pos) return showPosition(pos)
          render(
            options.some((g) => g.places.length)
              ? 'Try a + square or rotate'
              : 'No room • Stow a piece first',
          )
        }
        const classes = [
          'cell',
          owner ? 'filled color' + (cell.i % 6) : 'empty',
          owner === it ? 'chosen' : '',
          hot ? 'hot' : '',
          linked ? 'paired' : '',
          drop ? 'proposed' : '',
          owner === it && preview && !drop ? 'origin' : '',
        ]
        // Draw a continuous contour around each shape, even pieces with holes.
        for (const [side, dx, dy] of [
          ['n', 0, -1],
          ['s', 0, 1],
          ['e', 1, 0],
          ['w', -1, 0],
        ]) {
          const adjacent = coord(x + dx, y + dy)
          if (
            drop
              ? proposed.has(adjacent)
              : owner && owners.get(adjacent)?.j === owner && !proposed.has(adjacent)
          )
            classes.push('join-' + side)
        }
        const title =
          (drop ? 'Place ' + name(it) : owner ? name(owner) : pos ? 'Preview ' + name(it) : 'Blocked') +
          ' ' +
          (x + 1) +
          ',' +
          (y + 1) +
          (hot ? ' gold' : '')
        board.push(
          btn(
            (!drop && !owner && pos ? '<span class="spot">+</span>' : '') +
              (hot ? '<span class="gold-star">✦</span>' : '') +
              (!drop && linked && cell.first ? '<span class="linked-mark">✓</span>' : ''),
            action,
            classes.join(' '),
            label(title) +
              ' data-x="' +
              x +
              '" data-y="' +
              y +
              '"' +
              (drop || owner ? ' data-gear="' + (drop ? id : owner.id) + '"' : '') +
              (drop || owner === it ? ' aria-pressed="true"' : ''),
          ),
        )
      }
    const anyFit = options.some((g) => g.places.length)
    const hasTarget = [...open.keys()].some((key) => !owners.has(key))
    const message =
      feedback ||
      (preview
        ? difference(base, current) || 'Tap Place to confirm'
        : !anyFit
          ? 'No room • Stow a piece first'
          : !places.length
            ? 'Try rotating to fit'
            : !hasTarget
              ? 'Stow gear to make room'
              : it.x < 0
                ? 'In reserve • Tap a + or find a fit'
                : 'Drag gear or tap a + to preview')
    const inspector = btn(
      silhouette(id, rot) +
        '<span class="gear-name"><strong>' +
        shortName(it) +
        '</strong><b>+' +
        (t.bonus[id] || gearPower(it)) +
        ' ' +
        statNames[gear[id][2]] +
        '</b></span>' +
        '<span class="gear-rule">' +
        power(it) +
        ' • ' +
        (briefRules[gearRules[id]] || rules[gearRules[id]][1]) +
        '</span>' +
        '<span class="gear-link' +
        (t.links[id] ? ' on' : '') +
        '">' +
        effect(it, t) +
        '</span><b>›</b>',
      details,
      'gear-detail',
      label('Details for ' + name(it)),
    )
    const controls =
      '<div class="pack-actions">' +
      btn('Rotate', options.length > 1 ? () => rotate(options) : null) +
      (preview
        ? btn('Cancel', () => choose(id)) + btn('Place', () => place(it, preview), 'primary')
        : (it.x >= 0
            ? btn('Stow', () => place(it, { x: -1, y: 0, rot: it.rot }))
            : btn('Find fit', anyFit ? () => showPosition(findFit(s, it, options, rot)) : null, 'primary')) +
          btn(
            it.lv === 5 ? 'Max level' : 'Upgrade ' + icon('gem') + price,
            it.lv < 5 && s.gems >= price ? upgradeItem : null,
            'improve',
          )) +
      '</div>'
    const tray =
      '<div class="quick-gear">' +
      btn(
        '<span>Reserve<small>' +
          reserve.length +
          ' item' +
          (reserve.length === 1 ? '' : 's') +
          '</small></span> ›',
        () => inventory(),
        'open-gear',
        label('Browse reserve'),
      ) +
      (quick.length
        ? quick
            .map((j) =>
              btn(
                art(j) + (quick.length <= 2 ? '<span>' + name(j) + note(power(j)) + '</span>' : ''),
                () => choose(j.id),
                'quick-piece' + (j === it ? ' selected' : ''),
                label(name(j)) + ' data-gear="' + j.id + '"',
              ),
            )
            .join('')
        : note('No gear in reserve')) +
      '</div>'
    const nav =
      '<div class="pack-nav">' +
      btn('Layouts', layouts, '', label('Layouts & sets')) +
      btn('Forge' + (it.copies >= fusionCost(it) ? ' +' : ''), forge) +
      (s.voyage ? '' : btn('Outfitter', () => ui.outfitter(() => choose(id)), '', label('Visit outfitter'))) +
      '</div>'

    panel(
      icon('bag') + ' Backpack',
      btn(summary(current, base), guide, 'pack-summary', label('Pack stats and help')) +
        '<div class="board-well"><div class="pack-grid" style="--w:' +
        w +
        ';--h:' +
        h +
        '">' +
        board.join('') +
        artLayer +
        '</div></div>' +
        '<div role="status" class="pack-hint' +
        (preview ? ' previewing' : '') +
        (message.includes('-') ? ' loss' : '') +
        '">' +
        message +
        '</div>' +
        inspector +
        controls +
        tray +
        nav,
      close,
      'packing' + (s.tide.vow === 'mercy' ? ' blooming' : ''),
    )
    const root = document.querySelector('.packing')
    root
      .querySelector('.close')
      .insertAdjacentHTML(
        'beforebegin',
        '<span class="gem-count">' +
          icon('gem') +
          s.gems +
          '</span>' +
          btn('Undo', history.length || preview || rot !== it.rot ? undo : null) +
          btn('?', guide, 'pack-help', label('Pack guide')),
      )
    const grid = root.querySelector('.pack-grid')
    attachDrag(root, grid, { s, selected, rot, preview, base, place, render, prune: ui.prune })
  }
  render()
}

// Capture only after the drag threshold, so a tap remains a native button
// click. Keep the DOM and the save untouched until the finger lifts.
function attachDrag(root, grid, { s, selected, rot, preview, base, place, render, prune }) {
  let drag
  const [w, h] = bagSizes[s.bag]
  const hint = root.querySelector('.pack-hint')
  const status = root.querySelector('.pack-summary')
  const board = [...grid.querySelectorAll('.cell')]
  function move(e) {
    if (!drag || e.pointerId !== drag.pointer) return
    const { it, points, dx, dy, width, height } = drag
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return
      drag.moved = true
      root.setPointerCapture(e.pointerId)
      grid.classList.add('dragging')
      for (const field of board) if (field.dataset.gear === it.id) field.classList.add('moving')
    }
    const box = grid.getBoundingClientRect()
    const col = Math.floor(((e.clientX - box.left) * w) / box.width)
    const row = Math.floor(((e.clientY - box.top) * h) / box.height)
    const inside = col >= 0 && col < w && row >= 0 && row < h
    const x = Math.min(w - width, Math.max(0, col - dx)),
      y = Math.min(h - height, Math.max(0, row - dy))
    const key = inside ? coord(x, y) : 'outside'
    if (key === drag.last) return
    drag.last = key
    drag.pos = null
    grid.querySelector('.drag-art')?.remove()
    grid.querySelector('[data-art="' + it.id + '"]')?.classList.toggle('lifted', inside)
    board.forEach((field) => field.classList.remove('drag-fit', 'drag-blocked'))
    let next = base
    if (!inside) hint.textContent = 'Drag onto the grid • Release here to cancel'
    else {
      const ok = valid(s, it, x, y, drag.rot)
      grid.insertAdjacentHTML('beforeend', emblem({ ...it, x, y, rot: drag.rot }))
      grid.lastElementChild.classList.add('drag-art')
      for (const [u, v] of points) board[(y + v) * w + x + u].classList.add(ok ? 'drag-fit' : 'drag-blocked')
      if (ok) {
        drag.pos = { x, y, rot: drag.rot }
        next = metrics(withPosition(s, it, drag.pos))
        hint.textContent = difference(base, next) || 'Release to place ' + name(it)
      } else hint.textContent = 'Blocked • Move to free squares'
    }
    hint.classList.toggle('loss', inside && (!drag.pos || hint.textContent.includes('-')))
    status.innerHTML = summary(next, base)
  }
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-gear]')
    if (!el || !e.isPrimary || e.button !== 0 || drag) return
    const it = s.items.find((j) => j.id === el.dataset.gear)
    const rotation = it.id === selected ? rot : it.rot
    const points = shape(it.id, rotation)
    const pos = el.classList.contains('proposed') ? preview : it
    const [dx, dy] =
      points.find(([x, y]) => x + pos.x === Number(el.dataset.x) && y + pos.y === Number(el.dataset.y)) ||
      points[0]
    drag = {
      it,
      rot: rotation,
      points,
      dx,
      dy,
      x: e.clientX,
      y: e.clientY,
      pointer: e.pointerId,
      width: Math.max(...points.map((p) => p[0])) + 1,
      height: Math.max(...points.map((p) => p[1])) + 1,
    }
  })
  root.addEventListener('pointermove', move)
  // Keep a quick drag from becoming a browser fling that swallows the next tap.
  root.addEventListener(
    'touchmove',
    (e) => {
      if (drag?.moved && e.cancelable) e.preventDefault()
    },
    { passive: false },
  )
  function end(e) {
    if (!drag || e.pointerId !== drag.pointer) return
    const held = drag
    drag = null
    if (!held.moved) return
    if (e.type === 'pointerup' && held.pos) place(held.it, held.pos)
    else render('Move cancelled')
    prune()
  }
  root.addEventListener('pointerup', (e) => {
    if (drag?.moved) move(e)
    end(e)
  })
  root.addEventListener('pointercancel', end)
  root.addEventListener('lostpointercapture', (e) => {
    if (e.target === root) end(e)
  })
}
