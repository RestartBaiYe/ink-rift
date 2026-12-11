import type { Recipe } from '../core/types'

/** 十六字根；水以偏旁「氵」取用。 */
export const ROOTS: { char: string; label: string }[] = [
  { char: '日', label: '日' }, { char: '月', label: '月' }, { char: '火', label: '火' }, { char: '氵', label: '水' },
  { char: '木', label: '木' }, { char: '人', label: '人' }, { char: '门', label: '门' }, { char: '口', label: '口' },
  { char: '目', label: '目' }, { char: '心', label: '心' }, { char: '一', label: '一' }, { char: '言', label: '言' },
  { char: '亡', label: '亡' }, { char: '为', label: '为' }, { char: '小', label: '小' }, { char: '土', label: '土' },
]

export const ROOT_CHARS = ROOTS.map((r) => r.char)

/** 51 组可逆字理，全部由十六字根层层相合。 */
export const RECIPES: Recipe[] = [
  { a: '日', b: '月', result: '明', note: '日月相推而明生焉，照临四方。', anim: 'light' },
  { a: '日', b: '一', result: '旦', note: '日出于地上一，旦也，明之始。', anim: 'light' },
  { a: '日', b: '日', result: '昌', note: '二日叠耀，昌言盛美。', anim: 'light' },
  { a: '日', b: '昌', result: '晶', note: '三日为晶，光之至盛。', anim: 'light' },
  { a: '木', b: '木', result: '林', note: '二木并立为林，平土有丛木。', anim: 'wood' },
  { a: '林', b: '木', result: '森', note: '木多貌，森森然深邃。', anim: 'wood' },
  { a: '林', b: '火', result: '焚', note: '火在林上，林焚野燎。', anim: 'fire' },
  { a: '火', b: '火', result: '炎', note: '二火相重，炎威赫赫。', anim: 'fire' },
  { a: '炎', b: '火', result: '焱', note: '三火为焱，火花爭飞。', anim: 'fire' },
  { a: '人', b: '木', result: '休', note: '人倚木而息，止息之意。', anim: 'leaf' },
  { a: '门', b: '人', result: '闪', note: '人自门中窥见，暂见而疾。', anim: 'gate' },
  { a: '门', b: '口', result: '问', note: '以口叩门而讯，问其事。', anim: 'speech' },
  { a: '门', b: '心', result: '闷', note: '心闭于门内，郁而不舒。', anim: 'heart' },
  { a: '门', b: '一', result: '闩', note: '横一以持门，所以固闭。', anim: 'gate' },
  { a: '门', b: '木', result: '闲', note: '门中有木以阑，防也。', anim: 'gate' },
  { a: '门', b: '日', result: '间', note: '门中有日，隙也，两物之间。', anim: 'gate' },
  { a: '氵', b: '目', result: '泪', note: '目出水曰泪，泣下沾襟。', anim: 'water' },
  { a: '亡', b: '目', result: '盲', note: '目无眸子，亡其明也。', anim: 'eye' },
  { a: '亡', b: '心', result: '忘', note: '心有所亡，不识其事。', anim: 'heart' },
  { a: '人', b: '言', result: '信', note: '人言为信，言而有实。', anim: 'speech' },
  { a: '人', b: '为', result: '伪', note: '人为而非天，诈饰其真。', anim: 'ink' },
  { a: '一', b: '火', result: '灭', note: '一以覆火，火尽而熄。', anim: 'fire' },
  { a: '木', b: '目', result: '相', note: '以目省木，审视其材。', anim: 'eye' },
  { a: '相', b: '心', result: '想', note: '心有所相，思之在怀。', anim: 'heart' },
  { a: '人', b: '人', result: '从', note: '二人相随，相听而行。', anim: 'crowd' },
  { a: '从', b: '人', result: '众', note: '三人为众，群庶之谓。', anim: 'crowd' },
  { a: '口', b: '口', result: '吕', note: '二口相承，脊骨之象。', anim: 'speech' },
  { a: '吕', b: '口', result: '品', note: '三口为品，品评之。', anim: 'speech' },
  { a: '氵', b: '木', result: '沐', note: '以水濯发，洁其身首。', anim: 'water' },
  { a: '氵', b: '日', result: '汨', note: '水名，汨罗之汨。', anim: 'water' },
  { a: '木', b: '一', result: '本', note: '木下曰本，一以指其根。', anim: 'wood' },
  { a: '人', b: '一', result: '大', note: '人张其臂，天大地大人亦大。', anim: 'ink' },
  { a: '一', b: '大', result: '天', note: '一大之上，颠也至高。', anim: 'light' },
  { a: '天', b: '口', result: '吞', note: '口在天下，纳物于喉。', anim: 'speech' },
  { a: '天', b: '心', result: '忝', note: '天在心下，辱没其先。', anim: 'heart' },
  { a: '氵', b: '心', result: '沁', note: '水渗入心，浸润之意。', anim: 'water' },
  { a: '小', b: '土', result: '尘', note: '细土曰尘，风起即散。', anim: 'earth' },
  { a: '月', b: '月', result: '朋', note: '二月相并，同类相亲。', anim: 'light' },
  { a: '土', b: '一', result: '王', note: '一贯三为王，天地人无所不王。', anim: 'earth' },
  { a: '王', b: '日', result: '旺', note: '日临王上，光盛而炽。', anim: 'light' },
  { a: '人', b: '王', result: '全', note: '人王相合为全，无亏缺。', anim: 'ink' },
  { a: '口', b: '王', result: '呈', note: '口陈于王前，显现上达。', anim: 'speech' },
  { a: '火', b: '土', result: '灶', note: '火在土上，炊爨之处。', anim: 'fire' },
  { a: '土', b: '土', result: '圭', note: '二土为圭，古之瑞玉。', anim: 'earth' },
  { a: '土', b: '圭', result: '垚', note: '三土为垚，积土成峰。', anim: 'earth' },
  { a: '一', b: '一', result: '二', note: '一加一为二，天地之数始分。', anim: 'ink' },
  { a: '二', b: '一', result: '三', note: '二加一为三，三才备而万物生。', anim: 'ink' },
  { a: '口', b: '言', result: '唁', note: '口言相合为唁，慰其哀。', anim: 'speech' },
  { a: '口', b: '土', result: '吐', note: '口土为吐，吐故纳新。', anim: 'earth' },
  { a: '木', b: '土', result: '杜', note: '木土为杜，塞而绝之。', anim: 'wood' },
  { a: '人', b: '本', result: '体', note: '人为本，形骸之总。', anim: 'ink' },
]

export const mergeKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`)

const MERGE_MAP = new Map<string, Recipe>()
for (const r of RECIPES) MERGE_MAP.set(mergeKey(r.a, r.b), r)

export function findRecipe(a: string, b: string): Recipe | undefined {
  return MERGE_MAP.get(mergeKey(a, b))
}

export const RECIPE_BY_RESULT = new Map<string, Recipe>(RECIPES.map((r) => [r.result, r]))

export const SPLITS: Record<string, [string, string]> = {
  灭: ['一', '火'], 尘: ['小', '土'], 闩: ['门', '一'],
  囚: ['囗', '人'], 盲: ['亡', '目'], 忘: ['亡', '心'],
}

export const TOTAL_RECIPES = RECIPES.length

export const ANIM_LABEL: Record<Recipe['anim'], string> = {
  light: '金光绽放', fire: '火星升腾', water: '水墨涟漪', wood: '枝桠生长',
  ink: '墨韵晕散', heart: '心波微动', eye: '眸光一闪', gate: '门扉轻启',
  crowd: '人影相随', speech: '言纹扩散', leaf: '竹叶飘落', earth: '微尘落定',
}

const CODEX_KEY = 'moxi.codex.v2'

export function loadCodex(): string[] {
  try {
    const raw = localStorage.getItem(CODEX_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function saveCodex(chars: string[]): void {
  try {
    localStorage.setItem(CODEX_KEY, JSON.stringify([...new Set(chars)]))
  } catch {
    /* 私密模式不持久化 */
  }
}
