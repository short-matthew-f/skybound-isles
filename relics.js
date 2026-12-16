// World order matches Story and Voyages. Both hunts lead to the same item
// so that a return trip can directly contribute to a fusion.
export const relics = [
  {
    id: 'dial',
    name: 'Beacon dial',
    shape: '00 10',
    stat: 'atk',
    base: 3,
    rule: 'spin',
    link: 'stone',
    linked: 'six',
    clue: 'The beacon used to ring at dawn. Now the bells answer a roll of the dice.',
    returnClue: 'The gulls have gone quiet. Three bells at once, and the sixth for luck.',
    goals: [
      ['Two 6s', (h) => h.counts[6] >= 2],
      ['A 6 and a triple', (h) => h.counts[6] && h.top >= 3],
    ],
  },
  {
    id: 'conch',
    name: 'Shell flute',
    shape: '00 10 11',
    stat: 'mag',
    base: 5,
    rule: 'ebb',
    link: 'shield',
    linked: 'even',
    clue: 'Put your ear to the shell. When the tide turns, you can hear the pearls counting.',
    returnClue: 'Hear that echo? Each pearl has a twin beneath the wreck.',
    goals: [
      ['Three evens', (h) => h.even >= 3],
      ['Two even pairs', (h) => [2, 4, 6].reduce((n, f) => n + Math.floor(h.counts[f] / 2), 0) >= 2],
    ],
  },
  {
    id: 'pin',
    name: 'Moth pin',
    shape: '00 01',
    stat: 'crit',
    base: 5,
    rule: 'left',
    link: 'lens',
    linked: 'odd',
    clue: 'The moths follow the smallest light. We can lead them right to the pin.',
    returnClue: 'My rule for a dark tunnel? Bring four lights. Five if you can.',
    goals: [
      ['Three odds', (h) => h.odd >= 3],
      ['Four odds', (h) => h.odd >= 4],
    ],
  },
  {
    id: 'seal',
    name: 'Cinder seal',
    shape: '00 01 11',
    stat: 'atk',
    base: 5,
    rule: 'cinders',
    link: 'ring',
    linked: 'drain',
    clue: 'One coal in the snow. One flame in the forge. Bring them together.',
    returnClue: 'The second seal has two furnaces. Mind the sparks.',
    goals: [
      ['A 1 and a 6', (h) => h.counts[1] && h.counts[6]],
      ['Two 1s and two 6s', (h) => h.counts[1] >= 2 && h.counts[6] >= 2],
    ],
  },
  {
    id: 'drum',
    name: 'Rain drum',
    shape: '00 10 01 11',
    stat: 'hp',
    base: 26,
    rule: 'shower',
    link: 'bud',
    linked: 'bloom',
    clue: 'Every drop remembers a beat. Give the rain a rhythm to follow.',
    returnClue: 'The sky is listening. Can you hold the rhythm one beat longer?',
    goals: [
      ['3 in a row', (h) => h.run >= 3],
      ['4 in a row', (h) => h.run >= 4],
    ],
  },
  {
    id: 'brass',
    name: 'Brass key',
    shape: '00 01 02',
    stat: 'fp',
    base: 2,
    rule: 'gears',
    link: 'watch',
    linked: 'echo',
    clue: 'The locks were made in pairs. Turn them together or the whole pier spins.',
    returnClue: 'Three teeth on one gear, two on the other. Just like my first clock.',
    goals: [
      ['Two pairs', (h) => h.pairs >= 2 || h.top >= 4],
      ['A full house', (h) => h.top >= 3 && h.pairs >= 2],
    ],
  },
  {
    id: 'spool',
    name: 'Kite spool',
    shape: '00 10 20',
    stat: 'def',
    base: 4,
    rule: 'glide',
    link: 'wing',
    linked: 'run',
    clue: 'A sky full of kites and no two the same. That’s how you know the wind is right.',
    returnClue: 'That wind could lift five kites in a line. Hold tight.',
    goals: [
      ['All different', (h) => !h.pairs],
      ['5 in a row', (h) => h.run >= 5],
    ],
  },
  {
    id: 'prism',
    name: 'Moon prism',
    shape: '10 01 11 21',
    stat: 'mag',
    base: 8,
    rule: 'moon',
    link: 'crown',
    linked: 'wild',
    clue: 'Each night a new star falls into the mirror. Count them before they vanish.',
    returnClue: 'Twenty-one stars. I remember naming the last one after you.',
    goals: [
      ['Exactly 18 pips', (h) => h.sum === 18],
      ['Exactly 21 pips', (h) => h.sum === 21],
    ],
  },
]
export function huntGoal(v) {
  return relics[v.r].goals[v.stage === 2 ? 0 : 1]
}
export function onHunt(v) {
  return v?.route === 'hunt' && (v.stage === 2 || v.stage === 4)
}
export const huntYield = (v) => 1 + Math.floor(v.heat / 2)

// The hidden passage awards a keepsake for the current calling. Its rules
// remain useful on later voyages, including those with a different calling.
export const charms = [
  {
    id: 'coin',
    name: 'Fox doubloon',
    shape: '00',
    stat: 'crit',
    base: 4,
    rule: 'chase',
    link: 'boots',
    linked: 'reroll',
  },
  {
    id: 'rime',
    name: 'Snowdrop',
    shape: '00 10',
    stat: 'mag',
    base: 4,
    rule: 'run',
    link: 'stone',
    linked: 'lower',
  },
  {
    id: 'garnet',
    name: 'Bat garnet',
    shape: '00 01',
    stat: 'hp',
    base: 13,
    rule: 'drain',
    link: 'shield',
    linked: 'six',
  },
  {
    id: 'paw',
    name: 'Wisp paw',
    shape: '00 10 01',
    stat: 'atk',
    base: 5,
    rule: 'pair',
    link: 'lamp',
    linked: 'echo',
  },
]
export const treasures = [...relics, ...charms]
export const relicById = Object.fromEntries(treasures.map((r) => [r.id, r]))
