import type { ActDef, Ending, Locale } from '../core/types'

export interface ActCopy {
  title: string
  short: string
  verse: string
  motto: string
  inkText: string
  zhuText: string
  guideText?: string
  hotspots: Record<string, { label: string; hint: string }>
  inscription?: string[]
  secretNote?: string[]
  hints: [string, string, string]
  evidence: { name: string; deduction: string }
  coda: string
  handover: string
}

export const ACTS_EN: Record<number, ActCopy> = {
  1: {
    title: 'Act I · Dark Chamber',
    short: 'Dark Chamber',
    verse: 'Cold pane mocks the wick, pale wall hides deep red',
    motto: 'Cold Lamp on Plaster',
    inkText: 'Midnight chill. The wick lies 【灭 Quenched】, fine 【尘 Dust】 coats the desk, and faint strokes hide beneath the plaster.',
    zhuText: 'Official Ledger: No fire in winter; the courier room stood bare, bright, and wholly unremarkable.',
    guideText: 'Tap to split',
    hotspots: {
      lamp: { label: 'Cold Desk Lamp', hint: 'Place 火 (Fire) on wick' },
    },
    inscription: ['Third Watch', 'No Ferry at Frost River'],
    hints: [
      'The lamp stays dark because Fire is locked inside a character. Split 「灭 Quench」 into 「一 One」 and 「火 Fire」.',
      'Tap the cracked glyph 「灭」, then select 「火 Fire」 from the tray and place it onto the cold desk lamp.',
      'Also split 「尘 Dust」 to sweep away the soot. Once lit and cleared, the hidden wall message emerges.',
    ],
    evidence: {
      name: 'Vermilion Wall Trace',
      deduction: 'A midnight rendezvous—not an aimless disappearance.',
    },
    coda: 'Flame rises, dust falls. Eight vermilion words bleed through the plaster: Third Watch, No Ferry at Frost River.',
    handover: 'If the vermilion gate was bolted from within, how did the scholar vanish into the rain?',
  },
  2: {
    title: 'Act II · The Cage',
    short: 'The Cage',
    verse: 'Heavy doors drown the rain, a torn sleeve holds river reed',
    motto: 'Bolted Gate in Rain',
    inkText: 'The 【闩 Bolt】 locks from within; a shadow lies 【囚 Captive】 in the dark, a half-inch of river reed snagged on the brass ring.',
    zhuText: 'Warden’s Testimony: The guest shut the 【门 Gate】 alone, not a 【口 Word】 was heard all night, yet by dawn he was gone.',
    hotspots: {
      claim: { label: 'Warden’s Testimony', hint: 'Challenge with 问 (Ask)' },
      doorgap: { label: 'Narrow Door Slit', hint: 'Slip out with 闪 (Flash)' },
    },
    hints: [
      'A Gate hides inside 「闩 Bolt」; a Person hides inside 「囚 Captive」. Split both cracked glyphs first.',
      'Tap 「闩」 and 「囚」 to release 「门 Gate」 and 「人 Person」 into your tray alongside 「口 Mouth」.',
      'Combine 门+口 → 「问 Ask」 to strike the testimony in Zhu world; combine 门+人 → 「闪 Flash」 to slip through the door gap.',
    ],
    evidence: {
      name: 'River Reed Thread',
      deduction: 'Bolted inside, slipped through the gap—the reed came from the river.',
    },
    coda: 'Before the bolt ever lifts, the false testimony breaks; a flash slips the seam, leaving an empty cage.',
    handover: 'Out of the station, every footprint leads to the ferry. In blinding fog, who lights the shore?',
  },
  3: {
    title: 'Act III · Crossroad',
    short: 'Crossroad',
    verse: 'Thick fog swallows the river, lone smoke summons the oar',
    motto: 'Misty Frost Ferry',
    inkText: 'Fog blinds the water; 【日 Sun】 and 【月 Moon】 vanish. Two withered 【木 Trees】 stand on the bank beside fading 【火 Fire】.',
    zhuText: 'Broken Stele: Eight carved words—"A 【人 Person】 rests by a 【木 Tree】; where smoke rises, the boat crosses."',
    hotspots: {
      fog: { label: 'River Fog', hint: 'Part mist with 明 (Bright)' },
      signal: { label: 'Shore Driftwood', hint: 'Light beacon with 焚 (Burn)' },
      boat: { label: 'Black-Awning Boat', hint: 'Summon with 休 (Rest)' },
    },
    hints: [
      'The sky refuses to clear and the shore stays silent—fuse elements in your tray to make nature answer.',
      'Forge four words: 日+月=明 (Bright), 木+木=林 (Woods), 林+火=焚 (Burn), and 人+木=休 (Rest).',
      'Place 明 into the fog, 焚 onto the driftwood, and 休 onto the shadowed boat in Zhu world.',
    ],
    evidence: {
      name: 'Broken Stele Rubbing',
      deduction: 'Where smoke rises, the ferry answers—a secret signal, not a dead end.',
    },
    coda: 'Bright parts the mist, fire lifts the beacon; beneath an old pine, a traveler rests as the dark boat glides near.',
    handover: 'The oar makes no sound. Beneath the bamboo hat, those eyes see both river and truth.',
  },
  4: {
    title: 'Act IV · The Labyrinth',
    short: 'The Labyrinth',
    verse: 'Eyes gleam under bamboo brim, sealed slip floats in deep water',
    motto: 'Bamboo Hat on Dark Wave',
    inkText: 'Cold ripples stir. The boatman’s eyes gleam sharp; the guest clutches a blank slip in silence without 【言 Words】, sprayed by 【氵 Water】.',
    zhuText: 'Official Record: Boatman long 【盲 Blind】, passenger 【忘 Forgot】 his name; every 【人 Person】 kept silent.',
    hotspots: {
      letter: { label: 'Wax-Sealed Letter', hint: 'Forge 信 (Person + Words)' },
      river: { label: 'Cold River Deep', hint: 'Optional: drop 泪 (Tear)' },
    },
    inscription: ['The Blind Sees', 'The Forgetful Remembers'],
    secretNote: ['Cold waves never froze—only human hearts did', 'One drop into the current, each bound to fate'],
    hints: [
      'He who claims blindness hid his Eye inside a word; he who claims amnesia hid his Heart inside another.',
      'Split 「盲 Blind」 for 目 (Eye) and 「忘 Forget」 for 心 (Heart). Merge 人+言 → 「信 Letter/Trust」.',
      'Place 「信」 on the sealed letter. Optional secret: merge 氵+目 → 「泪 Tear」 and drop it into the river.',
    ],
    evidence: {
      name: 'Wax-Sealed Letter',
      deduction: 'Feigned blindness, feigned amnesia—this letter could never face the court.',
    },
    coda: 'Neither blind nor forgetful. Person and Words unite as Trust, raising the wax-sealed letter from the depths.',
    handover: 'No signature remains—only an erased surname under ink. One final stroke decides everything.',
  },
  5: {
    title: 'Act V · Daybreak',
    short: 'Daybreak',
    verse: 'Crimson ink divides the night, lone skiff crosses far peaks',
    motto: 'Crimson Splits the Night',
    inkText: 'The red decree declares it Heaven’s will, not 【人 Person】’s 【为 Deed】. Night holds no 【日 Sun】—only 【一 One】 sheet of silence and dying 【火 Fire】.',
    zhuText: 'The red decree declares it Heaven’s will, not 【人 Person】’s 【为 Deed】. Night holds no 【日 Sun】—only 【一 One】 sheet of silence and dying 【火 Fire】.',
    hotspots: {
      seal: { label: 'Convergence of Four Clues', hint: 'Shatter with 伪 (False)' },
      dawn: { label: 'Frost River Dawn', hint: 'True Ending: 旦 (Dawn)' },
      abyss: { label: 'Snuffed Candle Abyss', hint: 'Dark Ending: 灭 (Quench)' },
    },
    inscription: ['FORGED'],
    hints: [
      'This tragedy was never Heaven’s fate. Combine 「人 Person」 and 「为 Deed」 first.',
      'Place 「伪 False」 onto the central vermilion seal. All four clues converge and shatter the decree.',
      'After the seal shatters: 日+一 = 「旦 Dawn」 (True Ending), or 一+火 = 「灭 Quench」 (Dark Ending). Choose your final stroke.',
    ],
    evidence: {
      name: 'Shattered False Seal',
      deduction: 'Stamped before the crossing—never Heaven’s will, purely human forgery.',
    },
    coda: 'Crimson ink divides the night; a lone skiff slips beyond distant peaks.',
    handover: '',
  },
}

export const ENDING_COPY_EN: Record<Ending, { title: string; subtitle: string; text: string; seal: string }> = {
  dawn: {
    title: 'Daybreak · 旦',
    subtitle: 'True Ending',
    text: 'Three days later, an unsigned letter reached the Censorate. The frost river thawed; the lone boat vanished beyond the mist.',
    seal: '旦',
  },
  abyss: {
    title: 'Sealed Scroll · 灭',
    subtitle: 'Dark Ending',
    text: 'The wick died, the dossier closed, and ink swallowed crimson once more. Among ten thousand old files, one more sheet fell silent.',
    seal: '灭',
  },
}

export const UNFINISHED_ENDING_COPY = {
  zh: {
    title: '卷未终 · 悬案',
    subtitle: '尚未定局',
    text: '第五幕伪印尚未落笔定谳。回到案卷，以「旦」破晓或以「灭」封卷，方得最终落款。',
    seal: '悬',
  },
  en: {
    title: 'Open Dossier · 悬',
    subtitle: 'Unresolved',
    text: 'Act V has not yet received your final stroke. Return to the Case and choose Dawn (旦) or Quench (灭) to seal the ending.',
    seal: '悬',
  },
}

export function getActText(act: ActDef, locale: Locale): ActCopy {
  if (locale === 'en') return ACTS_EN[act.id]
  const hotspots: Record<string, { label: string; hint: string }> = {}
  for (const h of act.hotspots) hotspots[h.id] = { label: h.label, hint: h.hint }
  return {
    title: act.title,
    short: act.short,
    verse: act.verse,
    motto: act.motto,
    inkText: act.inkText,
    zhuText: act.zhuText,
    guideText: act.guide?.text,
    hotspots,
    inscription: act.inscription?.lines,
    secretNote: act.secretNote?.lines,
    hints: act.hints,
    evidence: { name: act.evidence.name, deduction: act.evidence.deduction },
    coda: act.coda,
    handover: act.handover,
  }
}
