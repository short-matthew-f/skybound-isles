import { branches, colors, emblems, nodes, byId, canRefund, learn, refund, missing } from './skills.js'
import { icon } from './art.js'

const own = (s, n) => s.perks.includes(n.id)
const local = (i) => nodes.filter((n) => n.i === i && n.kind !== 'bond')
const shared = (i) => nodes.filter((n) => n.kind === 'bond' && (n.i === i || n.next === i))
const attr = (name, val) => ' ' + name + '="' + val + '"'
const pointCount = (s) => s.points + ' point' + (s.points === 1 ? '' : 's')
const place = (x, y) => 'left:' + x + '%;top:' + y + '%'
function polar(index, r, offset = 0) {
  const a = ((index * 60 + offset - 90) * Math.PI) / 180
  return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]
}
function locate(n) {
  if (!n) return [200, 200]
  if (n.kind === 'bond') return polar(n.i + 0.5, [64, 112, 168][n.rank])
  return polar(n.i, [30, 48, 65, 82, 99, 116, 130, 146][n.y], (n.x - 2.5) * (n.y === 1 ? 8 : 9))
}
function background() {
  return Array.from(
    { length: 130 },
    (_, i) =>
      '<circle cx="' +
      ((i * 191) % 399) +
      '" cy="' +
      ((i * i * 31) % 401) +
      '" r="' +
      (0.45 + (i % 3) * 0.25) +
      '" opacity="' +
      (0.15 + (i % 4) * 0.09) +
      '"/>',
  ).join('')
}
const stars = background()
function overview(s, btn, open) {
  let edges = '',
    dots = ''
  for (const n of nodes) {
    const [x, y] = locate(n),
      active = own(s, n),
      bond = n.kind === 'bond'
    const col = active ? '#ffda6d' : bond ? '#f8f1ff' : colors[n.i]
    for (const id of n.req.length ? n.req : [null]) {
      const [a, b] = locate(byId.get(id))
      const lit = active && (!id || s.perks.includes(id))
      edges +=
        '<line x1="' +
        a +
        '" y1="' +
        b +
        '" x2="' +
        x +
        '" y2="' +
        y +
        '" stroke="' +
        (lit ? '#ffd15b' : col) +
        '" opacity="' +
        (lit ? 1 : 0.47) +
        '" stroke-width="' +
        (lit ? 2.8 : 1.45) +
        '"/>'
    }
    const size = n.kind === 'hub' ? 7 : n.kind === 'path' || n.kind === 'final' ? 4.3 : active ? 4 : 3.2
    const mark =
      bond || n.kind === 'join' || n.kind === 'mastery'
        ? '<path d="M0 -5L4 0L0 5L-4 0Z"/>'
        : '<circle r="' + size + '"/>'
    dots +=
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ')" fill="' +
      col +
      '" stroke="#091433" stroke-width="1.3">' +
      mark +
      (active ? '<circle r="1.7" fill="#fff" stroke="none"/>' : '') +
      '</g>'
  }
  const controls = branches
    .map((name, i) => {
      const pts = [[200, 200], polar(i, 274, -30), polar(i, 274, 30)]
      const bounds = (axis) => {
        const arr = pts.map((p) => p[axis])
        const start = Math.min(...arr),
          end = Math.max(...arr)
        return { start, size: end - start, pos: (v) => ((v - start) * 100) / (end - start) }
      }
      const X = bounds(0),
        Y = bounds(1)
      const [x, y] = polar(i, 181)
      const clip = pts.map(([u, v]) => X.pos(u) + '% ' + Y.pos(v) + '%').join(',')
      const style =
        place(X.start / 4, Y.start / 4) +
        ';width:' +
        X.size / 4 +
        '%;height:' +
        Y.size / 4 +
        '%;clip-path:polygon(' +
        clip +
        ');--tint:' +
        colors[i]
      return btn(
        '<span style="' + place(X.pos(x), Y.pos(y)) + '">' + name + '</span>',
        () => open(i),
        'constellation-section',
        attr('style', style) + attr('aria-label', 'Explore ' + name),
      )
    })
    .join('')
  return (
    '<div class="constellation"><svg viewBox="0 0 400 400" aria-hidden="true"><g fill="#ceeaff">' +
    stars +
    '</g>' +
    edges +
    dots +
    '</svg>' +
    icon('star') +
    controls +
    '</div>'
  )
}

const rowY = [35, 110, 193, 268, 343, 418, 493, 568]
const short = {
  hp: 'HP',
  atk: 'ATK',
  mag: 'MAG',
  fp: 'FP',
  crit: 'Crit',
  def: 'DEF',
  cast: 'Spell',
  strike: 'Hit',
  open: 'First',
  finish: 'End',
  rage: 'Rage',
  ward: 'Ward',
  after: 'Rest',
  counter: 'Parry',
  fortune: 'Gold',
  guest: 'Ally',
  critPower: 'Crit',
  hot: 'Gold',
  surge: 'Surge',
  pierce: 'Shell',
  arts: 'Arts',
  drain: 'Drain',
  remedy: 'Heal',
  link: 'Link',
  recharge: 'FP',
  finds: 'Gem',
}
function caption(n) {
  if (n.kind === 'hub') return n.name
  if (n.kind === 'path') return n.track
  const tag = short[n.stat]
  if (tag) return tag + '<br>+' + n.value + (n.info.includes('%') ? '%' : '')
  return (
    {
      second: 'Triple',
      comet: 'Storm',
      meditate: 'Focus',
      tutor: 'Tutor',
      script: 'Guide',
      rally: 'Rally',
      renewal: 'Regrow',
      remedyPlus: 'Flask',
    }[n.stat] || n.name.replace(' ', '<br>')
  )
}
const xy = (n) => [((n.x + 0.5) * 100) / 6, rowY[n.y]]
const kinds = {
  hub: 'Main hub',
  path: 'Specialty',
  skill: 'Skill',
  either: 'Either path',
  join: 'Both paths',
  mastery: 'Mastery',
  final: 'Final skill',
  bond: 'Shared power',
}
// Keep one scrollable, upright section in the foreground. The two columns of
// shared skills are views onto the very same nodes as in the neighboring trees.
function sector(s, i, focus, btn, choose) {
  const current = byId.get(focus)
  const primaryLinks = new Set(current.req)
  const ancestors = new Set([focus])
  function trace(n) {
    for (const k of n.req) {
      if (ancestors.has(k)) continue
      ancestors.add(k)
      trace(byId.get(k))
    }
  }
  trace(current)
  const status = (n) =>
    (own(s, n) ? 'owned' : !missing(s, n).length ? 'ready' : 'locked') +
    (focus === n.id ? ' picked' : '') +
    (primaryLinks.has(n.id) ? ' required' : '')
  let edges = '',
    buttons = ''
  for (const n of local(i)) {
    let [x, y] = xy(n)
    for (const r of n.req) {
      const [u, v] = xy(byId.get(r))
      const active = own(s, n) && s.perks.includes(r)
      const traced = ancestors.has(n.id) && ancestors.has(r)
      const style = active ? '#ffd465' : traced ? 'var(--tint)' : s.perks.includes(r) ? '#9dbfee' : '#394f7a'
      edges +=
        '<path d="M' +
        u +
        ' ' +
        v +
        'L' +
        x +
        ' ' +
        y +
        '" fill="none" stroke="' +
        style +
        '" stroke-width="' +
        (active || traced ? 3 : 2) +
        '" vector-effect="non-scaling-stroke"/>'
    }
    const label = caption(n)
    const badge = own(s, n)
      ? '✓'
      : n.kind === 'join' || n.kind === 'mastery'
        ? '◆'
        : n.kind === 'final'
          ? '★'
          : n.kind === 'either'
            ? '∨'
            : ''
    const content =
      '<span class="jewel">' +
      icon(n.symbol) +
      '</span>' +
      (badge ? '<i>' + badge + '</i>' : '') +
      (n.kind === 'path' || n.kind === 'hub'
        ? '<strong>' + label + '</strong>'
        : '<small>' + label + '</small>')
    buttons += btn(
      content,
      () => choose(n),
      'talent ' + n.kind + ' ' + status(n),
      attr('style', 'left:' + x + '%;top:' + y + 'px') +
        attr('data-skill', n.id) +
        attr('aria-label', n.name) +
        attr('aria-pressed', n.id === focus),
    )
  }
  const bonds = shared(i)
    .sort((a, b) => a.rank - b.rank || (a.i === i ? 1 : -1))
    .map((n) => {
      const other = n.i === i ? n.next : n.i
      return btn(
        icon(emblems[other]) + n.name + (own(s, n) ? ' ✓' : ''),
        () => choose(n),
        'bond-node ' + status(n),
        attr('data-skill', n.id) +
          attr('aria-pressed', n.id === focus) +
          attr('style', '--other:' + colors[other]),
      )
    })
    .join('')
  return (
    '<div class="sector-map"><svg viewBox="0 0 100 615" preserveAspectRatio="none" aria-hidden="true">' +
    edges +
    '</svg>' +
    buttons +
    '</div><div class="section-key">∨ Either route\u2003 ◆ Both\u2003 ★ Final</div>' +
    '<div class="bond-label">Shared powers</div><div class="bond-grid">' +
    bonds +
    '</div>'
  )
}
export function showTree(s, { btn, primary, panel, close, ding, save, tips = true, trial = false }) {
  const q = (sel) => document.querySelector('.skill-panel ' + sel)
  let i = null,
    focus = null
  function show(title, content) {
    panel(title, content, close, 'skill-panel')
  }
  function reset() {
    panel(
      'Refund all skills?',
      '<p>Return all ' +
        s.perks.length +
        ' points and start again. Your level stays the same.</p>' +
        primary('Refund all', () => {
          s.points += s.perks.length
          s.perks = []
          save()
          full()
        }) +
        btn('Cancel', full),
      full,
    )
  }
  function full() {
    const count = nodes.filter((n) => n.kind === 'bond' && own(s, n)).length
    show(
      trial ? 'Build planner' : 'Star tree',
      '<div class="skill-head"><span>' +
        (trial ? 'Practice • No save' : 'Level ' + s.lv + ' • ' + s.perks.length + ' learned') +
        '</span><b>' +
        pointCount(s) +
        '</b></div>' +
        '<div class="star-scroll">' +
        overview(s, btn, open) +
        '<div class="section-key">' +
        (tips && !trial && !s.perks.length
          ? 'Try ' +
            (s.c % 2 ? 'Magic' : 'Strength') +
            ' first to boost your ' +
            (s.c % 2 ? 'spells' : 'attacks') +
            '. You can refund points for free.'
          : 'Select a section to explore its paths.') +
        '</div>' +
        '<div class="sky-sections">' +
        branches
          .map((name, j) => {
            const group = local(j),
              num = group.filter((n) => own(s, n)).length
            return btn(
              icon(emblems[j]) + '<span>' + name + '<small>' + num + ' / ' + group.length + '</small></span>',
              () => open(j),
              'sky-section',
              attr('style', '--tint:' + colors[j]),
            )
          })
          .join('') +
        '</div>' +
        '<div class="skill-head"><span>◆ Shared powers</span><b>' +
        count +
        ' / 18</b></div>' +
        '<small>Each section has three specialties. Shared powers require skills from neighboring sections.</small>' +
        (s.perks.length ? btn('Refund all skills', reset) : '') +
        '</div>',
    )
  }
  function open(j, id) {
    i = j
    focus = id || j + '-1'
    page()
  }
  function go(n) {
    const inView = n.i === i || n.next === i
    if (!inView) return open(n.i, n.id)
    focus = n.id
    page(q('.star-scroll').scrollTop)
  }
  function details() {
    const n = byId.get(focus),
      known = own(s, n),
      missingIds = missing(s, n)
    const info =
      '<div class="skill-track">' +
      (n.track ? n.track + ' • ' : '') +
      kinds[n.kind] +
      '</div>' +
      '<div class="skill-info"><strong>' +
      n.name +
      '</strong> ' +
      n.info +
      '</div>'
    const apply = () => {
      const y = q('.star-scroll').scrollTop
      if (!(known ? refund : learn)(s, n)) return
      save()
      if (!known) ding()
      page(y)
    }
    if (known) {
      if (canRefund(s, n)) return info + btn('Refund • 1 point', apply)
      return info + '<small>Learned • Refund dependent skills first.</small>'
    }
    if (!missingIds.length)
      return info + primary(s.points ? 'Learn • 1 point' : 'Need 1 point', s.points ? apply : null)
    return (
      info +
      '<small>' +
      (n.kind === 'either' ? 'Learn either' : 'Requires') +
      '</small><div class="skill-needs">' +
      missingIds
        .map((id) => {
          const pre = byId.get(id)
          return btn(pre.name, () => go(pre), 'prereq', attr('style', '--pre:' + colors[pre.i]))
        })
        .join('') +
      '</div>'
    )
  }
  function page(top = 0) {
    const active = document.activeElement?.dataset.skill
    show(
      branches[i] + (trial ? ' • Plan' : ''),
      '<div class="tree-tools">' +
        btn('‹ Map', full) +
        btn('List', list) +
        btn('Bonds', () => {
          const sc = q('.star-scroll')
          sc.scrollTop = sc.scrollHeight
        }) +
        '<b>' +
        pointCount(s) +
        '</b></div>' +
        '<div class="star-scroll">' +
        sector(s, i, focus, btn, go) +
        '</div>' +
        '<div class="skill-inspector" aria-live="polite">' +
        details() +
        '</div>',
    )
    q('article').style.setProperty('--tint', colors[i])
    const scroll = q('.star-scroll'),
      el = q('[data-skill="' + focus + '"]')
    scroll.scrollTop = top
    const box = scroll.getBoundingClientRect(),
      node = el.getBoundingClientRect()
    if (node.top < box.top || node.bottom > box.bottom - 12)
      scroll.scrollTop += node.top - box.top + node.height / 2 - box.height / 2
    if (active === focus) el.focus({ preventScroll: true })
  }
  function list() {
    const pos = q('.star-scroll').scrollTop
    const groups = [
      'Main hub',
      ...local(i)
        .filter((n) => n.kind === 'path')
        .map((n) => n.track),
      'Junctions',
      'Shared powers',
    ]
    function group(n) {
      return n.kind === 'hub'
        ? 'Main hub'
        : n.kind === 'bond'
          ? 'Shared powers'
          : n.kind === 'join'
            ? 'Junctions'
            : n.track
    }
    panel(
      branches[i] + ' skills',
      groups
        .map(
          (name) =>
            '<div class="tag">' +
            name +
            '</div>' +
            [...local(i), ...shared(i)]
              .filter((n) => group(n) === name)
              .map((n) =>
                btn(
                  icon(n.symbol) +
                    '<span>' +
                    n.name +
                    '<small>' +
                    n.info +
                    '</small></span>' +
                    (own(s, n) ? '✓' : '▸'),
                  () => open(i, n.id),
                  'option',
                ),
              )
              .join(''),
        )
        .join(''),
      () => page(pos),
    )
  }
  full()
}
