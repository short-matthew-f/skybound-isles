// The resolver has already committed the turn. This short-lived layer only
// plays its list of impacts and never schedules game state or player input.
export function impact(arena, b, tone) {
  const fx = b.fx
  if (!fx) return
  const { base, hits, crit, freeze, shatter, summon, transform, spell, life, guard, broken, paid } = fx
  const motion = !fx.fast && !matchMedia('(prefers-reduced-motion: reduce)').matches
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
      () => tone(n, 0.11, 0.04, spell || summon ? 'sine' : i ? 'triangle' : 'square'),
      i * (fx.rare ? 85 : 53),
    ),
  )
  if (!motion || !arena) return
  const damage = base > 0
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
  const x = 141,
    y = Math.round(h * 0.55),
    hero = h * 0.68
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
                : guard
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
    end = (fx.rare ? 990 : 560) + total * 62 + (transform ? 220 : 0)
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
        const u = (n) => 55 + ((x - 55) * n * edge) / 8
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
    if (guard || life) {
      for (let i = 0; i < 9; i++) {
        const angle = i * 0.7 + t * 2
        star(52 + Math.sin(angle) * 19, hero + Math.cos(angle) * h * 0.14 - 12 * t, life ? mint : ice, 2)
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
    let dealt = base
    for (let i = 0; i < total; i++) {
      const phase = (ms - 60 * i) / 235,
        offset = ((i % 3) - 1) * 11
      if (phase >= 1) dealt += hits[i]
      if (phase < 0 || phase > 1.5) continue
      const px = summon ? 20 + phase * 121 : x + offset * 2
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
    message.style.opacity = String(Math.min(1, (end - ms) / 130))
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}

// Keep the last strike visible briefly over the results, including one-hit wins.
// The original arena has already been detached and contains no active controls.
export function finale(arena, b, tone) {
  if (b.fx.fast || !arena || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return impact(null, b, tone)
  const game = document.querySelector('#game')
  const layer = document.createElement('div')
  layer.className = 'last-hit' + (b.fx.rare ? ' rare-finish' : '')
  arena.inert = true
  layer.setAttribute('aria-hidden', 'true')
  arena.querySelectorAll('button,.break-goal,.impact,.impact-label').forEach((el) => el.remove())
  arena.querySelector('canvas')?.removeAttribute('id')
  layer.append(arena)
  game.append(layer)
  impact(arena, b, tone)
  setTimeout(() => layer.remove(), b.fx.rare ? 1180 : 720)
}
