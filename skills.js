import { pathRules, describe } from './dice.js'
// The full constellation and the phone's branch maps use the same graph.
export const branches = ['Strength', 'Magic', 'Insight', 'Fortitude', 'Vitality', 'Luck']
export const colors = ['#ff9076', '#bd9bff', '#52e0ff', '#73aaff', '#75eba9', '#ffcd59']
export const emblems = ['sword', 'wand', 'book', 'shield', 'heart', 'star']
export const bonds = [
  ['Spellblade', 'After a spell, charge your next hit', [25, 50, 75]],
  ['Wellspring', 'Spells restore life', [5, 10, 15]],
  ['Aegis', 'Guard also restores life', [8, 14, 20]],
  ['Ironroot', 'Take less damage below half life', [20, 35, 50]],
  ['Phoenix', 'Survive one fatal blow per battle with this much life', [15, 35, 60]],
  ['Ambush', 'Gain extra damage on critical hits', [30, 60, 90]],
]
const traits = {
  atk: ['sword', 'Attack'],
  mag: ['wand', 'Magic'],
  fp: ['gem', 'max focus'],
  def: ['shield', 'armor'],
  hp: ['heart', 'max life'],
  crit: ['star', '% critical chance'],
  strike: ['sword', '% basic Attack damage'],
  arts: ['crown', '% class skill damage'],
  finish: ['fang', '% damage to foes below ⅓ life'],
  open: ['wing', '% damage against full-life foes'],
  rage: ['fang', '% damage below half life'],
  pierce: ['bow', '% of damage blocked by Shell restored'],
  cast: ['wand', '% spell damage'],
  surge: ['gem', '% damage at full focus'],
  recharge: ['lamp', ' focus on Guard'],
  drain: ['heart', '% of damage healed'],
  after: ['flower', '% max life recovered after victory'],
  remedy: ['flower', '% healing in combat'],
  counter: ['shield', '% of Attack dealt on Guard'],
  ward: ['shield', '% less damage from Crush and fury attacks'],
  critPower: ['star', '% extra damage on critical hits'],
  guest: ['wing', '% guest damage'],
  fortune: ['chest', '% gold from battles'],
  finds: ['gem', '% chance of an extra battle gem'],
  link: ['bag', '% damage per active gear link'],
  hot: ['bag', '% of base stats on gold cells'],
}
const custom = {
  shatter: ['shield', 'Basic attacks break Shell for your next two turns.'],
  second: ['sword', 'Every third basic Attack deals double damage.'],
  edge: ['sword', 'Dawnblade touching Oak guard adds 15% of armor to Attack, rounded up.'],
  echo: ['wand', 'A basic Attack after a spell adds half your Magic.'],
  frostfire: ['bell', 'Frost makes your next damaging spell deal 60% more.'],
  spark: ['gem', 'Once per battle, Bolt costs no focus.'],
  script: ['book', 'Guest skills restore 2 focus.'],
  chorus: ['wing', 'Your guest recovers one turn faster.'],
  corners: ['bag', 'Gear links also work across diagonal corners.'],
  seams: ['bag', 'Gear links connect opposite edges of your pack.'],
  weave: ['bag', 'Each active gear link grants 1 armor.'],
  tutor: ['lamp', 'Your class skill costs 1 less focus.'],
  meditate: ['book', 'Recover 1 focus at the end of every third turn.'],
  bastion: ['shield', 'Guard blocks the entire hit.'],
  mirror: ['shield', 'Guard reflects half the incoming damage, before blocking.'],
  shell: ['shield', 'Your first incoming hit each battle is halved.'],
  stand: ['crown', 'Basic attacks add half your armor to damage.'],
  renewal: ['flower', 'Below half life, heal 4% of max life each turn before the enemy hits.'],
  tonic: ['heart', 'Tonics also refill focus.'],
  remedyPlus: ['flower', 'The first tonic each battle consumes no supply.'],
  bloom: ['flower', 'With a Rose charm packed, Guard heals 8% of max life.'],
  rally: ['heart', 'Healing with a tonic charges your next hit by 60%.'],
  keen: ['bow', 'Every fourth damaging action is a critical hit.'],
  gambler: ['star', 'Critical hits restore 2 focus.'],
  steal: ['chest', 'Elite and boss victories award an extra tonic and 2 gems.'],
  comet: ['star', 'Your first damaging action against a full-life foe always crits.'],
  steady: ['star', 'A noncritical damaging action adds 15% crit chance until you crit.'],
  quick: ['boots', 'Basic attacks restore 1 extra focus.'],
  shieldSpell: [
    'shield',
    'When you cast with a shield packed, reduce the next incoming hit this turn by 25%.',
  ],
  leech: ['fang', 'Critical hits also restore 8% of max life.'],
}
// Path indices align with the parent table below. At the first fork,
// either side opens the junction. At the second, each side has its own
// endpoint and the two together open a separate mastery.
const lane = (name, icon, ...skills) => ({ name, icon, skills })
const paths = [
  [
    lane(
      'Duelist',
      'bow',
      ['Quick cut', 'strike', 8],
      ['Aim', 'crit', 3],
      ['Feint', 'pierce', 20],
      ['Flurry', 'strike', 14],
      ['Precision', 'critPower', 12],
      ['Momentum', 'open', 14],
      ['Keen point', 'crit', 6],
      ['Tempo', 'quick'],
      ['Crosscut', 'strike', 22],
      ['Threefold', 'second'],
      ['Crack shell', 'shatter'],
    ),
    lane(
      'Vanguard',
      'sword',
      ['Heavy hand', 'atk', 3],
      ['Hard edge', 'atk', 4],
      ['Opening', 'open', 12],
      ['Iron grip', 'atk', 5],
      ['Honed', 'atk', 7],
      ['Sword arm', 'arts', 12],
      ['Titan', 'atk', 10],
      ['Oak oath', 'edge'],
      ['Banner', 'guest', 30],
      ['Battlemaster', 'arts', 30],
      ['Steel fist', 'stand'],
    ),
    lane(
      'Berserker',
      'fang',
      ['Fury', 'rage', 12],
      ['Hunter', 'finish', 10],
      ['Bravery', 'hp', 8],
      ['Blood rush', 'rage', 18],
      ['Pursuit', 'finish', 16],
      ['Grit', 'def', 2],
      ['Blood price', 'drain', 3],
      ['Last stand', 'rage', 24],
      ['Defiance', 'ward', 20],
      ['Execution', 'finish', 40],
      ['Red feast', 'leech'],
    ),
  ],
  [
    lane(
      'Storm',
      'gem',
      ['Static', 'surge', 10],
      ['Arc', 'cast', 6],
      ['Rumble', 'open', 10],
      ['Flash', 'spark'],
      ['Spark gap', 'crit', 4],
      ['Charge', 'fp', 1],
      ['Live wire', 'critPower', 18],
      ['High tide', 'surge', 20],
      ['Cloudburst', 'cast', 20],
      ['Thunderhead', 'comet'],
      ['Arc return', 'gambler'],
    ),
    lane(
      'Sorcery',
      'wand',
      ['Ember', 'mag', 4],
      ['Kindle', 'mag', 5],
      ['Blue fire', 'cast', 8],
      ['Firebrand', 'mag', 6],
      ['Bonfire', 'mag', 9],
      ['Glacier', 'fp', 2],
      ['Solstice', 'mag', 12],
      ['Deep freeze', 'frostfire'],
      ['Sunburst', 'arts', 26],
      ['Inferno', 'cast', 32],
      ['Spell echo', 'echo'],
    ),
    lane(
      'Enchanter',
      'lamp',
      ['Charm', 'link', 2],
      ['Mantra', 'fp', 1],
      ['Etching', 'hot', 15],
      ['Prism', 'cast', 12],
      ['Attune', 'recharge', 1],
      ['Moonstone', 'mag', 6],
      ['Binding', 'link', 3],
      ['Mirror ward', 'shieldSpell'],
      ['Ley lines', 'weave'],
      ['Gold thread', 'hot', 50],
      ['Deep spell', 'surge', 40],
    ),
  ],
  [
    lane(
      'Packcraft',
      'bag',
      ['Sewing', 'hot', 10],
      ['Pockets', 'def', 1],
      ['Buckle', 'link', 2],
      ['Stitch', 'hot', 18],
      ['Quilting', 'hp', 16],
      ['Balance', 'atk', 4],
      ['Lining', 'weave'],
      ['Gemcut', 'mag', 7],
      ['Filigree', 'link', 5],
      ['Corner ties', 'corners'],
      ['Fold space', 'seams'],
    ),
    lane(
      'Scholar',
      'book',
      ['Study', 'fp', 1],
      ['Mind', 'fp', 1],
      ['Discipline', 'arts', 8],
      ['Lore', 'fp', 2],
      ['Library', 'fp', 2],
      ['Reserve', 'surge', 18],
      ['Oracle', 'fp', 3],
      ['Breathing', 'recharge', 2],
      ['Clarity', 'arts', 24],
      ['Meditation', 'meditate'],
      ['Instruction', 'tutor'],
    ),
    lane(
      'Kinship',
      'wing',
      ['Trust', 'guest', 10],
      ['Advice', 'mag', 3],
      ['Training', 'atk', 2],
      ['Guidance', 'script'],
      ['Relief', 'remedy', 12],
      ['Rivalry', 'guest', 18],
      ['Vigil', 'hp', 24],
      ['Inspire', 'critPower', 20],
      ['Duet', 'guest', 34],
      ['Encore', 'chorus'],
      ['First light', 'open', 50],
    ),
  ],
  [
    lane(
      'Sentinel',
      'shield',
      ['Watch', 'ward', 5],
      ['Brace', 'hp', 8],
      ['Steel', 'def', 1],
      ['Bulwark', 'shell'],
      ['Ready', 'recharge', 1],
      ['Toughness', 'ward', 8],
      ['Hold fast', 'hp', 22],
      ['Rampart', 'def', 3],
      ['Keep', 'ward', 14],
      ['Citadel', 'bastion'],
      ['Hardiness', 'hp', 56],
    ),
    lane(
      'Guardian',
      'crown',
      ['Bronze', 'def', 1],
      ['Chain', 'def', 2],
      ['Endure', 'ward', 6],
      ['Iron', 'def', 2],
      ['Silver', 'def', 3],
      ['Formation', 'guest', 16],
      ['Diamond', 'def', 4],
      ['Resolve', 'rage', 25],
      ['Stone wall', 'hp', 45],
      ['Bodyguard', 'ward', 20],
      ['Shield bash', 'counter', 110],
    ),
    lane(
      'Riposte',
      'sword',
      ['Parry', 'counter', 25],
      ['Timing', 'crit', 3],
      ['Deflect', 'def', 1],
      ['Return', 'counter', 35],
      ['Lunge', 'strike', 14],
      ['Recoil', 'counter', 42],
      ['Flank', 'pierce', 50],
      ['Revenge', 'rage', 24],
      ['Retribution', 'critPower', 36],
      ['Reflex', 'mirror'],
      ['Overrun', 'strike', 40],
    ),
  ],
  [
    lane(
      'Herbalist',
      'flower',
      ['Petal', 'remedy', 8],
      ['Sap', 'after', 4],
      ['Bud', 'hp', 10],
      ['Root', 'bloom'],
      ['Nectar', 'remedy', 12],
      ['Harvest', 'fortune', 12],
      ['Brew', 'tonic'],
      ['Comfrey', 'after', 9],
      ['Wild grove', 'hp', 42],
      ['Everfull', 'remedyPlus'],
      ['Invigorate', 'rally'],
    ),
    lane(
      'Heart',
      'heart',
      ['Pulse', 'hp', 12],
      ['Vigor', 'hp', 16],
      ['Breath', 'after', 5],
      ['Stamina', 'hp', 20],
      ['Endurance', 'hp', 28],
      ['Recovery', 'remedy', 16],
      ['Colossus', 'hp', 40],
      ['Adrenaline', 'rage', 30],
      ['Full sail', 'surge', 26],
      ['Regrowth', 'renewal'],
      ['Strongheart', 'hp', 70],
    ),
    lane(
      'Blood pact',
      'fang',
      ['Thirst', 'drain', 1],
      ['Feral', 'atk', 2],
      ['Fangs', 'crit', 4],
      ['Siphon', 'drain', 2],
      ['Stalk', 'finish', 18],
      ['Hunger', 'rage', 16],
      ['Frenzy', 'strike', 22],
      ['Tenacity', 'def', 3],
      ['Feast', 'drain', 5],
      ['Night hunt', 'critPower', 45],
      ['Blood moon', 'rage', 50],
    ),
  ],
  [
    lane(
      'Fortune',
      'chest',
      ['Trade', 'fortune', 10],
      ['Sift', 'finds', 5],
      ['Bargain', 'fortune', 12],
      ['Prospect', 'finds', 8],
      ['Abundance', 'after', 7],
      ['Salvage', 'fortune', 20],
      ['Discover', 'finds', 12],
      ['Caravan', 'guest', 24],
      ['Jackpot', 'fortune', 45],
      ['Plunder', 'steal'],
      ['Lucky link', 'link', 6],
    ),
    lane(
      'Fate',
      'star',
      ['Wish', 'crit', 4],
      ['Starfall', 'crit', 5],
      ['Glimmer', 'critPower', 12],
      ['Lucky star', 'crit', 6],
      ['Comet', 'crit', 7],
      ['Moonrise', 'open', 20],
      ['Nova', 'crit', 8],
      ['Twilight', 'finish', 24],
      ['Prophecy', 'critPower', 36],
      ['Sure thing', 'steady'],
      ['Lucky four', 'keen'],
    ),
    lane(
      'Trickster',
      'boots',
      ['Surprise', 'open', 12],
      ['Sleight', 'pierce', 30],
      ['Ambuscade', 'critPower', 10],
      ['Trick shot', 'strike', 14],
      ['Vanishing', 'ward', 10],
      ['Blindside', 'open', 25],
      ['Acrobat', 'recharge', 1],
      ['Juggler', 'arts', 20],
      ['Finisher', 'finish', 32],
      ['First blood', 'open', 55],
      ['High stakes', 'critPower', 50],
    ),
  ],
]
const junctions = [
  [
    ['Point blank', 'open', 16],
    ['Blood oath', 'rage', 20],
    ['Relentless', 'pierce', 80],
    ['War cry', 'arts', 25],
  ],
  [
    ['Wildfire', 'cast', 10],
    ['Runes', 'link', 2],
    ['Firestorm', 'critPower', 32],
    ['Alchemy', 'hot', 34],
  ],
  [
    ['Index', 'fp', 1],
    ['Mentor', 'guest', 15],
    ['Masterwork', 'link', 4],
    ['Guiding light', 'surge', 28],
  ],
  [
    ['Tower', 'hp', 18],
    ['Return fire', 'counter', 30],
    ['Bunker', 'def', 5],
    ['Shield wall', 'ward', 16],
  ],
  [
    ['Mending', 'after', 6],
    ['Lifeblood', 'drain', 2],
    ['Rebirth', 'remedy', 35],
    ['Second wind', 'rage', 36],
  ],
  [
    ['Windfall', 'finds', 8],
    ['Loaded hand', 'critPower', 16],
    ['Queen’s favor', 'fortune', 36],
    ['Long shot', 'finish', 35],
  ],
]
export const nodes = []
const roots = [
  ['atk', 2],
  ['mag', 3],
  ['fp', 1],
  ['def', 1],
  ['hp', 8],
  ['crit', 3],
]
const numerals = ['I', 'II', 'III']
const parents = [[], [0], [0], [1, 2], [3], [3], [4], [5], [6, 7], [6], [7]]
const rows = [1, 2, 2, 3, 4, 4, 5, 5, 6, 7, 7]
const offsets = [0, -0.5, 0.5, 0, -0.5, 0.5, -0.5, 0.5, 0, -0.5, 0.5]
// Preserve the original stat nodes on the middle route, including existing saves.
function pathId(i, j, k) {
  const rank = [0, 1, 3, 4, 6].indexOf(k)
  return j === 1 && rank >= 0 ? i + '-' + (rank + 2) : i + 'p' + j + '-' + k
}
function add(meta, [name, stat, value]) {
  const [symbol, desc] = custom[stat] || traits[stat]
  const info = custom[stat] ? desc : '+' + value + (desc.startsWith('%') ? '' : ' ') + desc.trimStart()
  const dice = meta.kind === 'path' ? ' • ' + describe(pathRules[meta.track]) : ''
  nodes.push({ symbol, ...meta, name, stat, value: value ?? 1, info: info + dice })
}
for (let i = 0; i < 6; i++) {
  const root = i + '-1'
  add({ id: root, i, x: 2.5, y: 0, req: [], kind: 'hub', symbol: emblems[i] }, [branches[i], ...roots[i]])
  paths[i].forEach(({ name, icon, skills }, j) => {
    skills.forEach((spec, k) => {
      const req = k === 0 ? [root] : parents[k].map((p) => pathId(i, j, p))
      const kind = k === 0 ? 'path' : k === 3 ? 'either' : k === 8 ? 'mastery' : k >= 9 ? 'final' : 'skill'
      add(
        {
          id: pathId(i, j, k),
          i,
          track: name,
          x: 2 * j + 0.5 + offsets[k],
          y: rows[k],
          kind,
          req,
          ...(k === 0 ? { symbol: icon } : {}),
        },
        spec,
      )
    })
  })
  junctions[i].forEach((spec, z) => {
    const j = z % 2,
      k = z < 2 ? 2 : 7
    add(
      {
        id: i + 'j' + z,
        i,
        x: j * 2 + 1.5,
        y: z < 2 ? 3 : 6,
        kind: 'join',
        track: paths[i][j].name + ' + ' + paths[i][j + 1].name,
        req: [pathId(i, j, k), pathId(i, j + 1, k - 1)],
      },
      spec,
    )
  })
  for (let rank = 0; rank < 3; rank++) {
    const next = (i + 1) % 6,
      d = rank * 2 + 2,
      [label, effect, values] = bonds[i]
    const req = [pathId(i, 2, [0, 5, 10][rank]), pathId(next, 0, [0, 4, 9][rank])]
    if (rank) req.push('b' + i + '-' + (d - 2))
    nodes.push({
      id: 'b' + i + '-' + d,
      i,
      next,
      y: [1.5, 4.5, 8][rank],
      rank,
      kind: 'bond',
      req,
      name: label + ' ' + numerals[rank],
      track: branches[i] + ' + ' + branches[next],
      symbol: 'star',
      info: effect + ' • ' + values[rank] + '%',
    })
  }
}
export const byId = new Map(nodes.map((n) => [n.id, n]))
export function missing(s, node) {
  const absent = node.req.filter((k) => !s.perks.includes(k))
  return node.kind === 'either' && absent.length < node.req.length ? [] : absent
}
export function learn(s, node) {
  if (!s.points || s.perks.includes(node.id) || missing(s, node).length) return false
  s.perks.push(node.id)
  s.points--
  return true
}
export function canRefund(s, node) {
  if (!s.perks.includes(node.id)) return false
  const remaining = { perks: s.perks.filter((id) => id !== node.id) }
  return !remaining.perks.some((id) => {
    const child = byId.get(id)
    // A pre-expansion shared skill can still be supported by its original route.
    if (child.kind === 'bond' && missing(s, child).length) {
      const d = (child.rank + 1) * 2
      return [child.i + '-' + d, child.next + '-' + d, child.req[2]].includes(node.id)
    }
    return child.req.includes(node.id) && missing(remaining, child).length
  })
}
export function refund(s, node) {
  if (!canRefund(s, node)) return false
  s.perks.splice(s.perks.indexOf(node.id), 1)
  s.points++
  return true
}
export function applySkills(s, t) {
  t.paths = []
  for (const id of s.perks) {
    const n = byId.get(id)
    if (!n) continue
    if (n.kind === 'path') t.paths.push(n.track)
    if (n.kind === 'bond') t.bond[n.i]++
    else t[n.stat] = (t[n.stat] || 0) + n.value
  }
}
