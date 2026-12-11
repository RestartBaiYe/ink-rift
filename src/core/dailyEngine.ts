import { RECIPES, SPLITS, findRecipe } from '../data/words'
import type { Locale, Polarity, Tile } from './types'
import { glyphEn } from '../i18n/glyphs'

export const DAILY_EPOCH = '2026-12-01'

export type TrialStep =
  | { kind: 'split'; char: string }
  | { kind: 'merge'; a: string; b: string; result: string }

export interface DailyTrialBlueprint {
  id: string
  tier: 1 | 2 | 3
  target: string
  emoji: string
  sources: string[]
  seedTiles: string[]
  par: number
  solution: TrialStep[]
  clueZh: string
  clueEn: string
  zhuHintZh: string
  zhuHintEn: string
}

export interface DailyPuzzle {
  seedKey: string
  dateKey: string | null
  number: number
  isPractice: boolean
  trials: [DailyTrialBlueprint, DailyTrialBlueprint, DailyTrialBlueprint]
}

export type TrialMedal = 'gold' | 'zhu' | 'ink'

export interface TrialRecord {
  target: string
  moves: number
  par: number
  misses: number
  hints: number
  medal: TrialMedal
}

export interface DailyTrialState {
  trialIndex: number
  polarity: Polarity
  sources: { id: string; char: string }[]
  tiles: Tile[]
  selected: string | null
  seq: number
  moves: number
  misses: number
  hints: number
  solved: boolean
  history: {
    sources: { id: string; char: string }[]
    tiles: Tile[]
    selected: string | null
    seq: number
    moves: number
  }[]
}

export interface DailyRecord {
  dateKey: string
  number: number
  completedAt: number
  trials: TrialRecord[]
}

export interface DailyStore {
  records: Record<string, DailyRecord>
  currentStreak: number
  bestStreak: number
  lastSolvedDate: string | null
}

const DAILY_STORE_KEY = 'inkrift.daily.v1'

const TIER1_POOL: DailyTrialBlueprint[] = [
  {
    id: 't1-dan', tier: 1, target: '旦', emoji: '🌅',
    sources: ['灭'], seedTiles: ['日', '月', '木'], par: 2,
    solution: [{ kind: 'split', char: '灭' }, { kind: 'merge', a: '日', b: '一', result: '旦' }],
    clueZh: '长夜尽头，一轮红日初升于地平线之上。',
    clueEn: 'Night yields as the sun rises just above a single horizon line.',
    zhuHintZh: '先拆「灭」取地平之「一」，再与天光相合。',
    zhuHintEn: 'Split a cracked tile to free the horizon stroke (一), then lift the Sun above it.',
  },
  {
    id: 't1-wen', tier: 1, target: '问', emoji: '🚪',
    sources: ['闩'], seedTiles: ['口', '日', '火'], par: 2,
    solution: [{ kind: 'split', char: '闩' }, { kind: 'merge', a: '门', b: '口', result: '问' }],
    clueZh: '夜半轻叩柴扉，开口相询来人姓名。',
    clueEn: 'A voice calls out at a closed threshold to question who stands inside.',
    zhuHintZh: '拆去门上横木，以口叩门成声。',
    zhuHintEn: 'Unbar the cracked Bolt to free the Gate, then bring a Mouth to it.',
  },
  {
    id: 't1-shan', tier: 1, target: '闪', emoji: '⚡',
    sources: ['囚'], seedTiles: ['门', '木', '口'], par: 2,
    solution: [{ kind: 'split', char: '囚' }, { kind: 'merge', a: '门', b: '人', result: '闪' }],
    clueZh: '门缝之间，一道人影疾掠而过。',
    clueEn: 'A lone figure darts past an open doorway in the blink of an eye.',
    zhuHintZh: '破囚而出其人，纳于门中即成。',
    zhuHintEn: 'Free the Person from captivity, then slip them into the Gate.',
  },
  {
    id: 't1-lei', tier: 1, target: '泪', emoji: '💧',
    sources: ['盲'], seedTiles: ['氵', '木', '心'], par: 2,
    solution: [{ kind: 'split', char: '盲' }, { kind: 'merge', a: '氵', b: '目', result: '泪' }],
    clueZh: '寒江风急，一滴清波自眼眶悄然滑落。',
    clueEn: 'A quiet drop of water wells up and spills from the eye.',
    zhuHintZh: '先解「盲」字见目，复以江水润之。',
    zhuHintEn: 'Break Blindness to recover the Eye, then pair it with Water.',
  },
  {
    id: 't1-men', tier: 1, target: '闷', emoji: '🌫️',
    sources: ['忘'], seedTiles: ['门', '日', '氵'], par: 2,
    solution: [{ kind: 'split', char: '忘' }, { kind: 'merge', a: '门', b: '心', result: '闷' }],
    clueZh: '一颗心久闭重门之内，郁结难舒。',
    clueEn: 'A heavy heart shut tight behind closed doors, stifled in silence.',
    zhuHintZh: '自「忘」中取回本心，闭于双扉之内。',
    zhuHintEn: 'Recover the Heart from forgetting, then enclose it inside the Gate.',
  },
  {
    id: 't1-zao', tier: 1, target: '灶', emoji: '🔥',
    sources: ['尘'], seedTiles: ['火', '木', '口'], par: 2,
    solution: [{ kind: 'split', char: '尘' }, { kind: 'merge', a: '火', b: '土', result: '灶' }],
    clueZh: '寒舍隅角，泥土筑台而薪火烹茶之处。',
    clueEn: 'Warm flame cradled in packed clay where winter tea is brewed.',
    zhuHintZh: '散尘取土，引火相依，成炊爨之所。',
    zhuHintEn: 'Split Dust to gather Earth, then kindle Fire beside it.',
  },
  {
    id: 't1-xiu', tier: 1, target: '休', emoji: '🍃',
    sources: ['囚'], seedTiles: ['木', '火', '言'], par: 2,
    solution: [{ kind: 'split', char: '囚' }, { kind: 'merge', a: '人', b: '木', result: '休' }],
    clueZh: '远行客卸下行囊，倚老松树干暂歇片刻。',
    clueEn: 'A weary traveler leans against a shoreline tree to pause and rest.',
    zhuHintZh: '破囚得人，令其倚木而止。',
    zhuHintEn: 'Release the Person from the cell, then rest them beside the Tree.',
  },
  {
    id: 't1-xian', tier: 1, target: '闲', emoji: '🌿',
    sources: ['闩'], seedTiles: ['木', '人', '土'], par: 2,
    solution: [{ kind: 'split', char: '闩' }, { kind: 'merge', a: '门', b: '木', result: '闲' }],
    clueZh: '幽院双扉半掩，一株枯木横斜其间，清寂无事。',
    clueEn: 'A quiet courtyard gate framed by timber—unhurried stillness.',
    zhuHintZh: '卸去门闩，换以一株枯木入户。',
    zhuHintEn: 'Split the Bolt to obtain Gate, then frame it with a Tree.',
  },
  {
    id: 't1-jian', tier: 1, target: '间', emoji: '🌤️',
    sources: ['闩'], seedTiles: ['日', '月', '口'], par: 2,
    solution: [{ kind: 'split', char: '闩' }, { kind: 'merge', a: '门', b: '日', result: '间' }],
    clueZh: '一束天光自门隙斜照进来，分出两物之间的缝隙。',
    clueEn: 'A sliver of sunlight slips straight through the narrow crack of a gate.',
    zhuHintZh: '析闩得门，纳日光于门缝之中。',
    zhuHintEn: 'Split the Bolt to reveal Gate, then let the Sun shine through it.',
  },
  {
    id: 't1-qin', tier: 1, target: '沁', emoji: '💠',
    sources: ['忘'], seedTiles: ['氵', '目', '木'], par: 2,
    solution: [{ kind: 'split', char: '忘' }, { kind: 'merge', a: '氵', b: '心', result: '沁' }],
    clueZh: '山泉清凉，如甘露悄然渗入心脾。',
    clueEn: 'Cool spring water soaking gently into the heart to refresh the spirit.',
    zhuHintZh: '拆「忘」寻心，引流水相浸。',
    zhuHintEn: 'Split Forget to reclaim the Heart, then infuse it with Water.',
  },
  {
    id: 't1-xin', tier: 1, target: '信', emoji: '✉️',
    sources: ['囚'], seedTiles: ['言', '口', '门'], par: 2,
    solution: [{ kind: 'split', char: '囚' }, { kind: 'merge', a: '人', b: '言', result: '信' }],
    clueZh: '人既立言，则诺重千金；亦为缄封远寄之尺素。',
    clueEn: 'A person standing by their words—both sacred trust and a sealed letter.',
    zhuHintZh: '破囚得人，与案上之「言」相合。',
    zhuHintEn: 'Free the Person from captivity and unite them with Words.',
  },
  {
    id: 't1-xiang', tier: 1, target: '相', emoji: '👁️',
    sources: ['盲'], seedTiles: ['木', '氵', '人'], par: 2,
    solution: [{ kind: 'split', char: '盲' }, { kind: 'merge', a: '木', b: '目', result: '相' }],
    clueZh: '良匠选材，举目细察古木纹理。',
    clueEn: 'A keen eye closely inspecting timber to read its true grain.',
    zhuHintZh: '拆盲复明得目，以目省木。',
    zhuHintEn: 'Break Blind to recover the Eye, then examine the Tree.',
  },
  {
    id: 't1-du', tier: 1, target: '杜', emoji: '🪵',
    sources: ['尘'], seedTiles: ['木', '口', '火'], par: 2,
    solution: [{ kind: 'split', char: '尘' }, { kind: 'merge', a: '木', b: '土', result: '杜' }],
    clueZh: '伐木堆土，塞绝前路以防外患。',
    clueEn: 'Timber and packed earth sealing off a passage completely.',
    zhuHintZh: '析尘得土，与木并立而绝其路。',
    zhuHintEn: 'Split Dust for Earth, then join it with Tree to bar the way.',
  },
  {
    id: 't1-ben', tier: 1, target: '本', emoji: '🌱',
    sources: ['灭'], seedTiles: ['木', '人', '日'], par: 2,
    solution: [{ kind: 'split', char: '灭' }, { kind: 'merge', a: '木', b: '一', result: '本' }],
    clueZh: '古树之下着一横，直指万物滋生之根柢。',
    clueEn: 'A single mark placed at the base of a tree, pointing to its true root.',
    zhuHintZh: '拆灭取「一」，标于木下即得根本。',
    zhuHintEn: 'Split Quench to free One, then mark the root beneath Tree.',
  },
]

const TIER2_POOL: DailyTrialBlueprint[] = [
  {
    id: 't2-fen', tier: 2, target: '焚', emoji: '🔥',
    sources: ['灭'], seedTiles: ['木', '木', '日'], par: 3,
    solution: [
      { kind: 'split', char: '灭' },
      { kind: 'merge', a: '木', b: '木', result: '林' },
      { kind: 'merge', a: '林', b: '火', result: '焚' },
    ],
    clueZh: '双木成丛林，再以烈火燃之，烟柱直冲寒夜。',
    clueEn: 'Two trees gather into woods, then fire rises beneath to burn the timber.',
    zhuHintZh: '先成「林」，再自裂字取「火」燎林（3步）。',
    zhuHintEn: 'Build Woods (木+木) first, free Fire from the cracked tile, then ignite (3 moves).',
  },
  {
    id: 't2-xiang2', tier: 2, target: '想', emoji: '💭',
    sources: ['盲'], seedTiles: ['木', '心', '氵'], par: 3,
    solution: [
      { kind: 'split', char: '盲' },
      { kind: 'merge', a: '木', b: '目', result: '相' },
      { kind: 'merge', a: '相', b: '心', result: '想' },
    ],
    clueZh: '目中所见之相，悬于心头反复思量。',
    clueEn: 'First inspect timber with your eye, then hold that image inside your heart to ponder.',
    zhuHintZh: '拆「盲」得目 → 木+目=相 → 相+心（3步）。',
    zhuHintEn: 'Split Blind for Eye → combine with Tree (Inspect) → place over Heart (3 moves).',
  },
  {
    id: 't2-tian', tier: 2, target: '天', emoji: '🌌',
    sources: ['灭'], seedTiles: ['人', '一', '日'], par: 3,
    solution: [
      { kind: 'split', char: '灭' },
      { kind: 'merge', a: '人', b: '一', result: '大' },
      { kind: 'merge', a: '一', b: '大', result: '天' },
    ],
    clueZh: '人张双臂谓之大，大上加一，苍穹至高无上。',
    clueEn: 'A person stretches wide to become Great; one vault above Greatness becomes Heaven.',
    zhuHintZh: '人+一成「大」，再自裂字取第二枚「一」覆其顶（3步）。',
    zhuHintEn: 'Forge Great (人+一), free a second stroke from the cracked tile, and crown it (3 moves).',
  },
  {
    id: 't2-wang', tier: 2, target: '旺', emoji: '☀️',
    sources: ['尘'], seedTiles: ['一', '日', '月'], par: 3,
    solution: [
      { kind: 'split', char: '尘' },
      { kind: 'merge', a: '土', b: '一', result: '王' },
      { kind: 'merge', a: '王', b: '日', result: '旺' },
    ],
    clueZh: '一贯三土为王者，烈日临照其侧，气运昌盛炽烈。',
    clueEn: 'One stroke crowns Earth into a King; sunlight blazing beside the throne makes it thrive.',
    zhuHintZh: '拆尘得土 → 土+一=王 → 与「日」相合（3步）。',
    zhuHintEn: 'Split Dust for Earth → unite with One (King) → illuminate with Sun (3 moves).',
  },
  {
    id: 't2-quan', tier: 2, target: '全', emoji: '⭕',
    sources: ['囚'], seedTiles: ['土', '一', '木'], par: 3,
    solution: [
      { kind: 'split', char: '囚' },
      { kind: 'merge', a: '土', b: '一', result: '王' },
      { kind: 'merge', a: '人', b: '王', result: '全' },
    ],
    clueZh: '人覆玉王之上，完备无缺，周圆如一。',
    clueEn: 'Earth and One form a sovereign crown; shelter it beneath a Person to make it Whole.',
    zhuHintZh: '先铸「王」（土+一），再破囚取「人」盖其上（3步）。',
    zhuHintEn: 'Forge King (土+一), free Person from Captive, then unite them (3 moves).',
  },
  {
    id: 't2-cheng', tier: 2, target: '呈', emoji: '📜',
    sources: ['尘'], seedTiles: ['一', '口', '言'], par: 3,
    solution: [
      { kind: 'split', char: '尘' },
      { kind: 'merge', a: '土', b: '一', result: '王' },
      { kind: 'merge', a: '口', b: '王', result: '呈' },
    ],
    clueZh: '执言于殿前，开口直陈真相上达天听。',
    clueEn: 'Raising a clear voice directly before the throne to present the truth.',
    zhuHintZh: '拆尘得土 → 土+一=王 → 以「口」呈于王前（3步）。',
    zhuHintEn: 'Split Dust for Earth → build King (土+一) → pair with Mouth (3 moves).',
  },
  {
    id: 't2-ti', tier: 2, target: '体', emoji: '🧍',
    sources: ['囚'], seedTiles: ['木', '一', '心'], par: 3,
    solution: [
      { kind: 'split', char: '囚' },
      { kind: 'merge', a: '木', b: '一', result: '本' },
      { kind: 'merge', a: '人', b: '本', result: '体' },
    ],
    clueZh: '木下为本，人以之为根基，成血肉形骸之总称。',
    clueEn: 'Mark the Root of a tree, then stand a Person beside it—the living Body.',
    zhuHintZh: '先合木+一为「本」，破囚得「人」与之相依（3步）。',
    zhuHintEn: 'Forge Root (木+一), free Person from Captive, then combine (3 moves).',
  },
  {
    id: 't2-sen', tier: 2, target: '森', emoji: '🌲',
    sources: [], seedTiles: ['木', '木', '木', '火', '人'], par: 2,
    solution: [
      { kind: 'merge', a: '木', b: '木', result: '林' },
      { kind: 'merge', a: '林', b: '木', result: '森' },
    ],
    clueZh: '重木成林犹未足，三木层叠方显幽邃无际。',
    clueEn: 'Two trees make a grove; stack a third to grow a deep, shadowed forest.',
    zhuHintZh: '莫为火与人所惑，唯三「木」层层相叠（2步）。',
    zhuHintEn: 'Ignore Fire and Person—build Woods first, then add one more Tree (2 moves).',
  },
  {
    id: 't2-jing', tier: 2, target: '晶', emoji: '✨',
    sources: [], seedTiles: ['日', '日', '日', '月', '一'], par: 2,
    solution: [
      { kind: 'merge', a: '日', b: '日', result: '昌' },
      { kind: 'merge', a: '日', b: '昌', result: '晶' },
    ],
    clueZh: '二日为昌，三日齐耀，澄澈如冰玉之光。',
    clueEn: 'Two suns grow Radiant; unite a third sun for blinding Crystal brilliance.',
    zhuHintZh: '舍月与一，先合双日为「昌」，再添第三日（2步）。',
    zhuHintEn: 'Resist Moon and One—stack two Suns into Radiant, then add the third (2 moves).',
  },
  {
    id: 't2-zhong', tier: 2, target: '众', emoji: '👥',
    sources: ['囚'], seedTiles: ['人', '人', '木'], par: 3,
    solution: [
      { kind: 'split', char: '囚' },
      { kind: 'merge', a: '人', b: '人', result: '从' },
      { kind: 'merge', a: '从', b: '人', result: '众' },
    ],
    clueZh: '二人相随为从，三人并聚成群庶之象。',
    clueEn: 'Two figures Follow; release a third and they swell into a Crowd.',
    zhuHintZh: '破囚凑齐三「人」，先合「从」再成三众（3步）。',
    zhuHintEn: 'Free the trapped Person, merge two into Follow, then join the third (3 moves).',
  },
  {
    id: 't2-pin', tier: 2, target: '品', emoji: '🍵',
    sources: [], seedTiles: ['口', '口', '口', '门', '言'], par: 2,
    solution: [
      { kind: 'merge', a: '口', b: '口', result: '吕' },
      { kind: 'merge', a: '吕', b: '口', result: '品' },
    ],
    clueZh: '三口品评茶香高下，亦指器物之格调。',
    clueEn: 'Three mouths tasting tea side by side to savor and judge its quality.',
    zhuHintZh: '先合双口成「吕」，再合第三口（2步）。',
    zhuHintEn: 'Combine two Mouths into Spine (吕), then add the third Mouth (2 moves).',
  },
  {
    id: 't2-yan', tier: 2, target: '焱', emoji: '🎇',
    sources: ['灭'], seedTiles: ['火', '火', '土'], par: 3,
    solution: [
      { kind: 'split', char: '灭' },
      { kind: 'merge', a: '火', b: '火', result: '炎' },
      { kind: 'merge', a: '炎', b: '火', result: '焱' },
    ],
    clueZh: '二火成炎，三火竞炽，星火漫天争飞。',
    clueEn: 'Two fires make a Blaze; free a third flame to send wild Sparks skyward.',
    zhuHintZh: '拆灭出第三火，先合双火成「炎」，再添烈火（3步）。',
    zhuHintEn: 'Split Quench for a third Fire, merge Blaze (火+火), then crown with Fire (3 moves).',
  },
]

const TIER3_POOL: DailyTrialBlueprint[] = [
  {
    id: 't3-tun', tier: 3, target: '吞', emoji: '🌑',
    sources: ['灭'], seedTiles: ['人', '一', '口', '门'], par: 4,
    solution: [
      { kind: 'split', char: '灭' },
      { kind: 'merge', a: '人', b: '一', result: '大' },
      { kind: 'merge', a: '一', b: '大', result: '天' },
      { kind: 'merge', a: '天', b: '口', result: '吞' },
    ],
    clueZh: '由人成大，由大成天，复张巨口纳苍穹于喉。',
    clueEn: 'Grow Person into Great, crown Great into Heaven—then open a Mouth wide enough to Swallow the sky.',
    zhuHintZh: '拆灭取一 → 人+一=大 → 一+大=天 → 天+口（4步）。',
    zhuHintEn: 'Split Quench → Person+One=Great → One+Great=Heaven → Heaven+Mouth (4 moves).',
  },
  {
    id: 't3-tian2', tier: 3, target: '忝', emoji: '🙏',
    sources: ['忘'], seedTiles: ['人', '一', '一', '日'], par: 4,
    solution: [
      { kind: 'split', char: '忘' },
      { kind: 'merge', a: '人', b: '一', result: '大' },
      { kind: 'merge', a: '一', b: '大', result: '天' },
      { kind: 'merge', a: '天', b: '心', result: '忝' },
    ],
    clueZh: '苍天临于心上，自省愧疚，恐辱没先德。',
    clueEn: 'Forge Heaven above, free a lost Heart below—humility and quiet Shame beneath the sky.',
    zhuHintZh: '先由人+一+一筑「天」，再拆「忘」取心置其下（4步）。',
    zhuHintEn: 'Build Person→Great→Heaven, split Forget for Heart, then join them (4 moves).',
  },
  {
    id: 't3-yao', tier: 3, target: '垚', emoji: '⛰️',
    sources: ['尘'], seedTiles: ['土', '土', '一', '火'], par: 3,
    solution: [
      { kind: 'split', char: '尘' },
      { kind: 'merge', a: '土', b: '土', result: '圭' },
      { kind: 'merge', a: '土', b: '圭', result: '垚' },
    ],
    clueZh: '聚散尘而得土，双土为圭，三土叠起巍巍高山。',
    clueEn: 'Gather Earth from Dust; double Earth forms a Jade Scepter, triple Earth rises into a towering Peak.',
    zhuHintZh: '勿贪「王」「灶」，拆尘齐三土，先成「圭」再成峰（3步）。',
    zhuHintEn: 'Skip King and Hearth—split Dust for a third Earth, form Scepter (土+土), then crown it (3 moves).',
  },
  {
    id: 't3-xiang-dual', tier: 3, target: '想', emoji: '🧭',
    sources: ['盲', '忘'], seedTiles: ['木', '氵', '门'], par: 4,
    solution: [
      { kind: 'split', char: '盲' },
      { kind: 'split', char: '忘' },
      { kind: 'merge', a: '木', b: '目', result: '相' },
      { kind: 'merge', a: '相', b: '心', result: '想' },
    ],
    clueZh: '先破双盲复明目，再解遗忘寻本心；审木成相，相入于心。',
    clueEn: 'Shatter both Blindness and Forgetting: inspect timber with recovered sight, then hold it in your heart to Ponder.',
    zhuHintZh: '双裂皆拆：盲得目、忘得心 → 木+目=相 → 相+心（4步）。',
    zhuHintEn: 'Split BOTH cracked tiles (Eye & Heart) → Tree+Eye=Inspect → Inspect+Heart (4 moves).',
  },
  {
    id: 't3-ti-dual', tier: 3, target: '体', emoji: '🏛️',
    sources: ['囚', '灭'], seedTiles: ['木', '言', '日'], par: 4,
    solution: [
      { kind: 'split', char: '囚' },
      { kind: 'split', char: '灭' },
      { kind: 'merge', a: '木', b: '一', result: '本' },
      { kind: 'merge', a: '人', b: '本', result: '体' },
    ],
    clueZh: '脱囚笼而出人，拨残灰而取一；立木之本，铸人之形。',
    clueEn: 'Break both Captive and Quench: mark the Root of a tree, then stand a Person beside it to form the Body.',
    zhuHintZh: '双裂皆拆：囚得人、灭得一 → 木+一=本 → 人+本（4步）。',
    zhuHintEn: 'Split Captive (Person) & Quench (One) → Tree+One=Root → Person+Root (4 moves).',
  },
  {
    id: 't3-quan-dual', tier: 3, target: '全', emoji: '👑',
    sources: ['尘', '囚'], seedTiles: ['一', '火', '木'], par: 4,
    solution: [
      { kind: 'split', char: '尘' },
      { kind: 'split', char: '囚' },
      { kind: 'merge', a: '土', b: '一', result: '王' },
      { kind: 'merge', a: '人', b: '王', result: '全' },
    ],
    clueZh: '拂尘取土、破囚出人；一土立王，人覆其上乃得圆满。',
    clueEn: 'Split Dust for Earth and Captive for Person; crown Earth into King, then shelter it to become Whole.',
    zhuHintZh: '双裂皆拆：尘得土、囚得人 → 土+一=王 → 人+王（4步）。',
    zhuHintEn: 'Split Dust (Earth) & Captive (Person) → Earth+One=King → Person+King (4 moves).',
  },
  {
    id: 't3-wang-dual', tier: 3, target: '旺', emoji: '🔆',
    sources: ['尘', '闩'], seedTiles: ['日', '口', '月'], par: 4,
    solution: [
      { kind: 'split', char: '尘' },
      { kind: 'split', char: '闩' },
      { kind: 'merge', a: '土', b: '一', result: '王' },
      { kind: 'merge', a: '王', b: '日', result: '旺' },
    ],
    clueZh: '拆尘得土、卸闩取一，土一相贯成王，日光普照而兴盛。',
    clueEn: 'Split Dust for Earth and Bolt for One; fuse King, then shine the Sun beside it to Thrive.',
    zhuHintZh: '双裂皆拆：尘得土、闩得一 → 土+一=王 → 王+日（4步）。',
    zhuHintEn: 'Split Dust (Earth) & Bolt (One) → Earth+One=King → King+Sun (4 moves).',
  },
  {
    id: 't3-cheng-dual', tier: 3, target: '呈', emoji: '⚖️',
    sources: ['尘', '灭'], seedTiles: ['口', '日', '门'], par: 4,
    solution: [
      { kind: 'split', char: '尘' },
      { kind: 'split', char: '灭' },
      { kind: 'merge', a: '土', b: '一', result: '王' },
      { kind: 'merge', a: '口', b: '王', result: '呈' },
    ],
    clueZh: '尘中取土，灭中取一，筑坛立王，再开口当庭陈情。',
    clueEn: 'Draw Earth from Dust and One from Quench to form King, then speak before the throne to Present evidence.',
    zhuHintZh: '双裂皆拆：尘得土、灭得一 → 土+一=王 → 口+王（4步）。',
    zhuHintEn: 'Split Dust (Earth) & Quench (One) → Earth+One=King → Mouth+King (4 moves).',
  },
  {
    id: 't3-san', tier: 3, target: '三', emoji: '☰',
    sources: ['灭', '闩'], seedTiles: ['一', '日', '木'], par: 4,
    solution: [
      { kind: 'split', char: '灭' },
      { kind: 'split', char: '闩' },
      { kind: 'merge', a: '一', b: '一', result: '二' },
      { kind: 'merge', a: '二', b: '一', result: '三' },
    ],
    clueZh: '一生二，二生三；三才既备，万物由此化生。',
    clueEn: 'One begets Two, and Two begets Three—Heaven, Earth, and Humanity in triple balance.',
    zhuHintZh: '拆灭与闩各取一横，聚齐三枚「一」，依次合二成三（4步）。',
    zhuHintEn: 'Split BOTH cracked tiles to gather three Ones, then merge One→Two→Three (4 moves).',
  },
  {
    id: 't3-tun-dual', tier: 3, target: '吞', emoji: '🌊',
    sources: ['囚', '闩'], seedTiles: ['一', '口', '木'], par: 5,
    solution: [
      { kind: 'split', char: '囚' },
      { kind: 'split', char: '闩' },
      { kind: 'merge', a: '人', b: '一', result: '大' },
      { kind: 'merge', a: '一', b: '大', result: '天' },
      { kind: 'merge', a: '天', b: '口', result: '吞' },
    ],
    clueZh: '破囚出人、卸闩得一，先成大再顶天，最后以口吞纳沧溟。',
    clueEn: 'Break Captive and Bolt, rise from Person to Great to Heaven, and open a Mouth to Swallow the horizon.',
    zhuHintZh: '双裂皆拆得「人」「一」→ 人+一=大 → 一+大=天 → 天+口（5步）。',
    zhuHintEn: 'Split Captive & Bolt → Person+One=Great → One+Great=Heaven → Heaven+Mouth (5 moves).',
  },
  {
    id: 't3-fen-trap', tier: 3, target: '焚', emoji: '🏮',
    sources: ['灭'], seedTiles: ['木', '木', '人', '门'], par: 3,
    solution: [
      { kind: 'split', char: '灭' },
      { kind: 'merge', a: '木', b: '木', result: '林' },
      { kind: 'merge', a: '林', b: '火', result: '焚' },
    ],
    clueZh: '门人皆虚影，唯林中起火方能照破寒江大雾。',
    clueEn: 'Ignore gate and traveler—gather twin trees into woods, free the trapped flame, and Burn a signal beacon.',
    zhuHintZh: '避开休/闪/闲陷阱：拆灭取火，合双木为林，以火焚林（3步）。',
    zhuHintEn: 'Avoid Rest/Flash/Idle traps: split Quench for Fire, build Woods (木+木), then ignite (3 moves).',
  },
  {
    id: 't3-tian-dual', tier: 3, target: '忝', emoji: '🕯️',
    sources: ['囚', '忘'], seedTiles: ['一', '一', '门'], par: 5,
    solution: [
      { kind: 'split', char: '囚' },
      { kind: 'split', char: '忘' },
      { kind: 'merge', a: '人', b: '一', result: '大' },
      { kind: 'merge', a: '一', b: '大', result: '天' },
      { kind: 'merge', a: '天', b: '心', result: '忝' },
    ],
    clueZh: '出囚得人，解忘得心；人顶双横立苍天，心悬其下怀愧怍。',
    clueEn: 'Free both Person and Heart, build Person→Great→Heaven, and place Heart beneath Heaven in quiet Shame.',
    zhuHintZh: '双裂皆拆：囚得人、忘得心 → 人+一=大 → 一+大=天 → 天+心（5步）。',
    zhuHintEn: 'Split Captive & Forget → Person+One=Great → One+Great=Heaven → Heaven+Heart (5 moves).',
  },
]

export const ALL_DAILY_BLUEPRINTS: DailyTrialBlueprint[] = [
  ...TIER1_POOL,
  ...TIER2_POOL,
  ...TIER3_POOL,
]

function hashString(str: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function dateKeyFromDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0)
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey)
  d.setDate(d.getDate() + delta)
  return dateKeyFromDate(d)
}

export function dailyNumberForDate(dateKey: string): number {
  const a = parseDateKey(DAILY_EPOCH)
  const b = parseDateKey(dateKey)
  const diff = Math.round((b.getTime() - a.getTime()) / 86400000)
  return diff + 1
}

export function dateKeyForDailyNumber(num: number): string {
  return addDays(DAILY_EPOCH, num - 1)
}

export function msUntilNextLocalMidnight(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0)
  return Math.max(0, next.getTime() - now.getTime())
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}

function pickFrom<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length) % arr.length]
}

export function generateDailyPuzzle(dateKey: string): DailyPuzzle {
  const rand = mulberry32(hashString(`ink-rift-daily:${dateKey}`))
  const t1 = pickFrom(TIER1_POOL, rand)
  const t2Candidates = TIER2_POOL.filter((b) => b.target !== t1.target)
  const t2 = pickFrom(t2Candidates, rand)
  const t3Candidates = TIER3_POOL.filter((b) => b.target !== t1.target && b.target !== t2.target)
  const t3 = pickFrom(t3Candidates, rand)
  return {
    seedKey: `daily:${dateKey}`,
    dateKey,
    number: Math.max(1, dailyNumberForDate(dateKey)),
    isPractice: false,
    trials: [t1, t2, t3],
  }
}

export function generatePracticePuzzle(practiceIndex: number): DailyPuzzle {
  const rand = mulberry32(hashString(`ink-rift-practice:${practiceIndex}`))
  const t1 = pickFrom(TIER1_POOL, rand)
  const t2Candidates = TIER2_POOL.filter((b) => b.target !== t1.target)
  const t2 = pickFrom(t2Candidates, rand)
  const t3Candidates = TIER3_POOL.filter((b) => b.target !== t1.target && b.target !== t2.target)
  const t3 = pickFrom(t3Candidates, rand)
  return {
    seedKey: `practice:${practiceIndex}`,
    dateKey: null,
    number: practiceIndex,
    isPractice: true,
    trials: [t1, t2, t3],
  }
}

export function createTrialState(bp: DailyTrialBlueprint, trialIndex: number): DailyTrialState {
  const sources = bp.sources.map((char, i) => ({ id: `d${trialIndex}-src${i}-${char}`, char }))
  const tiles: Tile[] = bp.seedTiles.map((char, i) => ({
    id: `d${trialIndex}-seed${i}-${char}`,
    char,
    born: false,
    anchor: true,
    origin: 'seed',
  }))
  return {
    trialIndex,
    polarity: 'ink',
    sources,
    tiles,
    selected: null,
    seq: sources.length + tiles.length,
    moves: 0,
    misses: 0,
    hints: 0,
    solved: false,
    history: [],
  }
}

export function splitDailySource(
  st: DailyTrialState,
  bp: DailyTrialBlueprint,
  sourceId: string,
): { ok: boolean; state: DailyTrialState; char?: string; parts?: [string, string] } {
  if (st.solved) return { ok: false, state: st }
  const src = st.sources.find((s) => s.id === sourceId)
  if (!src) return { ok: false, state: st }
  const parts = SPLITS[src.char]
  if (!parts) return { ok: false, state: st }

  const snap = {
    sources: st.sources.map((s) => ({ ...s })),
    tiles: st.tiles.map((t) => ({ ...t })),
    selected: st.selected,
    seq: st.seq,
    moves: st.moves,
  }
  const s1 = st.seq + 1
  const s2 = st.seq + 2
  const t1: Tile = { id: `d${st.trialIndex}-${s1}-${parts[0]}`, char: parts[0], born: true, anchor: true, origin: 'split' }
  const t2: Tile = { id: `d${st.trialIndex}-${s2}-${parts[1]}`, char: parts[1], born: true, anchor: true, origin: 'split' }
  const nextTiles = [...st.tiles, t1, t2]
  const solved = nextTiles.some((t) => t.char === bp.target)
  return {
    ok: true,
    char: src.char,
    parts,
    state: {
      ...st,
      sources: st.sources.filter((s) => s.id !== sourceId),
      tiles: nextTiles,
      selected: null,
      seq: s2,
      moves: st.moves + 1,
      solved,
      history: [...st.history, snap],
    },
  }
}

export function mergeDailyTiles(
  st: DailyTrialState,
  bp: DailyTrialBlueprint,
  aId: string,
  bId: string,
): { ok: boolean; state: DailyTrialState; result?: string; isTarget?: boolean } {
  if (st.solved || aId === bId) return { ok: false, state: st }
  const a = st.tiles.find((t) => t.id === aId)
  const b = st.tiles.find((t) => t.id === bId)
  if (!a || !b) return { ok: false, state: st }
  const recipe = findRecipe(a.char, b.char)
  if (!recipe) {
    return {
      ok: false,
      state: { ...st, selected: null, misses: st.misses + 1 },
    }
  }
  const snap = {
    sources: st.sources.map((s) => ({ ...s })),
    tiles: st.tiles.map((t) => ({ ...t })),
    selected: st.selected,
    seq: st.seq,
    moves: st.moves,
  }
  const seq = st.seq + 1
  const born: Tile = {
    id: `d${st.trialIndex}-${seq}-${recipe.result}`,
    char: recipe.result,
    born: true,
    anchor: true,
    origin: 'merge',
  }
  const nextTiles = [...st.tiles.filter((t) => t.id !== aId && t.id !== bId), born]
  const isTarget = recipe.result === bp.target
  return {
    ok: true,
    result: recipe.result,
    isTarget,
    state: {
      ...st,
      tiles: nextTiles,
      selected: null,
      seq,
      moves: st.moves + 1,
      solved: isTarget,
      history: [...st.history, snap],
    },
  }
}

export function undoDailyTrial(st: DailyTrialState): { ok: boolean; state: DailyTrialState } {
  if (st.history.length === 0 || st.solved) return { ok: false, state: st }
  const history = [...st.history]
  const prev = history.pop()!
  return {
    ok: true,
    state: {
      ...st,
      ...prev,
      history,
    },
  }
}

export function resetDailyTrial(bp: DailyTrialBlueprint, st: DailyTrialState): DailyTrialState {
  const fresh = createTrialState(bp, st.trialIndex)
  return {
    ...fresh,
    polarity: st.polarity,
    misses: st.misses,
    hints: st.hints,
  }
}

/**
 * Context-aware next hint step based on current sources & tiles.
 */
export function nextHintForTrial(st: DailyTrialState, bp: DailyTrialBlueprint): TrialStep | null {
  if (st.solved) return null
  for (const step of bp.solution) {
    if (step.kind === 'split') {
      if (st.sources.some((s) => s.char === step.char)) return step
    } else {
      const hasResult = st.tiles.some((t) => t.char === step.result)
      if (hasResult) continue
      const counts = new Map<string, number>()
      for (const t of st.tiles) counts.set(t.char, (counts.get(t.char) ?? 0) + 1)
      const needA = counts.get(step.a) ?? 0
      const needB = step.a === step.b ? needA - 1 : (counts.get(step.b) ?? 0)
      if (needA >= 1 && needB >= 1) return step
    }
  }
  // If user merged away a needed tile, point to the first missing solution step
  return bp.solution[0] ?? null
}

export function computeMedal(moves: number, par: number, misses: number, hints: number): TrialMedal {
  if (hints === 0 && misses === 0 && moves <= par) return 'gold'
  if (hints === 0) return 'zhu'
  return 'ink'
}

export function buildTrialRecord(st: DailyTrialState, bp: DailyTrialBlueprint): TrialRecord {
  return {
    target: bp.target,
    moves: st.moves,
    par: bp.par,
    misses: st.misses,
    hints: st.hints,
    medal: computeMedal(st.moves, bp.par, st.misses, st.hints),
  }
}

export function formatShareText(
  puzzle: DailyPuzzle,
  trials: TrialRecord[],
  streak: number,
  locale: Locale,
): string {
  const roman = ['I', 'II', 'III']
  const medalBox: Record<TrialMedal, string> = {
    gold: '🟨',
    zhu: '🟥',
    ink: '⬛',
  }
  const header = puzzle.isPractice
    ? locale === 'en'
      ? `Ink Rift · Practice #${puzzle.number}`
      : `墨隙 · 演武卷 #${puzzle.number}`
    : locale === 'en'
      ? `Ink Rift · Daily #${puzzle.number} (${puzzle.dateKey})`
      : `墨隙 · 每日一隙 #${puzzle.number} (${puzzle.dateKey})`

  const rows = trials.map((r, i) => {
    const bp = puzzle.trials[i]
    const hintMark = r.hints > 0 ? ` · 💡${r.hints}` : ''
    return `${roman[i].padEnd(3, ' ')} ${bp?.emoji ?? '❖'} ${medalBox[r.medal]} (${r.moves}/${r.par})${hintMark}`
  })

  const footer = puzzle.isPractice
    ? locale === 'en'
      ? 'Hanzi Alchemy · Dual-World Puzzle'
      : '汉字解构 · 双界推演'
    : locale === 'en'
      ? `🔥 Streak: ${streak} · ink-rift`
      : `🔥 连胜 ${streak} 天 · 墨隙`

  return [header, ...rows, footer].join('\n')
}

export function loadDailyStore(): DailyStore {
  const empty: DailyStore = { records: {}, currentStreak: 0, bestStreak: 0, lastSolvedDate: null }
  try {
    const raw = localStorage.getItem(DAILY_STORE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<DailyStore>
    if (!parsed || typeof parsed !== 'object' || !parsed.records || typeof parsed.records !== 'object') {
      return empty
    }
    return {
      records: parsed.records,
      currentStreak: Number(parsed.currentStreak) || 0,
      bestStreak: Number(parsed.bestStreak) || 0,
      lastSolvedDate: typeof parsed.lastSolvedDate === 'string' ? parsed.lastSolvedDate : null,
    }
  } catch {
    return empty
  }
}

export function computeCurrentStreak(
  records: Record<string, DailyRecord>,
  todayKey = dateKeyFromDate(new Date()),
): number {
  let cursor = records[todayKey]
    ? todayKey
    : records[addDays(todayKey, -1)]
      ? addDays(todayKey, -1)
      : null
  if (!cursor) return 0
  let count = 0
  while (records[cursor]) {
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
}

export function recordDailyCompletion(
  store: DailyStore,
  record: DailyRecord,
  todayKey = dateKeyFromDate(new Date()),
): DailyStore {
  const already = !!store.records[record.dateKey]
  const records = { ...store.records, [record.dateKey]: already ? store.records[record.dateKey] : record }

  // Recompute consecutive calendar streaks purely from sorted date keys
  const dates = Object.keys(records).sort()
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const d of dates) {
    if (prev && addDays(prev, 1) === d) run += 1
    else run = 1
    if (run > best) best = run
    prev = d
  }

  const latest = dates[dates.length - 1] ?? null
  const current = computeCurrentStreak(records, todayKey)

  const next: DailyStore = {
    records,
    currentStreak: current,
    bestStreak: Math.max(store.bestStreak, best),
    lastSolvedDate: latest,
  }
  try {
    localStorage.setItem(DAILY_STORE_KEY, JSON.stringify(next))
  } catch {
    /* private mode */
  }
  return next
}

export function recipeSummary(target: string, locale: Locale): string {
  const r = RECIPES.find((x) => x.result === target)
  if (!r) return target
  if (locale === 'zh') return `${r.a} + ${r.b} = ${r.result} · ${r.note}`
  return `${r.a} (${glyphEn(r.a)}) + ${r.b} (${glyphEn(r.b)}) = ${r.result} (${glyphEn(r.result)})`
}
