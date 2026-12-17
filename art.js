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
  coin: '....xxxxx..../..xxgyyygxx../.xgywwyyggox./.xyygggggyox./xgygnnnnnggox/xywgngygnggox/xyygnnygnggox/xyygngggnggox/xgygnnnnnggox/.xygggggggox./.xoggggggoox./..xxoooooxx../....xxxxx....',
  rime: '.....xcx...../..x..xwx..x../.xcx.xwx.xcx./..xcsxwxs cx../...xswwwsx.../xxxxywcwyxxxx/xcwwwcbcwwwcx/xxxxywcwyxxxx/...xswwwsx.../..xc sxwxs cx../.xcx.xwx.xcx./..x..xwx..x../.....xcx.....'.replaceAll(
    ' ',
    '',
  ),
  garnet:
    '.....xxx...../.xx.xg ygx.xx./xmxgyyr yggxmx/xmxyrwr ragxmx/xmxgwr rragxmx/.xmg rrrragmx./..xg rrrragx../...xgraagx.../....xgagx..../.....xgx...../.....xrx...../.....xxx...../.............'.replaceAll(
      ' ',
      '',
    ),
  paw: '...xx..xx..../..xwwxxwwx.../..xppxxppx.../xx.xx..xx.xx./xwx..xx..xwx./xpx.xwwx.xpx./.xxxwsswxxx../..xwwppwwx.../.xwppggppwx../.xsppyyppsx../..xssppssx.../...xxxxxx..../.............',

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
const tokens = { argument: 44, glass: 45, cup: 46, nimbus: 40, tuppence: 41, sol: 42 }
export function icon(k) {
  if (tokens[k]) {
    if (!cache.star) icon('star')
    return '<img class="sprite" alt="" data-token="' + k + '" src="' + (cache[k] || cache.star) + '">'
  }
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
function atlas(file, offset) {
  const sprites = new Image()
  sprites.onload = () => {
    const w = sprites.naturalWidth / 4,
      h = sprites.naturalHeight / 4
    for (let i = 0; i < 16; i++) {
      const c = canvas(314),
        ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(sprites, (i % 4) * w, Math.floor(i / 4) * h, w, h, 0, 0, 314, 314)
      if (offset === 32 && i >= 8) {
        // The tips of the wings just cross the last grid seam.
        ctx.clearRect(0, i >= 12 ? 0 : 306, 314, i >= 12 ? 12 : 8)
      }
      const d = ctx.getImageData(0, 0, 314, 314)
      for (let j = 0; j < d.data.length; j += 4)
        if (d.data[j + 1] > 1.25 * Math.max(d.data[j + 2], d.data[j]) + 20) d.data[j + 3] = 0
      ctx.putImageData(d, 0, 0)
      beasts[offset + i] = c
      for (const [id, n] of Object.entries(tokens))
        if (n === offset + i) {
          const thumb = canvas(64)
          thumb.getContext('2d').drawImage(c, 0, 0, 64, 64)
          cache[id] = thumb.toDataURL()
          for (const img of document.querySelectorAll('[data-token="' + id + '"]')) img.src = cache[id]
        }
    }
  }
  sprites.src = file
}
atlas('monsters.png', 0)
atlas('tempest.png', 16)
atlas('seventh.png', 32)
export function paintSprite(c, index) {
  if (!c?.isConnected) return
  if (!beasts[index]) return setTimeout(() => paintSprite(c, index), 120)
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.drawImage(beasts[index], 0, 0, c.width, c.height)
}
export const actor = (id) =>
  '<canvas class="actor" aria-hidden="true" width="160" height="160" data-actor="' + id + '"></canvas>'
export function paintActors(root) {
  for (const c of root.querySelectorAll('[data-actor]')) paintSprite(c, 16 + Number(c.dataset.actor))
}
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
      if (beasts[4])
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

// Tiny deckhands. The pets are a pearl slime, a bat, a seedling and a fire fox.
Object.assign(icons, {
  mochi:
    '.....xxx...../....xwcxx..../....xxxx..x../..xxccccxxgx./.xcwccccccxx./xcwcccccccccx/xcccccccccccx/xccxccccc xccx/xppxcccccxppx/xbcccxzxcccbx/.xbbcccccbbx./.xbbbxxxbbbx./..xxx...xxx..'
      .replace(' ', '')
      .replace('z', 'w'),
  kiko: '............./.x..x...x..x./xpxxpxxxpxxpx/xmpmmpppmm pmx/xmmmmmpmmmmmx/xmxgxmxxgxmx./.xxgxmxxgxx../..xmmwwwmmx../...xmmwmmx.../....xmmmx..../.....xxx.....'.replace(
    ' ',
    '',
  ),
  sprig:
    '..xxx...xxx../.xlltx.xlltx./..xtltxlltx../...xxxxxxx.../..xllyylllx../.xllyylllltx./xllyllllllltx/xllxllwllxltx/xllxllwllxltx/.xttllwllttx./..xtttttttx../..xggxxxggx../...xx...xx...',
  flick:
    '.xx.......xx./.xox.....xox./.xyoxxxxoxyx./.xgoogoogogx./.xogggggggox./.xogxgggxgox./.xwgxgggxgwx./..xwwgxwwwx.x/...xwwwwwxxgx/...xowwwoxygx/..xgoxxogxox./..xggxxggxx../...xx..xx....',
  die: '..xxxxxxxxx../.xwwwwwwwwwx./xwwwwwwwwwwsx/xwwxxwwwxxwsx/xwwxxwwwxxwsx/xwwwwwwwwwwsx/xwwwwxxwwwwsx/xwwwwxxwwwwsx/xwwxxwwwxxwsx/xwwxxwwwxxwsx/xwwwwwwwwwwsx/.xsssssssssx./..xxxxxxxxx..',
})
// Island hosts share an overworld-sized silhouette. Separate headpieces
// keep the speakers recognizable on small screens.
const hosts = [
  ['...xxxx..xx../..xwsswxxwsx./.xwwwwsswsx../.xsswwwwwsx../.xwwsxxwwsx../.xssffffssx..', 's', 'd', 'r'],
  ['.........xx../...xxxx.xwx../.xxddddxwx.../xdddgggdddx../xxxxxxxxxxxx./.xnnffffnnx..', 'n', 'd', 'g'],
  ['.xx.......xx./..xp..x..px../...xpppppx.../..xwwvvvwwx../.xwwvwwwvwwx./.xvvffffvvx..', 'v', 'm', 'p'],
  ['...xxxxx...../..xnnnnnxx.../.xgxxggxxgx../.xyccyyccyx../.xgxxggxxgx../.xnrffffrnx..', 'n', 'a', 'o'],
  ['.....xx....../....xggx...../..xxgyygxx.../.xttccgcttx../.xcttttttcx../.xttffffttx..', 't', 't', 'g'],
  ['....xxxxx..../..xxnnnnnx.../.xnxxnnnxxn../.xgswgggswgx./.xgggnnngggx./.xnhffffhnx..', 'n', 'b', 'g'],
  ['....xxxxx..../...xwwwwwx.../..xwwgggwwx../.xwggyyyggwx./.xwwssssswwx./.xwwffffwwx..', 'w', 's', 'b'],
  ['.x....x....x./.xg..xgx..gx./.xyggyyyggyx./..xwwwwwwwx../.xwwswwswwx../.xssffffssx..', 's', 'p', 'g'],
]
export function host(r) {
  const key = 'host' + r
  if (!cache[key]) {
    const c = canvas(13, 16),
      g = c.getContext('2d')
    const [hat, hair, coat, trim] = hosts[r]
    stamp(
      g,
      '..xhxfffxhx../..xhfffffhx../..xxwfffwxx../..xttwwwttx../.xtcctwtcctx./.xfcctgtccfx./..xcctttccx../..xttxxxttx../..xnnx.xnnx../..xxxx.xxxx..',
      0,
      6,
      { h: palette[hair], c: palette[coat], t: palette[trim] },
    )
    if (r === 0) stamp(g, '.xsggxfxggsx./..xywyxywyx..', 0, 5)
    if (r === 2) {
      stamp(g, 'xp.........px/xwp.......pwx/.xww.....wwx.', 0, 8)
    }
    if (r === 3) stamp(g, '..xnnfffnnx../..xnonononx../...xnnnnnx...', 0, 8)
    stamp(g, hat, 0, 0)
    cache[key] = c.toDataURL()
  }
  return icon(key)
}

export function portrait(id) {
  if (id >= 8) return icon(['mochi', 'kiko', 'sprig', 'flick', 'nimbus', 'tuppence', 'sol'][id - 8])
  const key = 'crew' + id
  if (!cache[key]) {
    const c = canvas(13, 16)
    const shade = ['c', 'p', 'v', 'r', 'b', 'g', 'l', 's'][id]
    stamp(c.getContext('2d'), heroes[[0, 2, 1, 0, 3, 2, 3, 1][id]], 0, 0, {
      n: palette[shade],
      p: palette[shade],
      l: palette[shade],
      b: palette[shade],
      g: palette[shade],
    })
    cache[key] = c.toDataURL()
  }
  return icon(key)
}

// Small, layered battlefields are drawn at native pixel resolution and cached.
const skies = [
  [
    '#1486ee',
    '#66dffe',
    '#ffd96e',
    '#3fa8d6',
    '#337db8',
    '#0d90d1',
    '#55deff',
    '#8ee053',
    '#358e44',
    '#975238',
  ],
  [
    '#2060bd',
    '#ffd8a1',
    '#fff38f',
    '#7d84c4',
    '#405b91',
    '#167cc8',
    '#50e3ff',
    '#efc964',
    '#d5995c',
    '#92503c',
  ],
  [
    '#171635',
    '#7954c0',
    '#ef97ff',
    '#523883',
    '#392669',
    '#5235b1',
    '#22eded',
    '#b4b8fe',
    '#715eb1',
    '#35234b',
  ],
  [
    '#782359',
    '#ff8540',
    '#fff079',
    '#cc4543',
    '#842543',
    '#f74626',
    '#ffd755',
    '#664153',
    '#432843',
    '#281b38',
  ],
  [
    '#1d70ae',
    '#64eee4',
    '#cdffcd',
    '#51b4bb',
    '#167685',
    '#318dc5',
    '#8ef8ed',
    '#7ee352',
    '#12705f',
    '#373257',
  ],
  [
    '#cb4362',
    '#ffda79',
    '#fff7a5',
    '#e39265',
    '#ad5461',
    '#d66248',
    '#ffd685',
    '#ffdb73',
    '#c6744b',
    '#623455',
  ],
  [
    '#4651bb',
    '#92edff',
    '#fff8c8',
    '#858cee',
    '#6574c8',
    '#a6d6ff',
    '#f6fff7',
    '#f7f4ff',
    '#aea1fa',
    '#6756b2',
  ],
  [
    '#241b55',
    '#b45bbe',
    '#ffc787',
    '#8949a3',
    '#672f78',
    '#562d98',
    '#fea2ff',
    '#edc9ff',
    '#9c75e8',
    '#462065',
  ],
]
const scenery = []
export function landscape(r) {
  if (scenery[r]) return scenery[r]
  const c = canvas(180, 110),
    g = c.getContext('2d'),
    [sky, mist, sun, far, near, waves, foam, turf, soil, rock] = skies[r]
  const rect = (x, y, w, h, col) => paint(g, Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h), col)
  const noise = (i) => (Math.imul(i * 317 + 573 + r * 67, 1103515245) >>> 16) % 101
  const grad = g.createLinearGradient(0, 0, 0, 80)
  grad.addColorStop(0, sky)
  grad.addColorStop(1, mist)
  rect(0, 0, 180, 110, grad)
  function orb(x, y, n, col) {
    for (let j = -n; j <= n; j++) {
      const b = Math.round(Math.sqrt(n * n - j * j))
      rect(x - b, y + j, 2 * b + 1, 1, col)
    }
  }
  orb(56, 32, 14, sun)
  if (r === 7) orb(59, 29, 13, sky)
  for (let i = 0; i < 55; i++) rect(noise(i) * 1.8, noise(i * 3) % 54, 1, 1, '#ffffff85')
  for (let i = 1; i < 9; i++) {
    const x = noise(i) * 1.9 - 19,
      y = 9 + (noise(i * 4) % 39)
    for (let j = 0; j < 6; j++) {
      const h = 2 + (noise(i * 6 + j) % 7)
      rect(x + 5 * j, y - h, 10, h, '#ffffff91')
      rect(x + 5 * j, y - h, 10, 2, '#fffadd')
    }
    rect(x - 8, y, 48, 2, '#ffffff66')
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let x = 0; x < 180; x++) {
      const y = Math.floor(
        58 +
          layer * 10 +
          8 * Math.sin(x / 10 + r + layer * 10) +
          4 * Math.sin(x / 4) +
          (noise(x + layer * 13) % 3),
      )
      rect(x, y, 1, 85 - y, layer ? near : far)
      if (y < 54 && !layer) rect(x, y, 1, 54 - y, foam)
      if (r === 2) {
        rect(x, 0, 1, 10 + (noise(Math.floor(x / 4)) % 21), near)
        rect(x, 0, 1, noise(x) % 11, sky)
      }
    }
  }
  rect(0, 77, 180, 33, waves)
  for (let j = 0; j < 120; j++)
    rect(noise(j * 2) * 1.8, 77 + (noise(j * 7) % 33), (noise(j) % 9) + 2, 1, foam)
  function cliff(x, y, w) {
    rect(x, y + 3, w, 40, rock)
    for (let i = x + 1; i < x + w - 2; i += 4) {
      rect(i, y + 2, 3, 7 + (noise(i) % 24), '#00000030')
      rect(i, y, 4, 5 + (noise(i) % 9), soil)
      rect(i + 1, y + 4, 1, noise(i) % 14, '#fff4cc55')
      if (i % 3) rect(i, y - 2, 2, 2, turf)
    }
    rect(x, y, w, 3, turf)
    rect(x + 1, y, w - 2, 1, '#ffffbd')
  }
  cliff(12, 74, 69)
  if (r === 0 || r === 4) {
    stamp(g, tree, 18, 59)
    stamp(g, tree, 56, 57)
    stamp(g, house, 33, 59)
    rect(65, 50, 9, 24, cream)
    rect(71, 51, 3, 23, '#9bc1f2')
    rect(65, 59, 9, 6, '#ff5544')
    rect(64, 49, 11, 3, ink)
    rect(66, 44, 7, 5, gold)
    rect(68, 44, 3, 5, cream)
    for (let i = 0; i < 6; i++) rect(63 + i, 44 - i, 13 - i * 2, 1, '#ec4545')
  } else if (r === 1) {
    stamp(g, boat, 21, 62)
    stamp(g, boat, 54, 61)
    stamp(g, boat, 95, 68)
  } else if (r === 2 || r === 3) {
    for (let k = 0; k < 5; k++) {
      const x = 22 + k * 10
      for (let j = 0; j < 22 + (noise(k) % 14); j++)
        rect(x + j / 7, 73 - j, Math.min(7, 1 + (26 - j) / 3), 1, k % 2 ? sun : foam)
    }
  } else {
    for (let i = 0; i < 5; i++) {
      let x = 20 + i * 11,
        h = [19, 28, 38, 28, 19][i]
      rect(x, 74 - h, 8, h, cream)
      rect(x + 4, 74 - h, 4, h, soil)
      rect(x + 2, 78 - h, 3, 7, near)
      rect(x - 1, 72 - h, 10, 3, gold)
      for (let k = 0; k < 8; k++) rect(x - 1 + k / 2, 71 - h - k, 10 - k, 1, near)
    }
    stamp(g, ship, 78, 33)
  }
  cliff(-4, 93, 80)
  cliff(92, 93, 95)
  for (const x of [0, 8, 162, 174]) stamp(g, tree, x - 4, 80, { l: turf, t: soil, d: rock, y: foam })
  scenery[r] = c.toDataURL()
  return scenery[r]
}

// Relics use the same 13-pixel grid as the other pack pieces.
Object.assign(icons, {
  dial: '.....xxx...../...xxgygxx.../..xgggygggx../.xgwwxrwwogx./.xgwxrwwwsgx./xgywrxrwwsygx/xgywwrgwwsygx/xgowwxdbwso gx/.xgswdbssogx./.xgossdsoogx./..xgggogggx../...xxgogxx.../.....xxx.....'.replaceAll(
    ' ',
    '',
  ),
  conch:
    '......xxxxx../....xxwwcccx./...xwccbbbcx./..xwcbxwwwbcx/.xwcbxwcbbbcx/.xwcbxwcxcbdx/.xwcbdxbxxdx./xwcbbddxxdx../xwwccbbxxx.../xwbwwxx....../.xwbx......../..xx.........',
  pin: 'x...........x/xpx.......xpx/xppxx.g.xxppx/xpwmxxyxxmwpx/xmpwmxgxm wpmx/.xmmmxgxm mmx./..xppxgxppx../.xpmxxyxxmpx./.xmwx.g.xwmx./..xx..s..xx../......s....../......v......'.replaceAll(
    ' ',
    '',
  ),
  seal: '...xxxxxxx.../..xrrrfrrax../.xrfggrrraax./xrfggyggrraax/xrfgywyggrrax/xrgggygggraax/xarrggggrraax/.xarrrrraaax./..xxaaaaaxx../..xsgxxxgsx../.xgsx...xsgx./.xgx.....xgx./.xx.......xx.',
  drum: '...xxxxxxx.../.xxwyyyyywxx./xgyywwwwyyggx/xgggyyyyygogx/xorxgggggxrox/xgrrrxxxrrrgx/xowrwrwrwrwox/xgrwrwrwrwrgx/xoyrrryrrryox/.xgggggggggx./..xooooooox../...xxxxxxx...',
  brass:
    '..xxxxx....../.xggyggx...../xgywwyygx..../xgox.xxgx..../xggxxxggx..../.xogggogx..../..xxxxxggx.../......xgggx../.......xgggx./.......xgoggx/.......xxgggx/.........xgox/..........xx.',
  spool:
    '.....xxx...../....xcycx..../...xcgygcx.../..xcyyywgcx../.xcccywwwccx./..xbbgywbbx../...xbbgbbx.../....xbgbx..../.....xgx..g../......g..gg../.....g.gg..../....gg......./..gg.........',
  prism:
    '......x....../.....xyx...../....xwgcx..../...xwwgcbx.../..xwwygccbx../.xsssgbccbbx./xpppygggypppx/.xmppycypmmx./..xmmpgpmmx../...xvmgmvx.../....xvgvx..../.....xyx...../......x......',
})
const charts = []
export function chart(r, relic) {
  if (charts[r]) return charts[r]
  const c = canvas(180, 78),
    g = c.getContext('2d')
  const [sky, mist, sun, far, near, sea, foam, turf, soil, rock] = skies[r]
  const rect = (...args) => paint(g, ...args)
  const shade = g.createLinearGradient(0, 0, 0, 78)
  shade.addColorStop(0, near)
  shade.addColorStop(1, sea)
  rect(0, 0, 180, 78, shade)
  for (let i = 0; i < 128; i++) {
    const x = (i * 137 + 19 * r) % 181,
      y = (i * i * 41 + 11 * i + 7 * r) % 79
    rect(x, y, 2 + (i % 6), 1, i % 4 ? '#ffffff30' : '#14204333')
    if (i % 13 === 2) rect(x + 3, y - 1, 4, 1, foam)
  }
  function island(x, y, w, h) {
    for (let dy = -h; dy <= h; dy++) {
      const n = Math.floor(w * Math.sqrt(1 - (dy / h) ** 2))
      rect(x - n - 5, y + dy + 2, 2 * n + 10, 3, foam)
    }
    for (let dy = -h; dy <= h; dy++) {
      const n = Math.floor(w * Math.sqrt(1 - (dy / h) ** 2))
      rect(x - n - 2, y + dy, 2 * n + 4, 5, rock)
      rect(x - n - 1, y + dy, 2 * n + 2, 4, soil)
      rect(x - n, y + dy, 2 * n + 1, 2, turf)
      if (n > 10 && dy % 2 === 0) {
        const px = x - n + (((dy + h) * 13) % (n * 2 - 2))
        rect(px, y + dy, 2, 1, cream)
        rect(x - n + 3, y + dy, 3, 1, soil)
      }
    }
  }
  for (const sign of [1, -1]) {
    const color = sign === 1 ? gold : '#84ffcb'
    for (let i = 1; i <= 9; i++) {
      const x = 89 + sign * 4 * i,
        y = 57 - Math.round(28 * Math.sin(i / 6))
      rect(x - 1, y, 4, 4, ink)
      rect(x, y, 2, 3, color)
    }
  }
  island(32, 26, 26, 8)
  island(148, 26, 26, 8)
  island(7, 75, 19, 8)
  island(174, 77, 28, 10)
  const leaves = { l: turf, t: soil, y: mist, d: rock }
  for (const [x, y] of [
    [1, 58],
    [12, 62],
    [151, 63],
    [166, 57],
    [9, 12],
    [39, 8],
    [49, 14],
    [119, 11],
    [159, 14],
  ])
    stamp(g, tree, x, y, leaves)
  stamp(g, house, 20, 10)
  // A ruined arch shelters the item that the hero describes.
  for (const x of [132, 154]) {
    rect(x, 11, 7, 18, ink)
    rect(x + 1, 12, 5, 15, cream)
    rect(x + 4, 13, 2, 14, '#8495ba')
    rect(x - 1, 10, 9, 4, ink)
    rect(x, 11, 7, 2, sun)
  }
  rect(130, 6, 33, 5, ink)
  rect(131, 7, 31, 3, cream)
  stamp(g, icons[relic], 140, 12)
  stamp(g, icons.star, 134, 0)
  stamp(g, icons.star, 148, 0)
  for (let i = 0; i < 5; i++) {
    const x = i * 23 + 31,
      y = (i % 2) * 7 + 46
    stamp(g, '..ww../.wsww./wwwwww/ssssss', x, y)
  }
  stamp(g, r >= 5 ? ship : boat, 83, 52)
  rect(83, 65, 15, 1, cream)
  rect(79, 67, 6, 1, foam)
  rect(93, 68, 7, 1, foam)
  charts[r] = c.toDataURL()
  return charts[r]
}

// Gullhaven is assembled from saved projects on a 208 × 108 pixel stage.
export function village(s) {
  const c = canvas(208, 108),
    g = c.getContext('2d'),
    has = (i) => s.tide.town.includes(i)
  const rect = (x, y, w, h, color) => paint(g, Math.round(x), Math.round(y), w, h, color)
  const sky = g.createLinearGradient(0, 0, 0, 70)
  sky.addColorStop(0, '#383788')
  sky.addColorStop(0.55, '#e175a5')
  sky.addColorStop(1, '#ffe49c')
  rect(0, 0, 208, 70, sky)
  for (let y = -14; y <= 14; y++) {
    const x = Math.round(Math.sqrt(196 - y * y))
    rect(149 - x, 42 + y, 2 * x + 1, 1, cream)
  }
  for (let i = 0; i < 56; i++) {
    const x = (i * 71) % 208,
      y = (i * i * 23) % 45
    rect(x, y, 1, 1, cream)
    if (i % 7 === 0) rect(x, y + 14, 25, 2, '#ffd199')
  }
  for (let x = 0; x < 208; x++) {
    const y = 45 + Math.round(6 * Math.sin(x * 0.1) + Math.cos(x * 0.32) * 2)
    rect(x, y, 1, 64 - y, '#8863aa')
    rect(x, y + 9, 1, 64 - y, '#554c92')
  }
  rect(0, 62, 208, 46, '#3265ad')
  for (let i = 0; i < 130; i++) {
    const x = (i * 73) % 208,
      y = ((i * 29) % 45) + 63
    rect(x, y, 3 + (i % 11), 1, Math.abs(x - 145) < 14 ? '#ffcb86' : i % 3 ? '#5da6c3' : '#254c94')
  }
  function shore(x, y, w, h) {
    for (let j = -h; j <= h; j++) {
      const z = Math.round(w * Math.sqrt(1 - (j / h) ** 2))
      rect(x - z - 3, y + j + 7, z * 2 + 6, 3, '#7efaff')
      rect(x - z, y + j + 1, z * 2, 7, '#583657')
      rect(x - z, y + j + 1, z * 2, 3, '#d97a48')
      rect(x - z, y + j, z * 2, 2, '#83b557')
      if (j % 3 === 0) rect(x - z + 3, y + j, z, 1, '#b8d463')
    }
  }
  shore(70, 68, 88, 18)
  shore(188, 62, 18, 7)
  for (let x of [1, 10, 34, 59, 88, 113, 175, 194, 130, 8, 52])
    stamp(g, tree, x - 5, x === 52 || x === 8 ? 64 : 44, { l: '#a3d65d', t: '#347769', d: '#264568' })
  if (has(0)) {
    for (let i = 0; i < 36; i++) {
      rect(182 + Math.floor(i / 13), 61 - i, 14 - 2 * Math.floor(i / 13), 1, ink)
      rect(183 + Math.floor(i / 13), 61 - i, 12 - 2 * Math.floor(i / 13), 1, i % 14 < 7 ? cream : '#e64147')
    }
    rect(181, 24, 16, 4, ink)
    rect(183, 17, 12, 7, ink)
    rect(185, 18, 8, 6, '#fff685')
    for (let i = 0; i < 7; i++) rect(181 + i, 16 - i, 16 - i * 2, 1, '#ef4d45')
    for (let i = 0; i < 100; i++)
      rect(187 - i, 20 - Math.floor(i / 14), 1, 3 + Math.floor(i / 7), '#fff7bf66')
  }
  for (const [id, x, y, color] of [
    [2, 25, 41, '#ef664e'],
    [3, 66, 40, '#5373e2'],
    [4, 103, 46, '#218868'],
    [6, 36, 60, '#c84fa0'],
  ]) {
    if (!has(id)) {
      for (let j = 0; j < 4; j++) rect(x + j * 6, y + 14, 4, 3, '#a08864')
      continue
    }
    rect(x + 17, y + 2, 4, 7, ink)
    stamp(g, house, x, y, { r: color, w: '#ffe9b4' })
    rect(x + 5, y + 11, 3, 3, '#fff579')
    rect(x + 16, y + 11, 3, 3, '#fff579')
    if (id === 2) for (let i = 1; i < 5; i++) rect(x + 17 - i, y + 2 - i * 3, i + 2, 2, '#fff1d9bb')
    if (id === 6) stamp(g, icons[['star', 'gem', 'crown', 'die'][s.tide.trophy]], x + 4, y - 6)
  }
  if (has(1)) {
    for (let i = 0; i < 12; i++) rect(92 + i, 78 + i, 4, 6, '#9d513b')
    rect(102, 89, 44, 4, ink)
    for (let i = 0; i < 11; i++) rect(102 + 4 * i, 87, 3, 4, '#f6ac56')
    stamp(g, boat, 129, 76)
  }
  if (has(5)) {
    stamp(g, ship, 70, 10)
    rect(62, 15, 7, 1, cream)
    rect(58, 17, 8, 1, cream)
  }
  for (const [i, id] of (s.roster || []).filter((id) => id < 8).entries()) {
    const x = [13, 72, 93, 119, 51, 57, 30, 83][i],
      y = [58, 58, 63, 57, 43, 60, 56, 68][i]
    stamp(g, heroes[[0, 2, 1, 0, 3, 2, 3, 1][id]], x, y, { b: palette['cpvrbgls'[id]] })
  }
  if (has(4)) stamp(g, icons.mochi, 110, 62)
  return c.toDataURL()
}
export function lostSky() {
  if (scenery[8]) return scenery[8]
  const c = canvas(180, 110),
    g = c.getContext('2d')
  const sky = g.createLinearGradient(0, 0, 0, 110)
  sky.addColorStop(0, '#100d40')
  sky.addColorStop(0.54, '#533782')
  sky.addColorStop(0.78, '#ff7bac')
  sky.addColorStop(1, '#0e143d')
  paint(g, 0, 0, 180, 110, sky)
  for (let i = 0; i < 96; i++) {
    let x = (i * 73) % 180,
      y = (i * 17) % 81
    paint(g, x, y, 1, 1, cream)
    if (i % 9 === 0) paint(g, x - 1, y, 3, 1, '#ffe8c1')
  }
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = ['#ffffff86', '#85e8ff', '#dbc0ff'][i]
    g.beginPath()
    g.arc(91, 40, 21 + i * 9, 0, Math.PI * 2)
    g.stroke()
  }
  stamp(g, icons.die, 85, 34)
  for (let x = 0; x < 180; x++) {
    const y = 70 + Math.round(Math.sin(x * 0.25) * 2 + Math.sin(x * 0.128) * 7)
    paint(g, x, y, 1, 17, '#502279')
    paint(g, x, 82, 1, 28, '#211d55')
    if (x > 72 && x < 110) continue
    paint(g, x, 93, 1, 18, '#632b70')
    paint(g, x, 93, 1, 4, '#d15594')
    paint(g, x, 93, 1, 1, '#fff7af')
  }
  for (let i = 0; i < 32; i++) paint(g, (i * 27) % 174, 82 + (i % 11), 7, 1, '#74c4e3')
  scenery[8] = c.toDataURL()
  return scenery[8]
}
export function passageMap(r) {
  const c = canvas(180, 102),
    g = c.getContext('2d')
  const [, , sun, , near, sea, foam, turf, soil] = skies[r]
  const shade = g.createLinearGradient(0, 0, 0, 102)
  shade.addColorStop(0, sea)
  shade.addColorStop(1, near)
  paint(g, 0, 0, 180, 102, shade)
  for (let i = 0; i < 105; i++) paint(g, (i * 23) % 173, (i * 29) % 102, 3 + (i % 8), 1, '#ffffff3c')
  for (const x of [24, 68, 112, 156]) {
    for (let j = 0; j < 18; j++) {
      const y = 82 - j * 4,
        u = Math.round(90 + (x - 90) * Math.sin(j * 0.178))
      paint(g, u - 1, y - 1, 4, 4, ink)
      paint(g, u, y, 2, 2, j < 10 ? '#fff1a4' : '#9efcea')
    }
    for (let j = -9; j <= 9; j++) {
      const w = Math.round(Math.sqrt(81 - j * j) * 1.85)
      for (const [d, k] of [
        [7, foam],
        [5, soil],
        [0, turf],
      ])
        paint(g, x - w, 43 + j + d, w * 2, 2, k)
    }
  }
  stamp(g, boat, 83, 76)
  stamp(g, icons.crown, 83, 0)
  for (const [i, k] of ['heart', 'chest', 'wing', 'star'].entries()) stamp(g, icons[k], 18 + i * 44, 32)
  return c.toDataURL()
}
