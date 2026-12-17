const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export function victoryTime(b) {
  if (b.fx.fast || reduced()) return 0
  return b.kind === 'boss' ? 1750 : b.fx.rare ? 1500 : 1250
}

// Light the actual scoring dice once, in face order for a straight. An
// unrelated pair can be present even when the sequence wins the hand.
export function celebrateHand(game, previous, hand, dice, tone) {
  const better = hand.bonus > previous.bonus && hand.power > previous.power
  const goal = (hand.goal?.met && !previous.goal?.met) || (hand.hunt?.met && !previous.hunt?.met)
  if (!better && !goal) return
  const line = game.querySelector('.hand-line')
  setTimeout(() => {
    if (line.isConnected && !document.hidden) tone(goal ? 91 : 86, 0.21, 0.04, 'triangle')
  }, 105)
  if (reduced()) return
  if (goal) game.querySelector('.break-goal')?.classList.add('achieved')
  if (!better) return
  line.classList.add('achieved')
  const cubes = game.querySelectorAll('.cube')
  function light(index, order) {
    const face = cubes[index].querySelector('.face')
    face.classList.add('scored')
    face.style.animationDelay = 95 + order * 40 + 'ms'
  }
  if (hand.faces) {
    for (let i = 0; i < hand.run; i++) light(dice.indexOf(hand.start + i), i)
  } else {
    let order = 0
    dice.forEach((n, i) => {
      if (hand.counts[n] >= (hand.top >= 4 ? hand.top : 2)) light(i, order++)
    })
  }
}

// The fill already reflects the new HP. Leave a gold trail behind lost life.
function lifeTrail(fill, from, delay) {
  const to = fill.style.width
  if (parseFloat(from) <= parseFloat(to)) return
  const trail = document.createElement('span')
  trail.className = 'life-trail'
  trail.style.width = from
  fill.before(trail)
  const drain = trail.animate([{ width: from }, { width: to }], {
    duration: 320,
    delay,
    easing: 'cubic-bezier(.2,.7,.3,1)',
    fill: 'forwards',
  })
  drain.onfinish = () => trail.remove()
}

function lastHit(screen, b, tone, burst) {
  const boss = b.kind === 'boss'
  // A quick second attack can arrive while the previous sparks are still up.
  const arena = screen.querySelector('.arena')
  screen.querySelectorAll('.life-trail,.impact,.impact-label,.rare-burst').forEach((el) => el.remove())
  arena.classList.remove('hit', 'guard', 'rare-hit', 'cheer', 'dive', 'hide-crew')
  arena.getAnimations({ subtree: true }).forEach((a) => a.cancel())
  screen.classList.add('finishing')
  screen.querySelector('.enemy-life b').textContent = '0/' + b.max
  screen.querySelector('.enemy-life .bar i').style.width = '0%'
  const intent = screen.querySelector('.intent')
  const log = screen.querySelector('.log')
  for (const line of [intent, log]) line.style.height = line.offsetHeight + 'px'
  intent.textContent = b.name + ' defeated!'
  log.textContent =
    (b.fx.hits.length ? 1 + b.fx.hits.length + ' hits' : 'Final blow') + ' • ' + b.dealt + ' damage'
  intent.animate(
    [
      { opacity: 0, transform: 'translateY(4px)' },
      { opacity: 1, transform: 'none' },
    ],
    { delay: burst, duration: 180, fill: 'backwards', easing: 'steps(5)' },
  )
  arena.querySelectorAll('img').forEach((el, i) =>
    el.animate([{ transform: 'none' }, { transform: 'translateY(-9px)' }, { transform: 'none' }], {
      delay: burst + (boss ? 540 : 320) + i * 65,
      duration: 310,
      easing: 'steps(6)',
    }),
  )
  setTimeout(() => {
    if (!arena.isConnected || document.hidden) return
    tone(boss ? 33 : 43, 0.35, 0.08, 'triangle')
    tone(boss ? 45 : 55, 0.16, 0.03, 'square')
  }, burst)
}

// Burn away small tiles of the local sprite from the feet up. Compositing
// against the sprite keeps its silhouette intact without a canvas readback.
function dissolve(sprite, progress) {
  const ctx = sprite.getContext('2d')
  const tile = 8
  ctx.save()
  ctx.globalCompositeOperation = 'source-atop'
  for (let y = 0; y < sprite.height; y += tile) {
    for (let x = 0; x < sprite.width; x += tile) {
      const scatter = ((x * 13 + y * 7 + x * y) % 83) / 83
      const t = progress * 1.3 - (1 - y / sprite.height) * 0.65 - scatter * 0.45
      if (t > 0.16) ctx.clearRect(x, y, tile, tile)
      else if (t > 0) {
        ctx.fillStyle = t > 0.08 ? '#fff8c8' : '#ffc440'
        ctx.fillRect(x, y, tile, tile)
      }
    }
  }
  ctx.restore()
}

// The resolver has already committed the turn. This layer only plays its impacts.
export function impact(arena, b, tone, before) {
  const fx = b.fx
  if (!fx) return
  const { base, hits, crit, freeze, shatter, summon, transform, spell, life, guard, broken, paid } = fx
  const motion = !fx.fast && !reduced()
  const strong = fx.rare || crit || transform || broken || shatter
  const mint = '#6fffb2',
    ice = '#83edff',
    gold = '#ffcd49',
    red = '#ff6476',
    violet = '#d799ff'
  const color =
    transform || paid
      ? red
      : freeze || shatter
        ? ice
        : summon
          ? violet
          : crit || broken
            ? gold
            : spell
              ? '#67dfff'
              : life && !base
                ? mint
                : '#fff0a3'
  const sounds =
    fx.rare && !fx.fast
      ? fx.rare === 'SEVENTH FACE'
        ? [60, 67, 74, 79, 84, 86, 91]
        : [67, 69, 71, 72, 74, 79]
      : transform
        ? [47, 43, 38, 35]
        : shatter
          ? [94, 87, 101, 89]
          : freeze
            ? [72, 79, 91]
            : summon
              ? [67, 74, 79, 86]
              : crit || broken
                ? [60, 84, 96]
                : spell
                  ? [64, 71, 83]
                  : base
                    ? [48, 39]
                    : life
                      ? [72, 79, 84]
                      : [50, 57]
  sounds.forEach((n, i) =>
    setTimeout(
      () => {
        if (arena?.isConnected && !document.hidden)
          tone(n, 0.11, 0.04, spell || summon ? 'sine' : i ? 'triangle' : 'square')
      },
      i * (fx.rare ? 85 : 53),
    ),
  )
  if (!motion || !arena) return
  const damage = b.dealt > 0
  const screen = arena.closest('.roll-fight')
  const sprite = arena.querySelector('#monster')
  const boss = b.kind === 'boss'
  const finish = !b.hp
  const burst = Math.max(245, 175 + hits.length * 60) + (boss ? 125 : 0)
  if (finish) lastHit(screen, b, tone, burst)
  lifeTrail(screen.querySelector('.enemy-life .bar i'), before.enemy, 120)
  const reply = 260 + hits.length * 60
  lifeTrail(screen.querySelector('.player-life .bar i'), before.player, reply)
  const actor = arena.querySelector('img')
  if (b.taken) {
    actor.animate(
      [
        { transform: 'none' },
        { transform: guard ? 'translateX(-2px)' : 'translate(-5px,-2px)', filter: 'brightness(1.6)' },
        { transform: 'none' },
      ],
      { delay: reply, duration: 180, easing: 'steps(3)' },
    )
  }
  if (fx.dive) arena.classList.add('dive')
  if (fx.pair) arena.classList.add('cheer')
  if (transform) arena.classList.add('hide-crew')
  if (fx.rare) {
    arena.classList.add('rare-hit')
    const banner = document.createElement('div')
    banner.className = 'rare-burst'
    banner.innerText = fx.rare
    arena.append(banner)
    const row = document.createElement('div')
    for (const [i, n] of [...fx.faces].sort((a, b) => a - b).entries()) {
      const face = document.createElement('i')
      face.textContent = n
      face.style.animationDelay = i * 80 + 'ms'
      row.append(face)
    }
    banner.append(row)
    setTimeout(() => {
      if (!banner.isConnected) return
      arena.classList.remove('rare-hit')
      banner.remove()
    }, 1060)
  }
  arena.classList.add(damage ? 'hit' : 'guard')
  const canvas = document.createElement('canvas')
  canvas.className = 'impact'
  canvas.setAttribute('aria-hidden', 'true')
  arena.append(canvas)
  const w = 192,
    h = Math.max(42, Math.round((w * arena.clientHeight) / Math.max(1, arena.clientWidth)))
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const scale = w / Math.max(1, arena.clientWidth)
  const size = Math.min(sprite.offsetWidth, sprite.offsetHeight) * scale
  const x = Math.round((sprite.offsetLeft + sprite.offsetWidth / 2) * scale),
    y = Math.round((sprite.offsetTop + sprite.offsetHeight) * scale - size * 0.46),
    heroX = Math.round((actor.offsetLeft + actor.offsetWidth / 2) * scale),
    hero = Math.round((actor.offsetTop + actor.offsetHeight / 2) * scale)
  const box = (x, y, width, height, c) => {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x), Math.round(y), width, height)
  }
  function ray(ax, ay, bx, by, size, c) {
    const steps = Math.ceil(Math.hypot(ax - bx, ay - by)) || 1
    for (let j = 0; j <= steps; j++)
      box(ax + ((bx - ax) * j) / steps, ay + ((by - ay) * j) / steps, size, size, c)
  }
  function star(x, y, c, size) {
    box(x - size, y, size * 2 + 1, 2, c)
    box(x, y - size, 2, size * 2 + 1, c)
    box(x, y, 2, 2, '#fff')
  }
  const label = transform
    ? 'FURY'
    : fx.part
      ? fx.part + ' broken'
      : shatter
        ? 'SHATTER'
        : freeze
          ? 'FREEZE'
          : summon
            ? 'SPIRITS'
            : broken
              ? 'BREAK'
              : crit
                ? 'CRITICAL'
                : guard && !damage
                  ? 'GUARD'
                  : fx.reflects
                    ? 'MIRROR'
                    : ''
  const message = document.createElement('div')
  message.className = 'impact-label'
  message.style.setProperty('--color', color)
  message.textContent = label
  const num = document.createElement('strong')
  message.append(num)
  arena.append(message)
  const total = hits.length,
    labelEnd = (fx.rare ? 990 : finish ? 760 : 560) + total * 62 + (transform ? 220 : 0),
    end = finish ? victoryTime(b) : labelEnd
  const start = performance.now()
  if (transform)
    arena.querySelector('#monster')?.animate?.(
      [
        { opacity: 0.05, transform: 'scale(.6)', filter: 'brightness(4)' },
        { opacity: 1, transform: 'scale(1.15)', filter: 'brightness(2.5)' },
        { opacity: 1, transform: 'scale(1)', filter: 'brightness(1)' },
      ],
      { duration: 460, easing: 'steps(10)' },
    )
  if (strong || !b.hp)
    arena.animate?.(
      [
        { transform: 'translate(0,0)' },
        { transform: 'translate(-3px,1px)' },
        { transform: 'translate(3px,-2px)' },
        { transform: 'translate(-2px,0)' },
        { transform: 'translate(2px,1px)' },
        { transform: 'translate(0,0)' },
      ],
      { duration: 220, easing: 'steps(2)' },
    )
  let shown = -1
  function loop(now) {
    const ms = now - start
    if (ms > end || !canvas.isConnected) {
      canvas.remove()
      message.remove()
      return
    }
    const step = Math.floor(ms / 24)
    if (step === shown) {
      requestAnimationFrame(loop)
      return
    }
    shown = step
    const t = Math.min(1, ms / 460)
    ctx.clearRect(0, 0, w, h)
    ctx.globalAlpha = Math.min(1, (end - ms) / 180)
    // Cast a bolt from the caster's hand. Each segment travels at a different angle.
    if (spell && damage && t < 0.6) {
      const edge = Math.min(1, t * 4)
      for (let j = 0; j < 8; j++) {
        const v = (n) =>
          hero + ((y - hero) * n) / 8 + (n === 0 || n === 8 ? 0 : Math.sin(step * 4 + n * 11) * 7)
        const u = (n) => heroX + ((x - heroX) * n * edge) / 8
        ray(u(j), v(j), u(j + 1), v(j + 1), 4, color)
        ray(u(j) + 1, v(j) + 1, u(j + 1) + 1, v(j + 1) + 1, 1, 'white')
      }
    }
    if (!spell && damage && t < 0.64) {
      for (let i = 0; i < (strong ? 2 : 1); i++) {
        const sign = i ? -1 : 1
        const a = Math.min(1, t * 3),
          l = Math.max(0, t * 3 - 1)
        ray(x - 31 + 62 * l, y + sign * (23 - 46 * l), x - 31 + 62 * a, y + sign * (23 - 46 * a), 4, color)
        ray(x - 30 + 62 * l, y + sign * (24 - 46 * l), x - 30 + 62 * a, y + sign * (24 - 46 * a), 2, 'white')
      }
    }
    // The retaliation follows the last hit, without holding up the next input.
    const recoil = (ms - reply) / 215
    if (b.taken && recoil >= 0 && recoil < 1) {
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
          r = 4 + recoil * 14
        star(heroX + 6 + Math.sin(a) * r, hero + Math.cos(a) * r, guard ? ice : red, recoil < 0.5 ? 2 : 1)
      }
    }
    if ((guard || life) && t < 1) {
      for (let i = 0; i < 9; i++) {
        const angle = i * 0.7 + t * 2
        star(heroX + Math.sin(angle) * 19, hero + Math.cos(angle) * h * 0.14 - 12 * t, life ? mint : ice, 2)
      }
    }
    if ((strong || damage || freeze) && t < 1) {
      for (let i = 0; i < (strong ? 28 : 16); i++) {
        const a = i * 2.4,
          r = (9 + 37 * t) * (1 + (i % 4) * 0.18)
        const px = x + Math.cos(a) * r,
          py = y + Math.sin(a) * r * 0.68 + 12 * t * t
        if (freeze || shatter) ray(px, py, px - 3, py + 7, 2, i % 2 ? ice : '#fff')
        else star(px, py, i % 3 ? color : '#fff', t > 0.75 ? 1 : 2)
      }
    }
    if (finish && ms >= burst) {
      const progress = (ms - burst) / (boss ? 740 : 470)
      if (sprite.style.visibility !== 'hidden') {
        dissolve(sprite, progress)
        if (progress >= 1) sprite.style.visibility = 'hidden'
      }
      // Scatter little rising embers from the vanishing edge of the sprite.
      for (let i = 0; i < (boss ? 46 : 28); i++) {
        const start = ((i * 17) % 31) / 36
        const age = (progress - start) * 0.92
        if (age < 0 || age > 1) continue
        const px = x + Math.sin(i * 2.4) * (size * 0.36 + age * 21)
        const py = y + size * (0.41 - start * 0.88) - age * (18 + (i % 23))
        if (i % 3) box(px, py, age > 0.7 ? 1 : 2, 2, i % 2 ? '#fff' : gold)
        else star(px, py, gold, Math.round(3 * Math.sin(age * Math.PI)))
      }
    }
    let dealt = base
    for (let i = 0; i < total; i++) {
      const phase = (ms - 60 * i) / 235,
        offset = ((i % 3) - 1) * 11
      if (phase >= 1) dealt += hits[i]
      if (phase < 0 || phase > 1.5) continue
      const px = summon ? 20 + phase * (x - 20) : x + offset * 2
      const py = summon ? hero + (y - hero) * phase - Math.sin(phase * Math.PI) * h * 0.3 + offset : y * phase
      if (phase > 1) star(x + offset, y - offset, color, 5)
      else if (summon) {
        box(px - 6, py - 5, 12, 9, violet)
        for (const j of [-4, 3]) {
          box(px + j, py - 8, 3, 4, violet)
          box(px + j, py - 2, 2, 3, '#271b51')
        }
        box(px - 9, py, 4, 3, 'white')
      } else ray(px, py, px + 1, py - 13, 3, ice)
    }
    num.textContent = damage ? '−' + dealt : life ? '+' + life : ''
    message.style.opacity = String(Math.max(0, Math.min(1, (labelEnd - ms) / 150)))
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
