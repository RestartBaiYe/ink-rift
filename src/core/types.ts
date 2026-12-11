export type Polarity = 'ink' | 'zhu'
export type Ending = 'dawn' | 'abyss'
export type Mode = 'cover' | 'daily' | 'case' | 'workshop' | 'finale'
export type Locale = 'en' | 'zh'
export type StepId = string

export interface SourceChar {
  id: string
  char: string
  splittable: boolean
  guide?: string
}

export interface Tile {
  id: string
  char: string
  born: boolean
  anchor: boolean
  origin: 'seed' | 'split' | 'merge'
}

export interface SplitRule {
  char: string
  parts: [string, string]
  step?: StepId
}

export interface MergeRule {
  a: string
  b: string
  result: string
  step?: StepId
}

export interface HotspotDef {
  id: string
  label: string
  hint: string
  accepts: string[]
  step: StepId
  world: Polarity | 'both'
  x: number
  y: number
  w: number
  h: number
  round?: boolean
  optional?: boolean
  requiresStep?: StepId
  secret?: boolean
}

export interface EvolutionCue {
  step: StepId
  video?: string
  effect:
    | 'ignite' | 'unbolt' | 'fog' | 'beacon' | 'boat' | 'reveal'
    | 'tear' | 'seal' | 'dawn' | 'abyss' | 'dust' | 'inquiry' | 'escape'
}

export interface EvidenceDef {
  id: string
  name: string
  glyph: string
  deduction: string
}

export interface ActDef {
  id: number
  key: 'dark' | 'cage' | 'ferry' | 'mystery' | 'dawn'
  title: string
  short: string
  verse: string
  motto: string
  inkText: string
  zhuText: string
  guide?: { char: string; text: string }
  sources: SourceChar[]
  seedTray: string[]
  splits: SplitRule[]
  merges: MergeRule[]
  hotspots: HotspotDef[]
  required: StepId[]
  requiredAny?: StepId[]
  optional?: StepId[]
  evolutions: EvolutionCue[]
  inscription?: {
    lines: string[]
    x: number
    y: number
    vertical?: boolean
    appearAfter: StepId[]
    world: Polarity | 'both'
  }
  secretNote?: {
    lines: string[]
    x: number
    y: number
    vertical?: boolean
    appearAfter: StepId[]
    world: Polarity | 'both'
  }
  hints: [string, string, string]
  evidence: EvidenceDef
  coda: string
  handover: string
  twoStage?: boolean
  endingText?: Record<Ending, string>
}

export interface Snapshot {
  tiles: Tile[]
  sources: SourceChar[]
  polarity: Polarity
  done: Record<number, StepId[]>
  evidence: string[]
  ending: Ending | null
  selected: string | null
  seq: number
  hintLevel: number
}

export interface GameState extends Snapshot {
  mode: Mode
  actIndex: number
  history: Snapshot[]
  lastEvent: EngineEvent | null
  actEnteredAt: number
}

export type EngineEvent =
  | { kind: 'split'; char: string; parts: [string, string]; step?: StepId }
  | { kind: 'merge'; a: string; b: string; result: string; step?: StepId }
  | {
      kind: 'place'
      char: string
      hotspotId: string
      step: StepId
      effect: EvolutionCue['effect']
      video?: string
      ending?: Ending
    }
  | { kind: 'flip'; polarity: Polarity }
  | { kind: 'undo' }
  | { kind: 'reset' }
  | { kind: 'advance'; actIndex: number }
  | { kind: 'blocked'; reason: string }

export interface ActionResult {
  state: GameState
  event: EngineEvent
  ok: boolean
}

export interface Recipe {
  a: string
  b: string
  result: string
  note: string
  anim: 'light' | 'fire' | 'water' | 'wood' | 'ink' | 'speech' | 'eye' | 'heart' | 'gate' | 'crowd' | 'leaf' | 'earth'
}
