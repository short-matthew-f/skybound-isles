// Steps correspond to the two forks and the guardian. A request credits
// one victory per fight, even if the winning hand was played several times.
export const chapters = [
  {
    call: 'The sea is falling into the sky. Pip chased the tide up the lighthouse stairs. Then the lamp grew legs and ran. Please, bring my boy home.',
    steps: ['Follow the wet footprints', 'Find Pip at the beacon'],
    clues: [
      'A whistle in a gull’s nest. Three short notes answer from the sea.',
      'Pip climbs out of a window. “That crab is wearing our lighthouse as a hat!”',
    ],
    request: 'The signal',
    wish: 'Two bells together mean “I’m alive.” Ring them for Ida.',
    goal: 'Matching dice',
    test: (h) => h.pairs > 0,
    gift: 'pair',
  },
  {
    call: 'I know the cut of that key. My husband made it. Yesterday a pearl washed ashore with his voice inside. “Sink the chain before it pulls us all up.”',
    steps: ['Listen for the pearls', 'Trace the anchor chain'],
    clues: [
      'Three taps and a rest. Reef knows that knock. His father is down there.',
      'The chain tightens. Below the waves, two yellow eyes open.',
    ],
    request: 'Pearl divers',
    wish: 'Catch three bubbles in a row. We can breathe all the way down.',
    goal: '3 consecutive faces',
    test: (h) => h.run >= 3,
    gift: 'flow',
  },
  {
    call: 'Our river started running up the walls. Now we forget a name with every sip. Fetch a drop from the Mother Web before I forget my daughter.',
    steps: ['Light the moth lanterns', 'Cross the Mother Web'],
    clues: [
      'Every lantern has a name. One is in your handwriting. You have never been here.',
      'Nim writes her name in fire. A thousand tiny voices sing it back.',
    ],
    request: 'Lantern choir',
    wish: 'Three odd lights will guide the lost moths back to their names.',
    goal: '3 odd dice',
    test: (h) => h.counts[1] + h.counts[3] + h.counts[5] + (h.counts[7] || 0) >= 3,
    gift: 'odd',
  },
  {
    call: 'Aster came to my glassworks with a crack in her heart. I asked for a phoenix feather. She took the whole bird. Help me get it back.',
    steps: ['Track the sparks', 'Open the caldera'],
    clues: [
      'Rain hisses on the glass. In each drop you see a sleeping city.',
      'Cinder finds a nest as big as a ship. A mountain of feathers moves.',
    ],
    request: 'Tempered glass',
    wish: 'I need the hottest flame and the coldest rain in the same breath.',
    goal: 'A 1 and a 6',
    test: (h) => h.counts[1] && h.counts[6],
    gift: 'cinders',
  },
  {
    call: 'Our fleet hangs upside down over the trench. My daughter Vela is up there cutting ropes. She always did prefer action to speeches.',
    steps: ['Board the inverted fleet', 'Cut the mooring lines'],
    clues: [
      'Above your head, fish swim between the rooftops of the flagship.',
      'Vela points at the last rope. It has suckers. Seven more coil around the hull.',
    ],
    request: 'Lifeboats',
    wish: 'Balance the boats. Three even weights should keep us upright.',
    goal: '3 even dice',
    test: (h) => h.counts[2] + h.counts[4] + h.counts[6] >= 3,
    gift: 'even',
  },
  {
    call: 'My airship steals a second from tomorrow with every tick. Cog quit in protest and took the mainspring. Help me set the clock right.',
    steps: ['Catch the missing minute', 'Recover the mainspring'],
    clues: [
      'The workshop clock strikes thirteen. You meet yourself coming back.',
      'Cog sets the spring in your hands. “There’s one minute left in the world.”',
    ],
    request: 'Tick and tock',
    wish: 'Two sets of teeth. Get both gears turning and we can steal the hour back.',
    goal: 'Two pairs or four alike',
    test: (h) => h.pairs >= 2 || h.top >= 4,
    gift: 'gears',
  },
  {
    call: 'Our choir sang so loudly we never heard you calling. Fly to the Zenith. Only the lion knows the word that opens the city.',
    steps: ['Fly through the choir', 'Reach the Zenith'],
    clues: [
      'The last cloud parts. The ocean hangs above you like a second sky.',
      'Lark stops singing. In the sudden silence, you hear a child crying.',
    ],
    request: 'Solo voices',
    wish: 'Each singer needs a note of their own. Let me hear them all.',
    goal: 'All faces different',
    test: (h) => !h.pairs,
    gift: 'glide',
  },
  {
    call: 'I sent you that key in the first drop of rain. The city was built to save us from a flood. Now it’s making another one. Wake us, please.',
    steps: ['Find Aster’s shadow', 'Wake the glass heart'],
    clues: [
      'Echo touches the door. The flood ended three hundred years ago.',
      'Behind the dragon lies a keyhole. On the other side, eight islands hold their breath.',
    ],
    request: 'Three wishes',
    wish: 'One for the sea, one for the sky. And one for me, this time.',
    goal: '3 matching dice',
    test: (h) => h.top >= 3,
    gift: 'three',
  },
]
export const requestWins = 2
export const requestGems = 3
export const progress = (s, r) => s.records?.[r]?.favors || 0
export const fulfilled = (s, r) => progress(s, r) >= requestWins
export function resolveQuest(s) {
  const { r, stage } = s.voyage
  const rec = s.records[r]
  rec.progress = Math.max(rec.progress || 0, stage + 1)
  if (!s.battle.favor || fulfilled(s, r)) return 0
  rec.favors = progress(s, r) + 1
  return fulfilled(s, r) ? requestGems : 0
}
