import { zone, flag, biome, cleared, runes } from './world.js'
import { stats } from './engine.js'
const ink = '#142043',
  cream = '#fff7cb',
  gold = '#ffc744'
export function canvas(w, h = w) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
const paint = (c, x, y, w, h, col) => {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
const palette = {
  x: ink,
  w: '#fffbe0',
  s: '#ccdafa',
  v: '#7c8cca',
  b: '#3782e8',
  d: '#254786',
  c: '#44edff',
  g: gold,
  y: '#fff58c',
  o: '#cb6b2d',
  r: '#ef4842',
  a: '#893348',
  l: '#99ed51',
  t: '#289878',
  m: '#8552b9',
  p: '#ff9de0',
  f: '#ffc088',
  h: '#793e31',
  n: '#ac5833',
}
function stamp(c, s, x, y, p = {}) {
  s.split('/').forEach((row, j) =>
    [...row].forEach((v, i) => {
      if (v !== '.') paint(c, x + i, y + j, 1, 1, p[v] || palette[v])
    }),
  )
}
const icons = {
  map: '............./..xxx...xxx../xxgggxxxgggxx/xgygggogyyggx/xgygttoggyggx/xgttggoggrggx/xgygggogrgrgx/xgygggtggtggx/xgttggogttggx/xgygggogyyggx/xxgggxxxgggxx/..xxx...xxx../.............',
  bag: '....xxxxx..../...xgggggx.../..xxgxxxgxx../.xooooooooox./xgfffffffffgx/xggoooooooggx/xgxxxxxxxxxgx/xonxgyxygxno x/xonxggxggxnox/xonxxxxxxxnox/xonnoooooonox/.xhhhhhhhhhx./..xxxxxxxxx..'.replace(
    ' ',
    '',
  ),
  book: '............./xxxxxx.xxxxxx/xwwwwwxwwwwwx/xwggwwxwgggwx/xwwwwwxwwwwwx/xwgggwxwggwwx/xwwwwwxwwwwwx/xwggwwxwgggwx/xwwwwwxwwwwwx/xgggggxgggggx/xxxxxxgxxxxxx/.....xxx.....',
  settings:
    '.....xxx...../....xws sx..../..xxxwssxxx../.xsswwwwsssx./.xwwsxxxswsx./xxwsx...xsxxx/xwwsx...xsssx/xxssx...xssxx/.xssvxxxvssx./.xvsssssssvx./..xxxssvxxx../....xssvx..../.....xxx.....'.replace(
      ' ',
      '',
    ),
  sound:
    '............./......w...w../.....ww....w./....www..w..w/.wwwwww...w.w/.wwwwww...w.w/.wwwwww...w.w/.wwwwww...w.w/.wwwwww..w..w/....www....w./.....ww...w../......w....../.............',
  mute: '............./......w....../.....ww....../....www....../.wwwwww.w...w/.wwwwww..w.w./.wwwwww...w../.wwwwww..w.w./.wwwwww.w...w/....www....../.....ww....../......w......',
  play: '............./...xx......../...xxx......./...xxxxx...../...xxxxxx..../...xxxxxxxx../...xxxxxxxxx./...xxxxxxxx../...xxxxxx..../...xxxxx...../...xxx......./...xx........',
  star: '......y....../.....ygy...../.....ygy...../....ygggy..../...ygggggy../.yygggwgggyy./yggggwwwggggy/.yygggwgggyy./...ygggggy.../....ygggy..../.....ygy...../.....ygy...../......y......',
  atlas:
    '.....xxx...../...xxcccxx.../..xclltcccx../.xclllltcccx./.xbltccccccx./xbbcccccclltx/xbccccccllltx/xbbcllltccttx/.xbclllttcbx./.xbbclltbbbx./..xbbtbbbbx../...xxbbbxx.../.....xxx.....',
  heart:
    '............./..xxx...xxx../.xrrrx.xrrrx./xrffrrxrrrrrx/xrfr rrrrrrrrx/xrrrrrrrrrrrx/xrrrrrrrrrrax/.xrrrrrrraax./..xrrrrraax../...xrrraax.../....xraax..../.....xax...../......x......'.replace(
      ' ',
      '',
    ),
  gem: '.....xxx...../....xwc bx..../...xwccbbx.../..xwcccbbdx../.xwccccbbbdx./xwccccbbbbb dx/.xccbbbbbddx./..xcbbbbddx../...xbbbbdx.../....xbbdx..../.....xdx...../......x......'.replaceAll(
    ' ',
    '',
  ),
  sword:
    '..........xxx/.........xwsx/........xwsvx/.......xwsvx./......xwsvx../.xx..xwsvx.../.xgxxwsvx..../..xggsvx...../...xggx....../..xoxggx...../.xox.xx....../xgx........../xx...........',
  shield:
    '.....xxx...../..xxxgygxxx../.xgyygwgyygx./.xgbbgwgbbgx./.xgbbgwgbbgx./.xgyyyyyyygx./.xgbbgwgbbgx./.xgddgggddgx./..xgddgddgx../...xgdddgx.../....xgggx..../.....xgx...../......x......',
  wand: '........xxx../.......xygyx./......xyccc yx/......xgcwcgx/......xycccyx/.....xgxygyx./....xgx.xxx../...xgx......./..xgx......../.xgx........./xgx........../xx...........'.replace(
    ' ',
    '',
  ),
  bow: '...xxxx....../..xgyggxx..../...xxnoggx.../...s.xxngx.../...s...xngx../...s....xgx../...s....xgx../...s....xgx../...s...xngx../...s.xxngx.../...xxnoggx.../..xgyggxx..../...xxxx......',
  flower:
    '....xxx....../...xrrrxxxx../.xxrprrrp rx../xrprrrrprrx../xrrrgygrrrx../.xprgggrprx../.xrrrprrrx.../..xxxrrxx.xx./xx...xtx.xlx./xlxx.xtxxltx./.xtlxtt xttx../..xxxtxxx..../....xxx......'.replaceAll(
      ' ',
      '',
    ),
  boots:
    '..xxxxx.xxxx./..xgogx.xggx./..xnnnx.xnnx./..xonnx.xnnx./..xgogx.xggx./.xnoonxxnonx./xon nnnxnnnnx./xgggggxggggx./xxxxxxx xxxx..'.replaceAll(
      ' ',
      '',
    ),
  lens: '...xxxxx...../..xgggggx..../.xgwccccgx.../.xgwwccbgx.../.xgcccbbgx.../.xgcbbbbgx.../..xggggggx.../...xxxxxggx../........xngx./.........xngx/..........xnx/...........x.',
  clock:
    '.....xxx...../..xxxgggxxx../.xggwwwwwggx./.xgwwwxwwwgx./xgwwwwxwwwwgx/xgwwwwxwwwwgx/xgwwwwxxxwwgx/xgwwwwwwwwwgx/.xgwwwwwwwgx./.xggwwwwwggx./..xxxgggxxx../.....xxx.....',
  crown:
    '......g....../.....gyg...../.g...gyg...g./.yg.gyryg.gy./.gygyrrrygyg./.ggggggggggg./..gogogogog../..gyyyyyyyg../..ggggggggg..',
  bell: '.....xxx...../....xgggx..../...xgyggox.../..xgyggggox../..xgyggggox../..xgyggggox../..xggggggox../.xgyyyyyyyox./xggggggggggox/xxxxxxgxxxxxx/.....xox.....',
  wing: '.........xxxx/.......xxwwwx/.....xxwwssx./....xwwwssx../...xwwsxxx.../..xwwswwx..../.xwwssxx...../.xwwxx......./.xsx........./xgx..........',
  fang: '..xxxxxxxx.../..xwwwwssx.../..xwwwwssx.../...xwwwssx.../...xwwwssx.../...xwwssx..../..xwwssx...../..xwssx....../.xwsxx......./.xxx.........',
  wave: '......xxxxx../....xxccccc x./...xccwwxxccx/..xccwwx..xxx/..xcwwcx...../.xbcwwccx..../.xbbcwwccxxx./xbbbbcwwccccx/xddbbbccccbbx/.xxxxxxxxxxx.'.replace(
    ' ',
    '',
  ),
  lamp: '.....xxx...../....xgggx..../....xgxgx..../...xgggggx.../..xooooooox../..xgyyyyygx../..xgywwwygx../..xgywwwygx../..xgyyyyygx../..xgggggggx../..xooooooox../...xxxxxxx...',
  chest:
    '..xxxxxxxxx../.xgggggggggx./xgogooooogogx/xgngnnnnngngx/xgggggggggggx/xhxxxgygxxxhx/xnoggxg xggonx/xnnggxxxggnnx/xhhghhhhhghhx/xgggggggggggx/.xxxxxxxxxxx.'.replace(
      ' ',
      '',
    ),
}
const heroes = [
  '...xxxxx...../..xnggnxxx.../.xnnggnnngx../xnnnnnnnnnnx./.xhnnnhhnnhx./.xhffhffffhx./.xfxfffxfffx./..fxfffxfff../..xwfffffwx../.xxrrrrrrrxx./xgsbbggbbsgx./xfsbbggbbsfx./.xgggogg ggx../..xddxxddx.../..xhhxxhhx.../..xxxx xxxx...'.replaceAll(
    ' ',
    '',
  ),
  '....xxxx...../...xmppmx..../..xmmppmmx.../.xmmpmmmmmx../xpppppppppppx/xxgggggggggxx/.xfxfffxfffx./.xfxfffxfffx./..xffwfffx.../.xmmgygmmmx../.xspmgmmp sx../.xfmpgmpmfx../..xpmpmpmx.../.xmmpmpmmmx../.xggggggggx../..xxx..xxx...'.replace(
    ' ',
    '',
  ),
  '....xxxx...../...xllltx..../..xllllttx.../.xlltllt ttx../xllltllttttx./.xthhhhhnntx./.xtxfffxfftx./.xtxfffxfftx./.xtffffffftx./..xgggggggx../.xlltooollx../.xfllotoofx../..xttgogtx.../..xhhxxhhx.../..xnnxxnnx.../..xxx..xxx...'.replace(
    ' ',
    '',
  ),
  '....xxxxx..../...xwwwwwx.../..xwwgggwwx../.xwwggygwwsx./.xwgggggggsx./.xwhhhhhhhsx./.xwxfffxffwx./.xwxfffxffwx./..xwffffwwx../.xwwlgglwwx../.xwslgglswx../.xfsllllsfx../.xswwggwwsx../.xwwwggwwwx../.xggggggggx../..xxx..xxx...',
]
const cache = {}
export function icon(k) {
  if (!cache[k]) {
    let hero = typeof k === 'number',
      c = canvas(13, hero ? 16 : 13)
    stamp(c.getContext('2d'), hero ? heroes[k] : icons[k], 0, 0)
    cache[k] = c.toDataURL()
  }
  return '<img class="sprite" alt="" src="' + cache[k] + '">'
}
const glyphs = {
  S: '3f/7f/70/70/3e/07/07/7f/7e',
  K: '73/77/7e/7c/78/7c/7e/77/73',
  Y: '77/77/77/3e/1c/1c/1c/1c/1c',
  B: '7e/7f/77/77/7e/77/77/7f/7e',
  O: '3e/7f/77/77/77/77/77/7f/3e',
  U: '77/77/77/77/77/77/77/7f/3e',
  N: '63/73/7b/7b/6f/6f/67/67/63',
  D: '7c/7e/77/77/77/77/77/7e/7c',
  I: '7f/7f/1c/1c/1c/1c/1c/7f/7f',
  L: '70/70/70/70/70/70/70/7f/7f',
  E: '7f/7f/70/70/7e/70/70/7f/7f',
}
export function logo() {
  let c = canvas(172, 73),
    ctx = c.getContext('2d')
  function word(s, y, colors) {
    let pts = []
    Array.from(s).forEach((l, i) =>
      glyphs[l].split('/').forEach((b, j) => {
        for (let k = 0; k < 7; k++)
          if (parseInt(b, 16) & (64 >> k)) pts.push([87 - s.length * 9 + i * 18 + k * 2, y + j * 2, j])
      }),
    )
    for (let [d, r, color] of [
      [4, 3, ink],
      [0, 3, ink],
      [3, 1, colors[4]],
      [0, 1, colors[3]],
      [0, 0, null],
    ])
      for (let [a, b, j] of pts)
        paint(ctx, a - r, b + d - r, 2 + r * 2, 2 + r * 2, color || colors[j < 1 ? 0 : j < 5 ? 1 : 2])
  }
  word('SKYBOUND', 10, ['#fff', '#fffde2', '#c9edff', '#7ea6e6', '#335bab'])
  word('ISLES', 36, ['#ffffd4', '#fff17e', '#ffbc30', '#e07b16', '#a14426'])
  for (let flip of [0, 1]) {
    ctx.save()
    if (flip) {
      ctx.translate(172, 0)
      ctx.scale(-1, 1)
    }
    for (let i = 0; i < 3; i++) {
      let x = 4 + i * 7,
        y = 36 + i * 7
      for (let j = 0; j < 6; j++) {
        let start = x + j + Math.floor(j / 3) * 2
        paint(ctx, start - 2, y + j - 2, 39 - start, 5, ink)
      }
      for (let j = 0; j < 6; j++) {
        let start = x + j + Math.floor(j / 3) * 2
        paint(ctx, start, y + j, 35 - start, 1, j > 3 ? '#7fabe6' : j > 1 ? '#c6efff' : '#fffde2')
      }
    }
    for (let i = 0; i < 29; i++) paint(ctx, 49 + i, 65, i === 0 ? 2 : 1, i > 8 ? 2 : 1, gold)
    ctx.restore()
  }
  stamp(ctx, icons.star, 80, 59)
  return '<img class="logo" alt="Skybound Isles" src="' + c.toDataURL() + '">'
}
const sea = ['#1587cf', '#32bdee', '#a1f7ff'],
  tree =
    '.....xxxxxx...../...xxllllllxx.../..xlllylllltlx../.xlllylllllttlx./.xllltllltltttx./xlllttlltttttttx/xlltlltlltttddtx/xttlltlltttdddtx/.xttttttddddddx./..xddttddddddx../....xxnhhhxx..../......xnohx...../......xnohx...../.....xnhhnx.....'
const boat =
  '......xx......./.....xwx......./....xwwxrx...../...xwwwxrrx..../..xwwwwxrrrx.../.xwwwwwxrrrrx../..xxxxoxxxxx.../xxxxxxoxxxxxxxx/xgggggggggggggx/.xonnnnnnnnnnx./..xhhhhhhhhhx../...xxxxxxxxx...'
const ship =
  '....xxxxxxx..../..xxryyrlyrxx../.xrroggrogrrrx./xryygggrgggyyrx/xroogggrgggoorx/.xrooggrogoorx./..xxxxxxxxxxx../....o.....o..../...xgggggggx.../..xnnnnnnnnnx../...xhhhhhhhx.../....xxxxxxx....'
const house =
  '.............rrr......../.............r........../............xx........../..........xxrrxx......../........xxrrffrrxx....../......xxrrffrrrrrrxx..../....xxrrrrrrrrrrrrrrxx../..xxrrrrrrrrrrrrrrrrrrxx/.xrrrrraaaaaaaaaaaarrrrx/..xxxxxxxxxxxxxxxxxxxx../...xggggwwwwwwwwggggx.../...xwccwwnnnnnnwwccwx.../...xwccwwnhhhhnwwccwx.../...xwwwwwnhhghnwwwwwx.../...xooooonhhh hnooooox.../...xxxxxxxxxxxxxxxxxx...'.replace(
    ' ',
    '',
  )
export const beasts = []
let monsters = new Image()
monsters.onload = () => {
  for (let i = 0; i < 16; i++) {
    let c = canvas(314),
      ctx = c.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(monsters, (i % 4) * 313.5, Math.floor(i / 4) * 313.5, 313.5, 313.5, 0, 0, 314, 314)
    let d = ctx.getImageData(0, 0, 314, 314)
    for (let j = 0; j < d.data.length; j += 4)
      if (d.data[j + 1] > 1.25 * Math.max(d.data[j + 2], d.data[j]) + 20) d.data[j + 3] = 0
    ctx.putImageData(d, 0, 0)
    beasts.push(c)
  }
}
monsters.src = 'monsters.png'
export function objectAt(s, map, x, y) {
  return map.objects.find((o) => o.x === x && o.y === y && !flag(s, o.k, o.id))
}
const themes = {
  coast: ['#94d757', '#67bc51', '#c6ed68', '#3ca55c'],
  wood: ['#68bd65', '#43955b', '#a7da5c', '#236f5b'],
  cave: ['#68659a', '#484574', '#8f8dc9', '#25244f'],
  fire: ['#a35253', '#863f50', '#ef9660', '#48203e'],
  ruins: ['#d0ad78', '#b38968', '#ffe0a2', '#7a5a55'],
  palace: ['#b5caef', '#899ed1', '#fff9dc', '#495895'],
  sea: [...sea, '#135889'],
  sky: ['#6dbef7', '#529fe7', '#d8faff', '#6e8bd6'],
}
export function draw(c, s, map, tick = 0, full = false, route = []) {
  const ctx = c.getContext('2d'),
    n = full ? map.size : 11,
    u = 16
  if (c.width !== n * u) c.width = c.height = n * u
  ctx.imageSmoothingEnabled = false
  const start = (x) => Math.max(0, Math.min(map.size - n, x - Math.floor(n / 2))),
    ox = start(s.x),
    oy = start(s.y)
  c.dataset.x = ox
  c.dataset.y = oy
  const env = biome(s.r, s.f),
    [base, shade, lit, deep] =
      themes[s.f ? env : ['coast', 'coast', 'cave', 'fire', 'coast', 'ruins', 'sky', 'palace'][s.r]],
    water = ['sea', 'sky'].includes(env)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let a = i + ox,
        b = j + oy,
        x = i * u,
        y = j * u,
        tile = map.tiles[b][a],
        hash = (a * 31 + b * 91 + a * b * 73) % 151
      let coast = !tile && !s.f && (a === 0 || a === 14 || b < 2 || b > 12)
      let color = tile === 2 ? '#f3cd82' : coast ? sea[0] : tile ? base : deep
      paint(ctx, x, y, 16, 16, color)
      if (tile || coast) {
        for (let k = 0; k < 3; k++) {
          let xx = x + ((hash + k * 7) % 11),
            yy = y + ((hash * 7 + k * 5) % 15)
          paint(
            ctx,
            xx,
            yy,
            water || coast ? 4 : 2,
            1,
            tile === 2 ? '#e9b974' : coast ? sea[1] : k === tick % 5 ? lit : shade,
          )
        }
        if (tile === 1 && hash % 9 === 0 && ['coast', 'wood'].includes(env)) {
          stamp(ctx, 'w.w../.g..w/w.w.g/.t..t', x + 3, y + 6, { w: hash % 2 ? '#fff' : '#ff9078' })
        }
        if (tile === 1 && !map.tiles[b - 1]?.[a]) paint(ctx, x, y, 16, 2, shade)
      } else if (env === 'coast' || env === 'wood') {
        stamp(ctx, tree, x, y, {
          x: '#164958',
          d: '#166554',
          t: env === 'wood' ? '#198465' : '#30a45a',
          l: env === 'wood' ? '#65bd59' : '#8adb4e',
        })
      } else if (env === 'sea') {
        paint(ctx, x, y, 16, 16, base)
        paint(ctx, x + 1, y + 4, 14, 10, '#59dbdd')
        paint(ctx, x + 3, y + 5, 10, 8, '#fff2b2')
        stamp(
          ctx,
          hash % 2
            ? '....xx..../...xttx.../..xtlltx../.xttllttx./xttllylttx/.xxxttxxx./....no..../...no.....'
            : '....xx..../..xxvvxx../.xwssssvx./.xssvvddx./xsvvdddddx/.xxxxxxxx.',
          x + 3,
          y + 2,
        )
      } else if (env === 'sky') {
        paint(ctx, x, y, 16, 16, lit)
        paint(ctx, x + 2, y + 3, 12, 10, '#fff')
        paint(ctx, x, y + 7, 16, 4, '#fff')
      } else {
        paint(ctx, x + 1, y + 1, 14, 12, shade)
        paint(ctx, x + 2, y + 1, 12, 3, base)
        paint(ctx, x + 3, y + 5, 9, 5, deep)
        paint(ctx, x + 5, y + 4, 7, 4, shade)
        if (hash % 5 === 1)
          stamp(ctx, '..c../.cw c./ccbcc/.bbb.'.replace(' ', ''), x + 4, y + 4, {
            c: env === 'fire' ? 'orange' : lit,
            b: base,
          })
      }
      if (route.some((q) => q[0] === a && q[1] === b)) paint(ctx, x + 6, y + 6, 4, 4, cream)
    }
  const lens = stats(s).lens
  for (let { k, x: a, y: b, id } of map.objects) {
    if (flag(s, k, id)) continue
    let x = (a - ox) * 16,
      y = (b - oy) * 16
    if (k === 'house') {
      if (a < ox - 2 || a > ox + n + 2 || b < oy - 2 || b > oy + n + 2) continue
      ctx.save()
      ctx.translate(x - 16, y - 16)
      ctx.scale(2, 2)
      stamp(ctx, house, 0, 0, { r: ['#e7563e', '#4290d3', '#95479c', '#dc603b'][s.r % 4] })
      ctx.restore()
      continue
    }
    if (k === 'secret' && !lens) {
      if (tick % 4 === 0) stamp(ctx, '.y./ywy/.y.', x + 6, y + 6)
      continue
    }
    if (['quest', 'elder', 'shop'].includes(k)) {
      stamp(ctx, heroes[k === 'shop' ? 2 : k === 'elder' ? 3 : id], x + 1, y, {
        n: '#fbad3e',
        l: '#36ded1',
        m: '#a859ae',
        w: k === 'elder' ? cream : '#8ad8ff',
      })
      if ((k === 'elder' && !zone(s).active) || (k === 'quest' && zone(s).quests[id] < 2))
        stamp(ctx, 'xxxxx/xgggx/xgggx/xxgxx/xxxxx/xxgxx/xxxxx', x + 6, y - 7 - (tick % 2), {
          g: k === 'elder' ? gold : '#5bf9ff',
        })
      if (k === 'shop') stamp(ctx, icons.bag, x + 1, y - 11)
    } else if (k === 'exit' || k === 'side') {
      stamp(
        ctx,
        '.....xxx...../....xxyxx..../...xxygyxx.../..xxygggyxx../.xxygggggyxx./xxxxxgggxxxxx/....xgggx..../....xgggx..../....xxxxx....',
        x + 1,
        y + 3 - (tick % 2),
        { g: k === 'side' ? '#69eaff' : cleared(s) ? '#80ff89' : gold },
      )
    } else if (k === 'port') stamp(ctx, boat, x, y + 2)
    else if (k === 'elite' || k === 'boss') {
      if (beasts.length)
        ctx.drawImage(beasts[k === 'boss' ? 8 + ((s.r + (s.f === 9 ? 4 : 0)) % 8) : 4], x - 2, y - 4, 21, 21)
      else stamp(ctx, icons.sword, x, y)
    } else if (k === 'rune' || k === 'riddle' || k === 'tablet') {
      paint(ctx, x + 1, y + 1, 14, 14, ink)
      paint(ctx, x + 2, y + 2, 12, 12, k === 'rune' ? ['#c67733', '#167ac3', '#319453'][id] : '#536084')
      ctx.fillStyle = cream
      ctx.font = 'bold 11px monospace'
      ctx.fillText(k === 'riddle' ? '?' : k === 'tablet' ? '≡' : runes[id][0], x + 5, y + 12)
    } else
      stamp(
        ctx,
        icons[{ camp: 'heart', key: 'gem', chest: 'chest', secret: 'star', relic: 'book' }[k]],
        x + 1,
        y + 1 + (tick % 2),
      )
  }
  let x = (s.x - ox) * 16,
    y = (s.y - oy) * 16
  paint(ctx, x + 1, y + 12, 14, 4, '#14204366')
  if (full) {
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.strokeRect(x - 2, y - 2, 20, 20)
  }
  stamp(ctx, env === 'sea' ? boat : env === 'sky' ? ship : heroes[s.c], x + 1, y)
  stamp(ctx, 'xxxxxxx/.xgggx./..xgx../...x...', x + 4, y - 6 - (tick % 2))
}
