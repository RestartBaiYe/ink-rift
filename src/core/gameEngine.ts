import { getAct } from '../data/acts'
import type {
  ActionResult, ActDef, Ending, EngineEvent, GameState, HotspotDef, Snapshot, StepId, Tile,
} from './types'

const MAX_HISTORY = 80

export function createInitialState(now = 0): GameState {
  return {
    mode: 'cover', actIndex: 0, polarity: 'ink', tiles: [], sources: [], done: {},
    evidence: [], ending: null, selected: null, seq: 0, hintLevel: 0,
    history: [], lastEvent: null, actEnteredAt: now,
  }
}

const doneOf = (s: GameState, act: ActDef) => s.done[act.id] ?? []

export const isStepDone = (s: GameState, act: ActDef, step: StepId) => doneOf(s, act).includes(step)
export const getDone = (s: GameState, act: ActDef) => doneOf(s, act)

export function isComplete(s: GameState, act: ActDef): boolean {
  const steps = doneOf(s, act)
  if (!act.required.every((x) => steps.includes(x))) return false
  if (act.requiredAny?.length) return act.requiredAny.some((x) => steps.includes(x))
  return true
}

export function missingSteps(s: GameState, act: ActDef): StepId[] {
  const steps = doneOf(s, act)
  const missing = act.required.filter((x) => !steps.includes(x))
  if (act.requiredAny?.length && !act.requiredAny.some((x) => steps.includes(x))) missing.push(...act.requiredAny)
  return missing
}

function snapshotOf(s: GameState): Snapshot {
  return {
    tiles: s.tiles.map((t) => ({ ...t })),
    sources: s.sources.map((x) => ({ ...x })),
    polarity: s.polarity,
    done: Object.fromEntries(Object.entries(s.done).map(([k, v]) => [k, [...v]])),
    evidence: [...s.evidence],
    ending: s.ending,
    selected: s.selected,
    seq: s.seq,
    hintLevel: s.hintLevel,
  }
}

function pushHistory(s: GameState): GameState {
  const history = [...s.history, snapshotOf(s)]
  if (history.length > MAX_HISTORY) history.shift()
  return { ...s, history }
}

function award(s: GameState, act: ActDef): GameState {
  if (!isComplete(s, act) || s.evidence.includes(act.evidence.id)) return s
  return { ...s, evidence: [...s.evidence, act.evidence.id] }
}

function blocked(s: GameState, reason: string): ActionResult {
  return { state: { ...s, lastEvent: { kind: 'blocked', reason } }, event: { kind: 'blocked', reason }, ok: false }
}

function done(s: GameState, event: EngineEvent): ActionResult {
  return { state: { ...s, lastEvent: event }, event, ok: true }
}

function nextTile(s: GameState, char: string, origin: Tile['origin'], actId: number) {
  const seq = s.seq + 1
  return { tile: { id: `t${actId}-${seq}-${char}`, char, born: true, anchor: true, origin } as Tile, seq }
}

export function enterAct(s: GameState, index: number, now = Date.now()): GameState {
  const act = getAct(index)
  const tiles: Tile[] = act.seedTray.map((char, i) => ({
    id: `t${act.id}-seed${i}-${char}`, char, born: false, anchor: true, origin: 'seed',
  }))
  const sources = act.sources.map((x) => ({ ...x }))
  const d = { ...s.done }
  delete d[act.id]
  const evidence = s.evidence.filter((id) => id !== act.evidence.id)
  return {
    ...s, mode: 'case', actIndex: index, polarity: 'ink', tiles, sources, done: d, evidence,
    ending: act.id === 5 ? null : s.ending, selected: null, seq: tiles.length + sources.length,
    hintLevel: 0, history: [], lastEvent: { kind: 'advance', actIndex: index }, actEnteredAt: now,
  }
}

export const beginCase = (s: GameState, now = Date.now()) => enterAct(s, 0, now)
export const openCase = (s: GameState, now = Date.now()) =>
  s.actEnteredAt > 0 && s.mode === 'cover' ? { ...s, mode: 'case' as const } : beginCase(s, now)
export const toCover = (s: GameState): GameState => ({ ...s, mode: 'cover', selected: null, history: [] })
export const openDaily = (s: GameState): GameState => ({ ...s, mode: 'daily', selected: null })
export const openWorkshop = (s: GameState): GameState => ({ ...s, mode: 'workshop', selected: null })
export const openFinale = (s: GameState): GameState => ({ ...s, mode: 'finale', selected: null })
export const selectTile = (s: GameState, id: string | null): GameState => ({ ...s, selected: id })

export function toggleWorld(s: GameState): GameState {
  const polarity = s.polarity === 'ink' ? 'zhu' : 'ink'
  return { ...s, polarity, lastEvent: { kind: 'flip', polarity } }
}

export function setWorld(s: GameState, polarity: 'ink' | 'zhu'): GameState {
  if (s.polarity === polarity) return s
  return { ...s, polarity, lastEvent: { kind: 'flip', polarity } }
}

export function splitChar(s: GameState, act: ActDef, id: string): ActionResult {
  const source = s.sources.find((x) => x.id === id)
  const tile = s.tiles.find((t) => t.id === id)
  const entity = source ?? tile
  if (!entity) return blocked(s, '此字不在案上')
  const rule = act.splits.find((r) => r.char === entity.char)
  if (!rule) return blocked(s, `「${entity.char}」已成，无须再析`)

  const base = pushHistory(s)
  const a = nextTile(base, rule.parts[0], 'split', act.id)
  const b = nextTile({ ...base, seq: a.seq }, rule.parts[1], 'split', act.id)
  const d = { ...base.done }
  const steps = new Set(d[act.id] ?? [])
  if (rule.step) steps.add(rule.step)
  d[act.id] = [...steps]
  let next: GameState = {
    ...base,
    tiles: [...base.tiles, a.tile, b.tile],
    sources: source ? base.sources.filter((x) => x.id !== id) : base.sources,
    done: d, seq: b.seq, selected: null,
  }
  if (tile) next = { ...next, tiles: next.tiles.filter((t) => t.id !== id) }
  return done(award(next, act), { kind: 'split', char: entity.char, parts: rule.parts, step: rule.step })
}

export function mergeTiles(s: GameState, act: ActDef, aId: string, bId: string): ActionResult {
  if (aId === bId) return blocked(s, '同一枚活字不能自合')
  const a = s.tiles.find((t) => t.id === aId)
  const b = s.tiles.find((t) => t.id === bId)
  if (!a || !b) return blocked(s, '需两枚案上活字')
  const rule = act.merges.find((r) => (r.a === a.char && r.b === b.char) || (r.a === b.char && r.b === a.char))
  if (!rule) return blocked(s, `「${a.char}」与「${b.char}」于此案不成文`)

  const base = pushHistory(s)
  const nt = nextTile(base, rule.result, 'merge', act.id)
  const d = { ...base.done }
  const steps = new Set(d[act.id] ?? [])
  if (rule.step) steps.add(rule.step)
  d[act.id] = [...steps]
  const next = award({
    ...base, tiles: [...base.tiles.filter((t) => t.id !== aId && t.id !== bId), nt.tile],
    done: d, seq: nt.seq, selected: null,
  }, act)
  return done(next, { kind: 'merge', a: a.char, b: b.char, result: rule.result, step: rule.step })
}

export function placeChar(s: GameState, act: ActDef, tileId: string, hotspotId: string): ActionResult {
  const tile = s.tiles.find((t) => t.id === tileId)
  if (!tile) return blocked(s, '先选一枚已成之字')
  const hotspot = act.hotspots.find((h) => h.id === hotspotId)
  if (!hotspot) return blocked(s, '此处不纳字')
  if (isStepDone(s, act, hotspot.step)) return blocked(s, '此物已应，不必再投')
  if (hotspot.requiresStep && !isStepDone(s, act, hotspot.requiresStep)) return blocked(s, '前序未成，此门尚未开')
  if (!hotspot.accepts.includes(tile.char)) return blocked(s, `「${tile.char}」与此物不应`)

  const base = pushHistory(s)
  const d = { ...base.done }
  d[act.id] = [...new Set([...(d[act.id] ?? []), hotspot.step])]
  let ending: Ending | null = base.ending
  if (hotspot.step === 'endingDawn') ending = 'dawn'
  if (hotspot.step === 'endingAbyss') ending = 'abyss'
  const polarity = hotspot.world === 'both' ? base.polarity : hotspot.world
  const evo = act.evolutions.find((e) => e.step === hotspot.step)
  const next = award({
    ...base, tiles: base.tiles.filter((t) => t.id !== tileId), done: d, ending, polarity, selected: null,
  }, act)
  return done(next, {
    kind: 'place', char: tile.char, hotspotId: hotspot.id, step: hotspot.step,
    effect: evo?.effect ?? 'inquiry', video: evo?.video, ending: ending ?? undefined,
  })
}

export function undo(s: GameState): ActionResult {
  if (s.history.length === 0) return blocked(s, '已是本幕最初一笔')
  const history = [...s.history]
  const prev = history.pop() as Snapshot
  const next: GameState = {
    ...s, ...prev, history, lastEvent: { kind: 'undo' }, mode: s.mode, actIndex: s.actIndex,
  }
  return done(next, { kind: 'undo' })
}

export function resetAct(s: GameState, now = Date.now()): GameState {
  const next = enterAct(s, s.actIndex, now)
  return { ...next, lastEvent: { kind: 'reset' } }
}

export const restartAll = (now = Date.now()) => beginCase(createInitialState(now), now)
export const advanceAct = (s: GameState, now = Date.now()) =>
  s.actIndex >= 4 ? openFinale(s) : enterAct(s, s.actIndex + 1, now)
export const jumpToAct = (s: GameState, index: number, now = Date.now()) => enterAct(s, index, now)
export const stepHints = (s: GameState, delta = 1): GameState => ({
  ...s, hintLevel: Math.max(0, Math.min(3, s.hintLevel + delta)),
})

export function hotspotFor(s: GameState, act: ActDef): HotspotDef | null {
  if (!s.selected) return null
  const tile = s.tiles.find((t) => t.id === s.selected)
  if (!tile) return null
  return act.hotspots.find((h) =>
    h.accepts.includes(tile.char) && !isStepDone(s, act, h.step) &&
    (!h.requiresStep || isStepDone(s, act, h.requiresStep))) ?? null
}

export const evidenceStreams = (s: GameState): string[] => (s.evidence.length ? s.evidence : ['素'])

export interface PersistedCase {
  actIndex: number
  polarity: 'ink' | 'zhu'
  tiles: Tile[]
  sources: GameState['sources']
  done: Record<number, StepId[]>
  evidence: string[]
  ending: Ending | null
  seq: number
  actEnteredAt: number
}

export function serializeCaseState(s: GameState): PersistedCase | null {
  if (s.actEnteredAt <= 0) return null
  return {
    actIndex: s.actIndex,
    polarity: s.polarity,
    tiles: s.tiles.map((t) => ({ ...t })),
    sources: s.sources.map((x) => ({ ...x })),
    done: Object.fromEntries(Object.entries(s.done).map(([k, v]) => [k, [...v]])),
    evidence: [...s.evidence],
    ending: s.ending,
    seq: s.seq,
    actEnteredAt: s.actEnteredAt,
  }
}

export function restoreCaseState(raw: unknown): GameState {
  const fresh = createInitialState(0)
  if (!raw || typeof raw !== 'object') return fresh
  const data = raw as Partial<PersistedCase>
  if (typeof data.actIndex !== 'number' || data.actIndex < 0 || data.actIndex > 4) return fresh
  if (typeof data.actEnteredAt !== 'number' || data.actEnteredAt <= 0) return fresh
  if (!Array.isArray(data.tiles) || !Array.isArray(data.sources)) return fresh
  const done: Record<number, StepId[]> = {}
  if (data.done && typeof data.done === 'object') {
    for (const [k, v] of Object.entries(data.done)) {
      const id = Number(k)
      if (Number.isInteger(id) && id >= 1 && id <= 5 && Array.isArray(v)) {
        done[id] = v.filter((x): x is string => typeof x === 'string')
      }
    }
  }
  const evidence = Array.isArray(data.evidence)
    ? data.evidence.filter((x): x is string => typeof x === 'string')
    : []
  const ending: Ending | null = data.ending === 'dawn' || data.ending === 'abyss' ? data.ending : null
  const polarity = data.polarity === 'zhu' ? 'zhu' : 'ink'
  return {
    ...fresh,
    mode: 'cover',
    actIndex: data.actIndex,
    polarity,
    tiles: data.tiles,
    sources: data.sources,
    done,
    evidence,
    ending,
    seq: typeof data.seq === 'number' ? data.seq : 0,
    actEnteredAt: data.actEnteredAt,
  }
}
