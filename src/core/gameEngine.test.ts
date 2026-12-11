import test from 'node:test'
import assert from 'node:assert/strict'
import {
  advanceAct,
  beginCase,
  createInitialState,
  enterAct,
  isComplete,
  mergeTiles,
  placeChar,
  resetAct,
  splitChar,
  undo,
} from './gameEngine'
import { ACTS } from '../data/acts'
import type { GameState } from './types'

const act = (i: number) => ACTS[i]

function tileId(state: GameState, char: string, nth = 0): string {
  const ids = state.tiles.filter((t) => t.char === char).map((t) => t.id)
  const id = ids[nth]
  assert.ok(id, `tile ${char}#${nth} missing; have ${state.tiles.map((t) => t.char).join('')}`)
  return id
}

function must(res: { ok: boolean; state: GameState; event: unknown }) {
  assert.equal(res.ok, true, JSON.stringify(res.event))
  return res.state
}

test('第一幕：拆灭、拆尘、置火，纯状态直达完成', () => {
  let s = beginCase(createInitialState(0), 10)
  assert.equal(s.mode, 'case')
  s = must(splitChar(s, act(0), 'src-mie'))
  assert.equal(s.sources.some((x) => x.char === '灭'), false)
  assert.deepEqual([...s.tiles.map((t) => t.char)].sort(), ['一', '火'].sort())
  s = must(splitChar(s, act(0), 'src-chen'))
  s = must(placeChar(s, act(0), tileId(s, '火'), 'lamp'))
  assert.equal(isComplete(s, act(0)), true)
  assert.deepEqual(s.evidence, ['wall-mark'])
  assert.equal(s.polarity, 'ink')
})

test('第二幕：拆闩囚，问破供状，闪出门隙（自动切界不吞字）', () => {
  let s = enterAct(beginCase(createInitialState(0), 0), 1, 20)
  s = must(splitChar(s, act(1), 'src-shuan'))
  s = must(splitChar(s, act(1), 'src-qiu'))
  assert.equal(s.tiles.filter((t) => t.char === '门').length, 2)
  assert.ok(s.tiles.some((t) => t.char === '人'))
  const men1 = tileId(s, '门', 0)
  const kou = tileId(s, '口')
  const r1 = mergeTiles(s, act(1), men1, kou)
  s = must(r1)
  assert.equal(tileId(s, '问') !== undefined, true)
  const men2 = tileId(s, '门', 0)
  const ren = tileId(s, '人')
  s = must(mergeTiles(s, act(1), men2, ren))
  s = must(placeChar(s, act(1), tileId(s, '问'), 'claim'))
  assert.equal(s.polarity, 'zhu', '供状只在朱界显形，入画应同步切界')
  s = must(placeChar(s, act(1), tileId(s, '闪'), 'doorgap'))
  assert.equal(isComplete(s, act(1)), true)
  assert.deepEqual(s.evidence, ['reed'])
})

test('第三幕：明、林、焚、休，三物归位', () => {
  let s = enterAct(beginCase(createInitialState(0), 0), 2, 30)
  s = must(mergeTiles(s, act(2), tileId(s, '日'), tileId(s, '月')))
  const woods = s.tiles.filter((t) => t.char === '木').map((t) => t.id)
  assert.ok(woods.length >= 2)
  s = must(mergeTiles(s, act(2), woods[0], woods[1]))
  s = must(mergeTiles(s, act(2), tileId(s, '林'), tileId(s, '火')))
  s = must(mergeTiles(s, act(2), tileId(s, '人'), tileId(s, '木')))
  s = must(placeChar(s, act(2), tileId(s, '明'), 'fog'))
  s = must(placeChar(s, act(2), tileId(s, '焚'), 'signal'))
  s = must(placeChar(s, act(2), tileId(s, '休'), 'boat'))
  assert.equal(isComplete(s, act(2)), true)
  assert.deepEqual(s.evidence, ['stele'])
})

test('第四幕：拆盲忘，铸信起简；泪彩蛋不阻塞', () => {
  let s = enterAct(beginCase(createInitialState(0), 0), 3, 40)
  s = must(splitChar(s, act(3), 'src-mang'))
  s = must(splitChar(s, act(3), 'src-wang'))
  s = must(mergeTiles(s, act(3), tileId(s, '人'), tileId(s, '言')))
  s = must(mergeTiles(s, act(3), tileId(s, '氵'), tileId(s, '目')))
  s = must(placeChar(s, act(3), tileId(s, '信'), 'letter'))
  assert.equal(isComplete(s, act(3)), true)
  s = must(placeChar(s, act(3), tileId(s, '泪'), 'river'))
  assert.ok(s.done[4]?.includes('tear'))
  assert.deepEqual(s.evidence, ['letter'])
})

test('第五幕·旦：破伪印后迎真结局；撤回归零仍可重走', () => {
  let s = enterAct(beginCase(createInitialState(0), 0), 4, 50)
  s = must(mergeTiles(s, act(4), tileId(s, '人'), tileId(s, '为')))
  s = must(placeChar(s, act(4), tileId(s, '伪'), 'seal'))
  assert.equal(isComplete(s, act(4)), false)
  s = must(mergeTiles(s, act(4), tileId(s, '日'), tileId(s, '一')))
  s = must(placeChar(s, act(4), tileId(s, '旦'), 'dawn'))
  assert.equal(isComplete(s, act(4)), true)
  assert.equal(s.ending, 'dawn')
  assert.deepEqual(s.evidence, ['false-seal'])
  const undid = undo(s)
  assert.equal(undid.ok, true)
  assert.equal(undid.state.ending, null)
  assert.equal(isComplete(undid.state, act(4)), false)
  assert.deepEqual(undid.state.evidence, [])
})

test('第五幕·灭：重开之后暗结局仍可完成', () => {
  let s = enterAct(beginCase(createInitialState(0), 0), 4, 60)
  s = must(mergeTiles(s, act(4), tileId(s, '人'), tileId(s, '为')))
  s = must(placeChar(s, act(4), tileId(s, '伪'), 'seal'))
  s = must(mergeTiles(s, act(4), tileId(s, '一'), tileId(s, '火')))
  s = must(placeChar(s, act(4), tileId(s, '灭'), 'abyss'))
  assert.equal(s.ending, 'abyss')
  assert.equal(isComplete(s, act(4)), true)
  s = resetAct(s, 61)
  assert.equal(s.ending, null)
  assert.equal(isComplete(s, act(4)), false)
})

test('非法入画与不成文之合不改变状态', () => {
  let s = enterAct(beginCase(createInitialState(0), 0), 1, 70)
  s = must(splitChar(s, act(1), 'src-shuan'))
  s = must(splitChar(s, act(1), 'src-qiu'))
  const before = JSON.stringify(s.done)
  const bad = placeChar(s, act(1), tileId(s, '门'), 'claim')
  assert.equal(bad.ok, false)
  assert.equal(JSON.stringify(bad.state.done), before)
  const illegal = mergeTiles(s, act(1), tileId(s, '一'), tileId(s, '囗'))
  assert.equal(illegal.ok, false)
  assert.equal(JSON.stringify(illegal.state.done), before)
})

test('跳幕与推进：每一幕独立可入，终幕进入无界', () => {
  let s = createInitialState(0)
  for (let i = 0; i < 5; i++) {
    s = enterAct(s, i, 100 + i)
    assert.equal(s.actIndex, i)
    assert.equal(s.mode, 'case')
    assert.equal(s.tiles.length + s.sources.length > 0, true)
  }
  s = enterAct(s, 4, 200)
  s = must(mergeTiles(s, act(4), tileId(s, '人'), tileId(s, '为')))
  s = must(placeChar(s, act(4), tileId(s, '伪'), 'seal'))
  s = must(mergeTiles(s, act(4), tileId(s, '日'), tileId(s, '一')))
  s = must(placeChar(s, act(4), tileId(s, '旦'), 'dawn'))
  s = advanceAct(s, 300)
  assert.equal(s.mode, 'finale')
})

test('确定性：同一动作序列得到完全相同状态（忽略时间戳）', () => {
  const run = () => {
    let s = beginCase(createInitialState(0), 1)
    s = must(splitChar(s, act(0), 'src-mie'))
    s = must(splitChar(s, act(0), 'src-chen'))
    s = must(placeChar(s, act(0), tileId(s, '火'), 'lamp'))
    s = advanceAct(s, 2)
    return { done: s.done, tiles: s.tiles.map((t) => [t.id, t.char]), evidence: s.evidence }
  }
  assert.deepEqual(run(), run())
})
