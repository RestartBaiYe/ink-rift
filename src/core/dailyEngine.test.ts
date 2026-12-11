import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ALL_DAILY_BLUEPRINTS,
  addDays,
  buildTrialRecord,
  computeCurrentStreak,
  createTrialState,
  dailyNumberForDate,
  dateKeyForDailyNumber,
  formatShareText,
  generateDailyPuzzle,
  generatePracticePuzzle,
  mergeDailyTiles,
  nextHintForTrial,
  recordDailyCompletion,
  resetDailyTrial,
  splitDailySource,
  undoDailyTrial,
  type DailyStore,
} from './dailyEngine'
import { ACTS } from '../data/acts'
import { RECIPES, ROOTS, SPLITS, findRecipe } from '../data/words'
import { GLYPH_GLOSS } from '../i18n/glyphs'
import { createInitialState, beginCase, restoreCaseState, serializeCaseState, splitChar } from './gameEngine'

function solveBlueprint(bp: (typeof ALL_DAILY_BLUEPRINTS)[number]) {
  let st = createTrialState(bp, 0)
  for (const step of bp.solution) {
    if (step.kind === 'split') {
      const src = st.sources.find((s) => s.char === step.char)
      assert.ok(src, `Blueprint ${bp.id}: missing source ${step.char}`)
      const res = splitDailySource(st, bp, src.id)
      assert.equal(res.ok, true, `Blueprint ${bp.id}: split ${step.char} failed`)
      st = res.state
    } else {
      const a = st.tiles.find((t) => t.char === step.a)
      assert.ok(a, `Blueprint ${bp.id}: missing tile ${step.a}`)
      const b = st.tiles.find((t) => t.char === step.b && t.id !== a.id)
      assert.ok(b, `Blueprint ${bp.id}: missing second tile ${step.b}`)
      const res = mergeDailyTiles(st, bp, a.id, b.id)
      assert.equal(res.ok, true, `Blueprint ${bp.id}: merge ${step.a}+${step.b} failed`)
      assert.equal(res.result, step.result, `Blueprint ${bp.id}: expected ${step.result}, got ${res.result}`)
      st = res.state
    }
  }
  assert.equal(st.solved, true, `Blueprint ${bp.id}: not solved after solution`)
  assert.equal(st.moves, bp.par, `Blueprint ${bp.id}: moves ${st.moves} !== par ${bp.par}`)
  return st
}

test('All 38 curated Daily Rift blueprints are 100% solvable in exact Par moves', () => {
  assert.ok(ALL_DAILY_BLUEPRINTS.length >= 36)
  for (const bp of ALL_DAILY_BLUEPRINTS) {
    const finalState = solveBlueprint(bp)
    const rec = buildTrialRecord(finalState, bp)
    assert.equal(rec.medal, 'gold')
  }
})

test('Daily Rift generator is deterministic and produces 365 unique valid days', () => {
  const first = generateDailyPuzzle('2026-12-11')
  const second = generateDailyPuzzle('2026-12-11')
  assert.deepEqual(first, second)
  assert.equal(dailyNumberForDate('2026-12-01'), 1)
  assert.equal(dailyNumberForDate('2026-12-11'), 11)
  assert.equal(dateKeyForDailyNumber(11), '2026-12-11')

  for (let i = 0; i < 365; i++) {
    const key = addDays('2026-12-01', i)
    const p = generateDailyPuzzle(key)
    const targets = new Set(p.trials.map((t) => t.target))
    assert.equal(targets.size, 3, `Duplicate targets on ${key}: ${[...targets].join(',')}`)
    assert.equal(p.trials[0].tier, 1)
    assert.equal(p.trials[1].tier, 2)
    assert.equal(p.trials[2].tier, 3)
  }
})

test('Daily Rift undo, reset, hint, and practice generation work cleanly', () => {
  const p = generatePracticePuzzle(7)
  assert.equal(p.isPractice, true)
  const bp = p.trials[2]
  let st = createTrialState(bp, 2)
  const hint1 = nextHintForTrial(st, bp)
  assert.ok(hint1, 'Should produce a valid context hint')

  // Execute first step then undo
  const firstStep = bp.solution[0]
  if (firstStep.kind === 'split') {
    const src = st.sources.find((s) => s.char === firstStep.char)!
    st = splitDailySource(st, bp, src.id).state
  } else {
    const a = st.tiles.find((t) => t.char === firstStep.a)!
    const b = st.tiles.find((t) => t.char === firstStep.b && t.id !== a.id)!
    st = mergeDailyTiles(st, bp, a.id, b.id).state
  }
  assert.equal(st.moves, 1)
  const undone = undoDailyTrial(st)
  assert.equal(undone.ok, true)
  assert.equal(undone.state.moves, 0)

  // Reset restores initial tray
  const reset = resetDailyTrial(bp, st)
  assert.equal(reset.moves, 0)
  assert.equal(reset.sources.length, bp.sources.length)
})

test('Daily streak calculation and spoiler-free share text contain zero target spoilers', () => {
  let store: DailyStore = { records: {}, currentStreak: 0, bestStreak: 0, lastSolvedDate: null }
  const p1 = generateDailyPuzzle('2026-12-10')
  const r1 = p1.trials.map((bp) => buildTrialRecord(solveBlueprint(bp), bp))
  store = recordDailyCompletion(store, { dateKey: '2026-12-10', number: 10, completedAt: 1, trials: r1 }, '2026-12-11')
  assert.equal(computeCurrentStreak(store.records, '2026-12-11'), 1)

  const p2 = generateDailyPuzzle('2026-12-11')
  const r2 = p2.trials.map((bp) => buildTrialRecord(solveBlueprint(bp), bp))
  store = recordDailyCompletion(store, { dateKey: '2026-12-11', number: 11, completedAt: 2, trials: r2 }, '2026-12-11')
  assert.equal(store.currentStreak, 2)
  assert.equal(store.bestStreak, 2)

  // Missing 2 days drops active currentStreak to 0 while keeping bestStreak = 2
  assert.equal(computeCurrentStreak(store.records, '2026-12-14'), 0)

  const shareEn = formatShareText(p2, r2, store.currentStreak, 'en')
  assert.ok(shareEn.includes('Daily #11'))
  assert.ok(shareEn.includes('Streak: 2'))
  for (const bp of p2.trials) {
    assert.equal(shareEn.includes(bp.target), false, `Share text leaked target glyph ${bp.target}`)
  }
})

test('Workshop 51 recipes are all reachable from the 16 roots', () => {
  const known = new Set(ROOTS.map((r) => r.char))
  let progress = true
  while (progress) {
    progress = false
    for (const r of RECIPES) {
      if (known.has(r.a) && known.has(r.b) && !known.has(r.result)) {
        known.add(r.result)
        progress = true
      }
    }
  }
  for (const r of RECIPES) {
    assert.ok(known.has(r.result), `Recipe result ${r.result} is unreachable from ROOTS`)
    assert.equal(findRecipe(r.b, r.a)?.result, r.result, `Recipe ${r.a}+${r.b} should be commutative`)
  }
})

test('English glossary covers 100% of characters across Roots, Recipes, Splits, Acts, and Daily', () => {
  const chars = new Set<string>()
  for (const r of ROOTS) chars.add(r.char)
  for (const r of RECIPES) { chars.add(r.a); chars.add(r.b); chars.add(r.result) }
  for (const [k, v] of Object.entries(SPLITS)) { chars.add(k); chars.add(v[0]); chars.add(v[1]) }
  for (const a of ACTS) {
    for (const s of a.sources) chars.add(s.char)
    for (const t of a.seedTray) chars.add(t)
    for (const sp of a.splits) { chars.add(sp.char); chars.add(sp.parts[0]); chars.add(sp.parts[1]) }
    for (const mg of a.merges) { chars.add(mg.a); chars.add(mg.b); chars.add(mg.result) }
  }
  for (const bp of ALL_DAILY_BLUEPRINTS) {
    chars.add(bp.target)
    for (const s of bp.sources) chars.add(s)
    for (const t of bp.seedTiles) chars.add(t)
  }
  for (const ch of chars) {
    assert.ok(GLYPH_GLOSS[ch], `Missing English glossary entry for glyph 「${ch}」`)
    assert.ok(GLYPH_GLOSS[ch].en.length > 0, `Empty English label for glyph 「${ch}」`)
  }
})

test('Story campaign state serialization and safe restoration', () => {
  let s = beginCase(createInitialState(0), 100)
  s = splitChar(s, ACTS[0], 'src-mie').state
  const payload = serializeCaseState(s)
  assert.ok(payload)
  const restored = restoreCaseState(JSON.parse(JSON.stringify(payload)))
  assert.equal(restored.mode, 'cover')
  assert.equal(restored.actIndex, 0)
  assert.equal(restored.actEnteredAt, 100)
  assert.deepEqual(restored.done, s.done)
  assert.deepEqual(restored.tiles.map((t) => t.char), s.tiles.map((t) => t.char))
  // Corrupted input falls back gracefully
  const bad = restoreCaseState({ actIndex: 999 })
  assert.equal(bad.actEnteredAt, 0)
})
