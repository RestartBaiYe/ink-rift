import type { ActDef } from '../core/types'

/** 五幕定稿：过关只认数据步骤，演出与视频永不参与判定。 */
export const ACTS: ActDef[] = [
  {
    id: 1, key: 'dark', title: '第一幕 · 暗室', short: '暗室', verse: '寒窗欺烛冷，素壁隐朱深', motto: '残灯照壁',
    inkText: '子夜窗寒，残烛已【灭】，案积微【尘】，壁间似有暗刻。',
    zhuText: '腊月无火，驿室空明，四壁皎然，殊无异状。',
    guide: { char: '灭', text: '轻点拆字' },
    sources: [{ id: 'src-mie', char: '灭', splittable: true }, { id: 'src-chen', char: '尘', splittable: true }],
    seedTray: [],
    splits: [{ char: '灭', parts: ['一', '火'], step: 'split_mie' }, { char: '尘', parts: ['小', '土'], step: 'dustClear' }],
    merges: [],
    hotspots: [{ id: 'lamp', label: '案头冷灯', hint: '置火于灯', accepts: ['火'], step: 'lampLit', world: 'both', x: 84, y: 66, w: 15, h: 24, round: true }],
    required: ['dustClear', 'lampLit'],
    evolutions: [{ step: 'lampLit', video: 'act1_ignite', effect: 'ignite' }, { step: 'dustClear', effect: 'dust' }],
    inscription: { lines: ['子时三刻', '寒江无渡'], x: 68, y: 33, vertical: true, appearAfter: ['lampLit', 'dustClear'], world: 'both' },
    hints: [
      '灯不燃，是因为火还锁在一个字里。先拆「灭」，得「一」与「火」。',
      '轻点带雕版裂纹的「灭」；再从字阵中选「火」，点亮案头那盏冷灯。',
      '最后拆「尘」拂去积灰。灯起、尘落，素壁才会显出那八个字。',
    ],
    evidence: { id: 'wall-mark', name: '壁上朱痕', glyph: '痕', deduction: '子时赴约，非无故失踪。' },
    coda: '灯起，尘落。壁上朱痕只留下八个字：子时三刻，寒江无渡。',
    handover: '朱门自内闩死，书生如何消失于雨夜？',
  },
  {
    id: 2, key: 'cage', title: '第二幕 · 囚笼', short: '囚笼', verse: '重扉沉夜静，断袂系芦寒', motto: '重门夜雨',
    inkText: '户【闩】内拒，影【囚】暗隅，铜环微系江芦半寸。',
    zhuText: '驿丞供状：客闭【门】独宿，终夜无【口】角，诘朝人杳。',
    sources: [{ id: 'src-shuan', char: '闩', splittable: true }, { id: 'src-qiu', char: '囚', splittable: true }],
    seedTray: ['门', '口'],
    splits: [{ char: '闩', parts: ['门', '一'], step: 'split_shuan' }, { char: '囚', parts: ['囗', '人'], step: 'split_qiu' }],
    merges: [{ a: '门', b: '口', result: '问' }, { a: '门', b: '人', result: '闪' }],
    hotspots: [
      { id: 'claim', label: '驿丞供状', hint: '以问叩门', accepts: ['问'], step: 'inquiry', world: 'zhu', x: 26, y: 43, w: 25, h: 28 },
      { id: 'doorgap', label: '门缝掠影', hint: '以闪出门', accepts: ['闪'], step: 'flashEscape', world: 'both', x: 50, y: 46, w: 12, h: 44, round: true },
    ],
    required: ['inquiry', 'flashEscape'],
    evolutions: [{ step: 'inquiry', effect: 'inquiry' }, { step: 'flashEscape', video: 'act2_unbolt', effect: 'unbolt' }],
    hints: [
      '闩里藏门，囚里藏人。墨界只可拆，朱界才可铸。',
      '轻点「闩」「囚」；门、口、人便会落入案上字阵。',
      '朱界合「门+口」为问，叩向供状；再合「门+人」为闪，从门缝脱身。',
    ],
    evidence: { id: 'reed', name: '半寸江芦', glyph: '芦', deduction: '门自内闩，人从隙出，芦自江来。' },
    coda: '门未开，口供先破；一道门缝掠影，囚笼已空。',
    handover: '人既出驿，必向江渡。大雾吞舟之夜，谁在岸上举烟？',
  },
  {
    id: 3, key: 'ferry', title: '第三幕 · 歧路', short: '歧路', verse: '大雾吞江尽，孤烟引棹来', motto: '大雾寒渡',
    inkText: '江雾合暝，【日】匿【月】沉；岸存枯【木】二株，怀余残【火】。',
    zhuText: '荒渡断碑，阴刻八字：「【人】息【木】下，见烟乃济。」',
    sources: [],
    seedTray: ['日', '月', '木', '木', '木', '火', '人'],
    splits: [],
    merges: [
      { a: '日', b: '月', result: '明' }, { a: '木', b: '木', result: '林' },
      { a: '林', b: '火', result: '焚' }, { a: '人', b: '木', result: '休' },
    ],
    hotspots: [
      { id: 'fog', label: '吞江大雾', hint: '以明破雾', accepts: ['明'], step: 'fogClear', world: 'both', x: 50, y: 26, w: 60, h: 27 },
      { id: 'signal', label: '岸上枯木', hint: '举烟唤舟', accepts: ['焚'], step: 'shoreFire', world: 'both', x: 63, y: 60, w: 23, h: 24, round: true },
      { id: 'boat', label: '乌篷靠岸', hint: '人息木下', accepts: ['休'], step: 'boatApproach', world: 'zhu', x: 36, y: 44, w: 18, h: 24, round: true },
    ],
    required: ['fogClear', 'shoreFire', 'boatApproach'],
    evolutions: [
      { step: 'fogClear', effect: 'fog' }, { step: 'shoreFire', video: 'act3_beacon', effect: 'beacon' },
      { step: 'boatApproach', effect: 'boat' },
    ],
    hints: [
      '天不肯亮，岸不肯渡；把两样东西合在一起，雾便知道该退。',
      '朱界可合：日+月=明，木+木=林，林+火=焚，人+木=休。',
      '明入雾、焚落枯木、休唤乌篷。三件归位，大雾自散。',
    ],
    evidence: { id: 'stele', name: '断碑拓痕', glyph: '碑', deduction: '见烟乃济；渡口并非绝路，而是约路。' },
    coda: '明破雾，焚举烟；老松下有人卸甲一歇，乌篷自烟里来。',
    handover: '舟来无声。笠下那双眼睛，看得见江，也看得见人。',
  },
  {
    id: 4, key: 'mystery', title: '第四幕 · 迷局', short: '迷局', verse: '暗笠眸如电，深波简未沉', motto: '暗笠深波',
    inkText: '寒波微动，梢公目炯，客怀素简，相对无【言】，波溅微【氵】。',
    zhuText: '官录供辞：舟人双目久【盲】，渡客失魂【忘】姓，【人】皆缄口。',
    sources: [{ id: 'src-mang', char: '盲', splittable: true }, { id: 'src-wang', char: '忘', splittable: true }],
    seedTray: ['人', '言', '氵'],
    splits: [{ char: '盲', parts: ['亡', '目'], step: 'eyesOpen' }, { char: '忘', parts: ['亡', '心'], step: 'mindBlank' }],
    merges: [{ a: '人', b: '言', result: '信' }, { a: '氵', b: '目', result: '泪' }],
    hotspots: [
      { id: 'letter', label: '火漆密简', hint: '人言相合为信', accepts: ['信'], step: 'letterFound', world: 'zhu', x: 45, y: 22, w: 25, h: 22, round: true },
      { id: 'river', label: '寒江深波', hint: '以泪入江', accepts: ['泪'], step: 'tear', world: 'both', x: 82, y: 67, w: 19, h: 22, round: true, optional: true, secret: true },
    ],
    required: ['eyesOpen', 'mindBlank', 'letterFound'],
    optional: ['tear'],
    evolutions: [
      { step: 'eyesOpen', effect: 'fog' }, { step: 'mindBlank', effect: 'fog' },
      { step: 'letterFound', video: 'act4_reveal', effect: 'reveal' }, { step: 'tear', effect: 'tear' },
    ],
    inscription: { lines: ['盲者不盲', '忘者未忘'], x: 11, y: 27, vertical: true, appearAfter: ['eyesOpen', 'mindBlank'], world: 'zhu' },
    secretNote: { lines: ['寒波未冰，冰者人心', '一滴入澜，各赴死生'], x: 52, y: 76, appearAfter: ['tear'], world: 'both' },
    hints: [
      '看不见的人把眼睛藏进了字；记不住的人，把心也藏了进去。',
      '拆「盲」得目，拆「忘」得心；人言相合为信。',
      '把「信」投入火漆密简。若还有一滴泪，寒江会另给你十六个字。',
    ],
    evidence: { id: 'letter', name: '火漆密简', glyph: '简', deduction: '舟人装盲，渡客装忘；此简不能见官。' },
    coda: '盲者不盲，忘者未忘。人言相合为信，火漆密简自水底起出。',
    handover: '简上无名，只有被墨涂去的旧姓。若要看清，须借最后一笔。',
  },
  {
    id: 5, key: 'dawn', title: '第五幕 · 破晓', short: '破晓', verse: '赤墨分寒夜，孤舟越远山', motto: '赤墨分夜',
    inkText: '朱批定谳，谓天意非【人】【为】；长夜无【日】，独以【一】纸缄口，唯余案头残【火】。',
    zhuText: '朱批定谳，谓天意非【人】【为】；长夜无【日】，独以【一】纸缄口，唯余案头残【火】。',
    sources: [],
    seedTray: ['人', '为', '日', '一', '火'],
    splits: [],
    merges: [{ a: '人', b: '为', result: '伪' }, { a: '日', b: '一', result: '旦' }, { a: '一', b: '火', result: '灭' }],
    hotspots: [
      { id: 'seal', label: '四证合流', hint: '人为为伪', accepts: ['伪'], step: 'sealBroken', world: 'both', x: 50, y: 46, w: 32, h: 32, round: true },
      { id: 'dawn', label: '寒江破晓', hint: '日出于一', accepts: ['旦'], step: 'endingDawn', world: 'both', x: 50, y: 37, w: 20, h: 26, round: true, requiresStep: 'sealBroken' },
      { id: 'abyss', label: '残烛沉渊', hint: '一覆其火', accepts: ['灭'], step: 'endingAbyss', world: 'ink', x: 50, y: 58, w: 19, h: 24, round: true, requiresStep: 'sealBroken' },
    ],
    required: ['sealBroken'],
    requiredAny: ['endingDawn', 'endingAbyss'],
    evolutions: [
      { step: 'sealBroken', effect: 'seal' }, { step: 'endingDawn', video: 'act5_dawn', effect: 'dawn' },
      { step: 'endingAbyss', effect: 'abyss' },
    ],
    inscription: { lines: ['偽卷'], x: 50, y: 46, appearAfter: ['sealBroken'], world: 'both' },
    hints: [
      '循环不是天意。先把「人」与「为」合在一起。',
      '合「伪」投入案心巨印。四证合流，朱印会碎。',
      '印裂之后：日+一为旦，一+火为灭。最后一念，由你落笔。',
    ],
    evidence: { id: 'false-seal', name: '伪卷残印', glyph: '偽', deduction: '印时早于渡江，非天意，乃人为。' },
    coda: '赤墨分寒夜，孤舟越远山。',
    handover: '',
    twoStage: true,
    endingText: {
      dawn: '越三日，御史台得无名素简。寒江冰泮，孤舟不知所终。',
      abyss: '烛灭卷缄，朱墨复沉。旧档万千，多此一纸无声。',
    },
  },
]

export const ACT_COUNT = ACTS.length
export const getAct = (index: number): ActDef => ACTS[Math.max(0, Math.min(ACTS.length - 1, index))]

export const PROLOGUE = {
  kicker: '启卷 · 子夜寒江',
  title: '墨隙',
  lines: ['史以朱饰，事以墨沉。', '一字既易，两界斯反。'],
  seal: '啟',
  action: '划破火漆 · 启卷',
}

export const FINALE_COPY = {
  kicker: '终幕 · 无界',
  title: '墨隙之外',
  lines: ['朱非全妄语，墨岂尽真言。', '显者未必实，晦者未必虚。'],
  action: '落款 · 生成结案印谱',
  epilogue: '朱墨相覆之处，改命者与执笔者，往往只隔一纸。',
}

export const ENDING_COPY = {
  dawn: { title: '破晓 · 旦', subtitle: '真结局', text: '越三日，御史台得无名素简。寒江冰泮，孤舟不知所终。', seal: '旦' },
  abyss: { title: '封卷 · 灭', subtitle: '暗结局', text: '烛灭卷缄，朱墨复沉。旧档万千，多此一纸无声。', seal: '灭' },
}
