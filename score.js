// Short original themes. Pitches are scale degrees so that the bass, melody,
// and battle counterpoint always use the same island's key and mode.
const themes = [
  [48, 0, [0, 4, 5, 3], [0, 2, 4, 6, 7, 4, 2, 1, 3, 5, 7, 9, 8, 5, 4, 1]],
  [50, 1, [0, 3, 2, 4], [7, 5, 4, 2, 4, 3, 1, 0, 4, 6, 7, 5, 2, 1, 2, 4]],
  [45, 2, [0, 6, 3, 4], [0, 1, 4, 3, 7, 5, 3, 1, 2, 4, 6, 7, 9, 7, 5, 4]],
  [47, 2, [0, 2, 6, 5], [0, 4, 0, 4, 5, 7, 4, 2, 3, 1, 3, 4, 8, 6, 5, 2]],
  [53, 0, [3, 4, 0, 5], [4, 3, 2, 4, 5, 4, 3, 5, 7, 6, 4, 2, 0, 2, 4, 6]],
  [46, 1, [0, 4, 1, 6], [0, 1, 2, 4, 1, 2, 3, 5, 2, 3, 4, 6, 8, 7, 4, 3]],
  [51, 0, [0, 2, 3, 4], [7, 9, 11, 9, 7, 6, 5, 4, 2, 3, 4, 7, 8, 10, 9, 6]],
  [48, 2, [0, 5, 2, 3], [4, 7, 6, 3, 2, 0, 1, 3, 4, 5, 7, 8, 9, 5, 4, 1]],
  [50, 1, [0, 6, 5, 3], [7, 4, 2, 0, 1, 5, 4, 2, 7, 9, 4, 3, 1, 0, 4, 7]],
]
const modes = [
  [0, 2, 4, 5, 7, 9, 11],
  [0, 2, 3, 5, 7, 9, 10],
  [0, 2, 3, 5, 7, 8, 10],
]
export function soundtrack(play) {
  let step = 0,
    next = 0,
    last = '',
    pause = 0
  return {
    stinger(ms) {
      pause = performance.now() + ms
    },
    tick(s, atHome) {
      const now = performance.now()
      if (now < pause || now < next) return
      const b = s?.battle,
        v = s?.voyage
      const r = atHome ? 0 : v?.beyond ? 8 : (v?.r ?? (s?.sailing ? s.world : s?.r) ?? 0)
      const boss = b?.kind === 'boss',
        rage = boss && b.hp <= b.max * 0.5
      const key = r + '/' + (rage ? 3 : boss ? 2 : b ? 1 : 0) + '/' + atHome
      if (last !== key) {
        step = 0
        last = key
      }
      const [root, mode, chords, tune] = themes[r]
      const voice = (degree) => root + Math.floor(degree / 7) * 12 + modes[mode][degree % 7]
      const tempo = rage ? 112 : boss ? 136 : b ? 157 : 213 + (r % 3) * 9
      const beat = step % 8,
        bar = Math.floor(step / 8) % 4
      const chord = chords[bar],
        lead = tune[Math.floor(step / 2) % 16]
      if (beat % 4 === 0 || (b && beat % 2 === 0))
        play(voice(chord) - (boss ? 12 : 0), b ? 0.29 : 0.56, 0.028, 'triangle')
      if (!b && beat % 2)
        play(voice(chord + [0, 2, 4, 2][Math.floor(beat / 2)]) + 12, 0.34, 0.012, 'triangle')
      if (beat % 2 === 0 || boss)
        play(voice(beat % 2 ? chord + 4 : lead) + 12, b ? 0.22 : 0.42, 0.011, b ? 'square' : 'triangle')
      if (b && [2, 6].includes(beat)) play(36, 0.065, 0.026, 'square')
      if (rage && beat % 2) play(voice(lead) + 19, 0.105, 0.012, 'triangle')
      if (atHome && s?.tide?.town.length >= 2 && beat % 4 === 2)
        play(voice(lead + 2) + 12, 0.48, 0.012, 'sine')
      if (atHome && s?.tide?.town.length >= 5 && beat % 4 === 3)
        play(voice(chord + 4) + 24, 0.2, 0.008, 'triangle')
      step++
      next = now + tempo
    },
  }
}
