import { rng } from './world.js'
// All boards are generated from a known solution. Hints give the next safe move.
export const trialFloors = [2, 4, 5, 7, 8]
const puzzles = ['Lantern watch', 'Sunken circuit', 'Cargo scales', 'The brass lock', 'Starlight trail']
export function challenge(r, f, saved) {
  const type = (trialFloors.indexOf(f) + r) % 5,
    rand = rng(12491 + r * 72833 + f * 987654)
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      let j = rand(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  let moves = [],
    chosen = [],
    hint = [],
    history = [],
    done = false,
    tip = ''
  let deck = shuffle(Array.from({ length: 16 }, (_, i) => i % 8)),
    paired = []
  let solution = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, type === 2 && r >= 3 ? 4 : 3 + (r % 3))
  let numbers = shuffle(Array.from({ length: 9 }, (_, i) => i * 2 + rand(2) + 1))
  const count = r < 3 ? 3 : 4,
    sum = (a) => a.reduce((n, i) => n + numbers[i], 0),
    goal = sum(solution.slice(0, count))
  let code = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3)
  let trail = [0, 1, 2, 3, 7, 6, 5, 4, 8, 9, 10, 11, 15, 14, 13, 12]
  function near(a, b, w) {
    return Math.abs((a % w) - (b % w)) + Math.abs(Math.floor(a / w) - Math.floor(b / w)) === 1
  }
  for (let i = 0; i < 60; i++) {
    let at = rand(14)
    if (near(trail[15], trail[at], 4)) trail = [...trail.slice(0, at + 1), ...trail.slice(at + 1).reverse()]
    if (rand(2)) trail.reverse()
  }
  const route = trail.slice(0, 12 + (r % 5))
  const toggle = (a, i) => (a.includes(i) ? a.filter((j) => i !== j) : a.concat(i))
  const lights = (i) => [...solution, ...moves].filter((j) => i === j || near(i, j, 3)).length % 2
  function press(i) {
    hint = []
    tip = ''
    if (type === 0) {
      if (paired.includes(i)) return
      if (chosen.length === 2) chosen = []
      if (!chosen.includes(i)) chosen.push(i)
      if (chosen.length === 2 && deck[chosen[0]] === deck[i]) {
        paired.push(...chosen)
        chosen = []
        done = paired.length === 16
      }
    }
    if (type === 1) {
      moves = toggle(moves, i)
      done = !numbers.some((_, j) => lights(j))
    }
    if (type === 2) {
      if (chosen.length === count && !chosen.includes(i)) chosen = []
      chosen = toggle(chosen, i)
      done = chosen.length === count && sum(chosen) === goal
    }
    if (type === 3) {
      chosen = toggle(chosen, i)
      if (chosen.length === 3) {
        history.unshift(chosen)
        history.length = Math.min(history.length, 6)
        done = chosen.every((v, j) => code[j] === v)
        chosen = []
      }
    }
    if (type === 4) {
      if (chosen.includes(i)) {
        chosen = chosen.slice(0, chosen.indexOf(i) + 1)
        return
      }
      if (!route.includes(i) || (!chosen.length ? i !== route[0] : !near(i, chosen.at(-1), 4))) return
      chosen.push(i)
      done = chosen.length === route.length && i === route.at(-1)
    }
  }
  function assist() {
    if (type === 0) {
      let i = deck.findIndex((_, i) => !paired.includes(i))
      hint = deck.flatMap((v, j) => (v === deck[i] ? [j] : []))
      chosen = []
    }
    if (type === 1) hint = [numbers.findIndex((_, i) => solution.includes(i) !== moves.includes(i))]
    if (type === 2) {
      hint = solution.slice(0, count)
      chosen = []
    }
    if (type === 3) {
      chosen = []
      tip = 'Code • ' + code.map((i) => i + 1).join(' ')
    }
    if (type === 4) {
      const mismatch = chosen.findIndex((v, i) => route[i] !== v)
      if (mismatch >= 0) chosen = chosen.slice(0, mismatch)
      hint = [route[chosen.length]]
    }
  }
  function view() {
    const cols = [4, 3, 3, 3, 4][type],
      size = [16, 9, 9, 6, 16][type]
    return {
      name: puzzles[type],
      done,
      cols,
      tip,
      rules: [
        'Match the eight pairs. Two mismatches stay visible until your next pick.',
        'Turn every light off. A tap flips that tile and its neighbors above, below, left and right.',
        'Balance the cargo. Choose ' + count + ' crates totaling ' + goal + '. Tap again to remove a crate.',
        'Crack a three-digit code with no repeats. Tap three numbers to guess. Exact means right number and position.',
        'Trace from sun to moon. Visit every lit tile once. Move one space horizontally or vertically. Tap your trail to rewind.',
      ][type],
      status: [
        paired.length / 2 + ' / 8 pairs',
        moves.length + ' switches flipped',
        sum(chosen) + ' / ' + goal + ' • ' + chosen.length + ' crates',
        chosen.map((v) => v + 1).join('  ') + ' ' + ' _ '.repeat(Math.max(0, 3 - chosen.length)),
        chosen.length + ' / ' + route.length,
      ][type],
      log: history.map((guess) => {
        const right = guess.filter((v, j) => code[j] === v).length
        const present = guess.filter((v) => code.includes(v)).length
        return (
          guess.map((v) => v + 1).join(' ') +
          '\u2003•\u2003' +
          right +
          ' exact, ' +
          (present - right) +
          ' misplaced'
        )
      }),
      tiles: Array.from({ length: size }, (_, i) => {
        const active = chosen.includes(i),
          match = paired.includes(i)
        const symbol = [
          active || match ? ['star', 'heart', 'bell', 'book', 'bag', 'gem', 'flower', 'sword'][deck[i]] : '?',
          lights(i) ? '☀' : '·',
          numbers[i],
          i + 1,
          i === route[0] ? '☀' : i === route.at(-1) ? '☾' : active ? chosen.indexOf(i) + 1 : '·',
        ][type]
        return {
          symbol,
          lit: type === 1 ? !!lights(i) : active || match,
          hint: hint.includes(i),
          disabled: type === 4 && !route.includes(i),
        }
      }),
    }
  }
  // Keep only the current board and the six visible guesses. Seeds still
  // generate the same solution. Restore a requested hint from that board.
  if (saved && saved.type === type) {
    const indices = (a, n) =>
      Array.isArray(a) && a.every((i) => Number.isInteger(i) && i >= 0 && i < n) ? [...a] : []
    chosen = indices(saved.chosen, [16, 9, 9, 6, 16][type])
    paired = indices(saved.paired, 16)
    moves = indices(saved.moves, 9)
    history = Array.isArray(saved.history)
      ? saved.history
          .slice(0, 6)
          .map((a) => indices(a, 6))
          .filter((a) => a.length === 3)
      : []
    if (saved.help) assist()
  }
  const snapshot = () => ({
    type,
    chosen: [...chosen],
    paired: [...paired],
    moves: [...moves],
    history: [...history],
    help: !!(hint.length || tip),
  })
  return { view, press, assist, snapshot }
}
