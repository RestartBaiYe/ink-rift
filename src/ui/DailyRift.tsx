import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { soundEngine } from '../audio/soundEngine'
import type { Locale, Polarity } from '../core/types'
import {
  buildTrialRecord,
  computeCurrentStreak,
  createTrialState,
  dailyNumberForDate,
  dateKeyForDailyNumber,
  dateKeyFromDate,
  formatCountdown,
  formatShareText,
  generateDailyPuzzle,
  generatePracticePuzzle,
  loadDailyStore,
  mergeDailyTiles,
  msUntilNextLocalMidnight,
  nextHintForTrial,
  recipeSummary,
  recordDailyCompletion,
  resetDailyTrial,
  splitDailySource,
  undoDailyTrial,
  type DailyPuzzle,
  type DailyStore,
  type DailyTrialState,
  type TrialRecord,
} from '../core/dailyEngine'
import { loadCodex, saveCodex } from '../data/words'
import { glyphEn, glyphNote, glyphPinyin } from '../i18n/glyphs'
import { UI } from '../i18n/locale'

const ROMAN = ['I', 'II', 'III']

function Crack() {
  return (
    <svg className="tile-crack" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M8 5l7 11-3 5 9 4-2 10" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path d="M15 16l-6 3M21 25l8-2" fill="none" stroke="currentColor" strokeWidth=".8" />
    </svg>
  )
}

function dropTargetTileAt(x: number, y: number): { id: string; isSource: boolean } | null {
  const el = document.elementFromPoint(x, y) as HTMLElement | null
  const tile = el?.closest('[data-daily-tile-id]') as HTMLElement | null
  if (!tile) return null
  return {
    id: tile.dataset.dailyTileId as string,
    isSource: tile.dataset.dailySource === 'true',
  }
}

function clearDailyDropMarks() {
  document.querySelectorAll('.daily-tile.is-drop').forEach((el) => el.classList.remove('is-drop'))
}

export default function DailyRift({
  locale,
  polarity,
  onFlipWorld,
  onNotice,
  onGoStory,
  onGoWorkshop,
  onDailySolvedChange,
}: {
  locale: Locale
  polarity: Polarity
  onFlipWorld: (origin?: { x: number; y: number }) => void
  onNotice: (text: string) => void
  onGoStory: () => void
  onGoWorkshop: () => void
  onDailySolvedChange?: (solvedToday: boolean) => void
}) {
  const t = UI[locale]
  const todayKey = useMemo(() => dateKeyFromDate(new Date()), [])
  const todayNumber = useMemo(() => Math.max(1, dailyNumberForDate(todayKey)), [todayKey])

  const [store, setStore] = useState<DailyStore>(() => loadDailyStore())
  const [puzzle, setPuzzle] = useState<DailyPuzzle>(() => generateDailyPuzzle(todayKey))
  const [practiceSeq, setPracticeSeq] = useState(1)
  const [trialIndex, setTrialIndex] = useState(0)
  const [trial, setTrial] = useState<DailyTrialState>(() =>
    createTrialState(generateDailyPuzzle(todayKey).trials[0], 0),
  )
  const [records, setRecords] = useState<(TrialRecord | null)[]>([null, null, null])
  const [viewingSummary, setViewingSummary] = useState<boolean>(() => !!loadDailyStore().records[todayKey])
  const [hintText, setHintText] = useState<string | null>(null)
  const [hintDepth, setHintDepth] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const [shake, setShake] = useState(false)
  const [bloom, setBloom] = useState<string | null>(null)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [countdown, setCountdown] = useState(() => formatCountdown(msUntilNextLocalMidnight()))
  const [drag, setDrag] = useState<{ id: string; char: string; x: number; y: number } | null>(null)

  const downRef = useRef<{ id: string; char: string; isSource: boolean; x: number; y: number; moved: boolean } | null>(null)
  const shakeTimer = useRef<number | null>(null)
  const bloomTimer = useRef<number | null>(null)

  const bp = puzzle.trials[trialIndex]
  const existingRecord = puzzle.dateKey ? store.records[puzzle.dateKey] : undefined
  const activeRecords: TrialRecord[] | null = useMemo(() => {
    if (records.every(Boolean)) return records as TrialRecord[]
    if (existingRecord && viewingSummary) return existingRecord.trials
    return null
  }, [records, existingRecord, viewingSummary])

  const currentStreak = useMemo(() => computeCurrentStreak(store.records, todayKey), [store.records, todayKey])
  const solvedCount = Object.keys(store.records).length
  const perfectDays = useMemo(
    () => Object.values(store.records).filter((r) => r.trials.every((x) => x.medal === 'gold')).length,
    [store.records],
  )

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(formatCountdown(msUntilNextLocalMidnight()))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    return () => {
      clearDailyDropMarks()
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current)
      if (bloomTimer.current) window.clearTimeout(bloomTimer.current)
    }
  }, [])

  const triggerShake = useCallback(() => {
    setShake(false)
    if (shakeTimer.current) window.clearTimeout(shakeTimer.current)
    window.requestAnimationFrame(() => {
      setShake(true)
      shakeTimer.current = window.setTimeout(() => setShake(false), 380)
    })
  }, [])

  const triggerBloom = useCallback((ch: string) => {
    setBloom(ch)
    if (bloomTimer.current) window.clearTimeout(bloomTimer.current)
    bloomTimer.current = window.setTimeout(() => setBloom(null), 1200)
  }, [])

  const unlockInCodex = useCallback((char: string) => {
    const current = loadCodex()
    if (!current.includes(char)) saveCodex([...current, char])
  }, [])

  const loadPuzzle = useCallback(
    (nextPuzzle: DailyPuzzle, forcePlay = false) => {
      setPuzzle(nextPuzzle)
      setTrialIndex(0)
      setTrial(createTrialState(nextPuzzle.trials[0], 0))
      setRecords([null, null, null])
      setHintText(null)
      setHintDepth(0)
      setLog([])
      setCopied(false)
      setArchiveOpen(false)
      const saved = nextPuzzle.dateKey ? store.records[nextPuzzle.dateKey] : undefined
      setViewingSummary(!forcePlay && !!saved)
    },
    [store.records],
  )

  const handleSplit = useCallback(
    (sourceId: string) => {
      const res = splitDailySource(trial, bp, sourceId)
      if (!res.ok || !res.parts || !res.char) return
      setTrial(res.state)
      setHintText(null)
      setHintDepth(0)
      setLog((prev) => [...prev.slice(-3), `${res.char} → ${res.parts![0]} + ${res.parts![1]}`])
      soundEngine.cue('split')
    },
    [trial, bp],
  )

  const handleMerge = useCallback(
    (aId: string, bId: string) => {
      const aChar = trial.tiles.find((x) => x.id === aId)?.char
      const bChar = trial.tiles.find((x) => x.id === bId)?.char
      const res = mergeDailyTiles(trial, bp, aId, bId)
      if (!res.ok) {
        setTrial(res.state)
        triggerShake()
        soundEngine.cue('ui')
        if (aChar && bChar) {
          onNotice(
            locale === 'en'
              ? `「${aChar}」 + 「${bChar}」 do not form a valid character.`
              : `「${aChar}」与「${bChar}」不成文`,
          )
        }
        return false
      }
      setTrial(res.state)
      setHintText(null)
      setHintDepth(0)
      if (res.result && aChar && bChar) {
        unlockInCodex(res.result)
        setLog((prev) => [...prev.slice(-3), `${aChar} + ${bChar} = ${res.result}`])
      }
      if (res.isTarget && res.result) {
        soundEngine.cue('dawn')
        triggerBloom(res.result)
        const rec = buildTrialRecord(res.state, bp)
        setRecords((prev) => {
          const next = [...prev]
          next[trialIndex] = rec
          return next
        })
        onNotice(t.dailyForged(res.result))
      } else if (res.result) {
        soundEngine.cue('merge')
        const neededIntermediates = new Set(
          bp.solution.filter((s) => s.kind === 'merge').map((s) => s.result),
        )
        if (!neededIntermediates.has(res.result)) {
          onNotice(
            locale === 'en'
              ? `Forged 「${res.result} ${glyphEn(res.result)}」 — not needed for this seal. Undo if stuck.`
              : `成字「${res.result}」，非本试所需 · 可点「撤」回退`,
          )
        }
      }
      return true
    },
    [trial, bp, trialIndex, triggerShake, triggerBloom, unlockInCodex, onNotice, locale, t],
  )

  const handleTapTile = useCallback(
    (tileId: string) => {
      if (trial.solved) return
      if (!trial.selected) {
        soundEngine.cue('pick')
        setTrial((prev) => ({ ...prev, selected: tileId }))
        return
      }
      if (trial.selected === tileId) {
        setTrial((prev) => ({ ...prev, selected: null }))
        return
      }
      const ok = handleMerge(trial.selected, tileId)
      if (!ok) {
        // Keep fresh tap clean
        setTrial((prev) => ({ ...prev, selected: null }))
      }
    },
    [trial.selected, trial.solved, handleMerge],
  )

  const handleUndo = useCallback(() => {
    const res = undoDailyTrial(trial)
    if (!res.ok) {
      onNotice(locale === 'en' ? 'Nothing to undo in this trial.' : '已是本试最初一笔')
      soundEngine.cue('ui')
      return
    }
    setTrial(res.state)
    setLog((prev) => prev.slice(0, -1))
    soundEngine.cue('paper')
  }, [trial, onNotice, locale])

  const handleReset = useCallback(() => {
    setTrial((prev) => resetDailyTrial(bp, prev))
    setHintText(null)
    setHintDepth(0)
    setLog([])
    soundEngine.cue('paper')
    onNotice(locale === 'en' ? 'Trial tiles reset.' : '本试字阵已重排')
  }, [bp, onNotice, locale])

  const handleHint = useCallback(() => {
    if (trial.solved) return
    const step = nextHintForTrial(trial, bp)
    if (!step) return
    const nextDepth = Math.min(2, hintDepth + 1)
    setHintDepth(nextDepth)
    setTrial((prev) => ({ ...prev, hints: prev.hints + (hintDepth === 0 ? 1 : 0) }))
    soundEngine.cue('paper')
    if (step.kind === 'split') {
      const label = locale === 'en' ? `${step.char} (${glyphEn(step.char)})` : step.char
      setHintText(t.dailyHintSplit(label))
    } else if (nextDepth === 1) {
      const aLbl = locale === 'en' ? `${step.a} ${glyphEn(step.a)}` : step.a
      const bLbl = locale === 'en' ? `${step.b} ${glyphEn(step.b)}` : step.b
      setHintText(t.dailyHintStep(aLbl, bLbl))
    } else {
      const aLbl = locale === 'en' ? `${step.a} ${glyphEn(step.a)}` : step.a
      const bLbl = locale === 'en' ? `${step.b} ${glyphEn(step.b)}` : step.b
      const rLbl = locale === 'en' ? `${step.result} ${glyphEn(step.result)}` : step.result
      setHintText(t.dailyHintExact(aLbl, bLbl, rLbl))
    }
  }, [trial, bp, hintDepth, locale, t])

  const handleAdvanceTrial = useCallback(() => {
    if (!trial.solved) return
    soundEngine.cue('bell', { intensity: 0.55 })
    if (trialIndex < 2) {
      const nextIdx = trialIndex + 1
      setTrialIndex(nextIdx)
      setTrial(createTrialState(puzzle.trials[nextIdx], nextIdx))
      setHintText(null)
      setHintDepth(0)
      setLog([])
    } else {
      const finalTrials = records.map((r, i) => r ?? buildTrialRecord(trial, puzzle.trials[i]))
      if (!puzzle.isPractice && puzzle.dateKey) {
        const nextStore = recordDailyCompletion(
          store,
          {
            dateKey: puzzle.dateKey,
            number: puzzle.number,
            completedAt: Date.now(),
            trials: finalTrials,
          },
          todayKey,
        )
        setStore(nextStore)
        if (puzzle.dateKey === todayKey) onDailySolvedChange?.(true)
      }
      setViewingSummary(true)
    }
  }, [trial, trialIndex, puzzle, records, store, todayKey, onDailySolvedChange])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'Escape') {
        setArchiveOpen(false)
        return
      }
      if (viewingSummary || archiveOpen) return
      if ((e.key === 'z' || e.key === 'Z') && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        handleUndo()
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault()
        handleHint()
      } else if (e.key === 'Enter' && trial.solved) {
        e.preventDefault()
        handleAdvanceTrial()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [viewingSummary, archiveOpen, handleUndo, handleHint, handleAdvanceTrial, trial.solved])

  const shareText = useMemo(() => {
    if (!activeRecords) return ''
    return formatShareText(puzzle, activeRecords, currentStreak, locale)
  }, [puzzle, activeRecords, currentStreak, locale])

  const handleCopyShare = async () => {
    if (!shareText) return
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      onNotice(t.dailyCopied)
      soundEngine.cue('bell', { intensity: 0.45 })
    } catch {
      onNotice(t.dailyCopied)
      setCopied(true)
    }
  }

  const archiveDays = useMemo(() => {
    const count = Math.min(todayNumber, 21)
    return Array.from({ length: count }, (_, idx) => {
      const num = todayNumber - idx
      const key = dateKeyForDailyNumber(num)
      return { num, key, solved: !!store.records[key], record: store.records[key] }
    })
  }, [todayNumber, store.records])

  const finishDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = downRef.current
    downRef.current = null
    const wasDrag = !!drag
    setDrag(null)
    clearDailyDropMarks()
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* noop */
    }
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    const dist = Math.hypot(dx, dy)
    if (wasDrag || dist > 7) {
      if (d.isSource) {
        if (dy > 24) handleSplit(d.id)
        else onNotice(t.traySplitHint)
        return
      }
      const drop = dropTargetTileAt(e.clientX, e.clientY)
      if (drop && drop.id !== d.id) {
        if (drop.isSource) {
          onNotice(t.traySourceBlocked)
          soundEngine.cue('ui')
        } else {
          handleMerge(d.id, drop.id)
        }
      }
      return
    }
    if (d.isSource) handleSplit(d.id)
    else handleTapTile(d.id)
  }

  const coverPoster = `${import.meta.env.BASE_URL}media/cinema/cover_river.webp`

  return (
    <main className={`daily ${polarity === 'zhu' ? 'is-zhu' : 'is-ink'}`} data-daily data-polarity={polarity}>
      <div className="daily-bg" style={{ backgroundImage: `url("${coverPoster}")` }} aria-hidden="true" />
      <div className="daily-grain" aria-hidden="true" />

      <div className="daily-shell">
        <header className="daily-head">
          <div className="daily-title-block">
            <div className="daily-badges">
              <span className="daily-pill" data-daily-badge>
                {puzzle.isPractice ? t.dailyPracticeBadge(puzzle.number) : t.dailyBadge(puzzle.number)}
              </span>
              {puzzle.dateKey && <span className="daily-date">{puzzle.dateKey}</span>}
              {!puzzle.isPractice && currentStreak > 0 && (
                <span className="daily-streak-pill" data-daily-streak={currentStreak}>
                  {locale === 'en' ? `🔥 ${currentStreak}d Streak` : `🔥 连胜 ${currentStreak} 日`}
                </span>
              )}
            </div>
            <h1>{t.dailyTitle}</h1>
            <p className="daily-sub">{t.dailySubtitle}</p>
          </div>

          <div className="daily-head-tools">
            {(!puzzle.dateKey || puzzle.dateKey !== todayKey) && (
              <button
                className="daily-tool-btn is-gold"
                onClick={() => loadPuzzle(generateDailyPuzzle(todayKey))}
                data-daily-today
              >
                {t.dailyTodayBtn}
              </button>
            )}
            <button
              className="daily-tool-btn"
              onClick={() => setArchiveOpen(true)}
              data-daily-archive
            >
              {t.dailyArchiveBtn}
            </button>
            <button
              className="daily-tool-btn"
              onClick={() => {
                const next = practiceSeq
                setPracticeSeq((v) => v + 1)
                loadPuzzle(generatePracticePuzzle(next), true)
              }}
              data-daily-practice
            >
              {t.dailyPracticeBtn}
            </button>
          </div>
        </header>

        <div className="daily-progress" aria-label="Trial progress">
          {puzzle.trials.map((tr, idx) => {
            const rec = activeRecords?.[idx] ?? records[idx]
            const active = !viewingSummary && idx === trialIndex
            return (
              <div
                key={tr.id}
                className={`daily-step${active ? ' is-now' : ''}${rec ? ` is-done medal-${rec.medal}` : ''}`}
                data-trial-pill={idx + 1}
              >
                <span className="daily-step-num">{ROMAN[idx]}</span>
                <span className="daily-step-name">{t.dailyTierLabels[idx]}</span>
                <span className="daily-step-mark">
                  {rec ? (rec.medal === 'gold' ? '◆' : rec.medal === 'zhu' ? '◈' : '◇') : tr.emoji}
                </span>
              </div>
            )
          })}
        </div>

        {!viewingSummary ? (
          <section className="daily-board" data-daily-board data-trial={trialIndex + 1}>
            <div className={`daily-clue-card${polarity === 'zhu' ? ' is-zhu' : ''}`}>
              <div className="clue-layer clue-ink">
                <div className="clue-meta">
                  <span>{t.dailyInkClue}</span>
                  <i />
                  <span>{t.dailyTrialOf(trialIndex + 1, 3)}</span>
                </div>
                <p className="clue-body">{locale === 'en' ? bp.clueEn : bp.clueZh}</p>
                <div className="clue-foot">
                  <button
                    className="clue-flip-btn"
                    onClick={(e) => onFlipWorld({ x: e.clientX, y: e.clientY })}
                    data-daily-flip
                  >
                    {t.dailyFlipTip}
                  </button>
                </div>
              </div>

              <div className="clue-layer clue-zhu" aria-hidden={polarity !== 'zhu'}>
                <div className="clue-meta">
                  <span>{t.dailyZhuClue}</span>
                  <i />
                  <span>{t.dailyStepCount(bp.par)}</span>
                </div>
                <p className="clue-body">{locale === 'en' ? bp.zhuHintEn : bp.zhuHintZh}</p>
                <div className="clue-foot">
                  <button
                    className="clue-flip-btn"
                    onClick={(e) => onFlipWorld({ x: e.clientX, y: e.clientY })}
                  >
                    {locale === 'en' ? 'Flip back to Ink Riddle · Space' : '切回墨界谜面 · Space'}
                  </button>
                </div>
              </div>

              <div className={`daily-target${trial.solved ? ' is-solved' : ''}`} data-daily-target>
                <span className="daily-target-kicker">{t.dailyTargetLabel}</span>
                <div className="daily-target-box">
                  <b>{trial.solved ? bp.target : t.dailyUnknown}</b>
                  {trial.solved && locale === 'en' && (
                    <em>{glyphEn(bp.target)}</em>
                  )}
                </div>
                <div className="daily-metrics">
                  <span>
                    {t.dailyMoves} <b>{trial.moves}</b>/{bp.par}
                  </span>
                  <span>
                    {t.dailyHints} <b>{trial.hints}</b>
                  </span>
                </div>
              </div>
            </div>

            {hintText && (
              <div className="daily-hint-banner" data-daily-hint-text>
                <span>{t.hintMark}</span>
                <p>{hintText}</p>
              </div>
            )}

            <div className={`daily-workbench${shake ? ' is-shake' : ''}`}>
              <div className="daily-tray" data-daily-tray>
                {trial.sources.map((src, i) => (
                  <button
                    key={src.id}
                    className="daily-tile is-source"
                    style={{ ['--i' as string]: i }}
                    data-daily-tile-id={src.id}
                    data-daily-char={src.char}
                    data-daily-source="true"
                    disabled={trial.solved}
                    onPointerDown={(e) => {
                      if (e.button !== 0 || trial.solved) return
                      e.preventDefault()
                      downRef.current = {
                        id: src.id,
                        char: src.char,
                        isSource: true,
                        x: e.clientX,
                        y: e.clientY,
                        moved: false,
                      }
                      e.currentTarget.setPointerCapture(e.pointerId)
                    }}
                    onPointerMove={(e) => {
                      const d = downRef.current
                      if (!d) return
                      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) {
                        d.moved = true
                        setDrag({ id: d.id, char: d.char, x: e.clientX, y: e.clientY })
                      }
                    }}
                    onPointerUp={finishDrag}
                    onPointerCancel={() => {
                      downRef.current = null
                      setDrag(null)
                      clearDailyDropMarks()
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter' && e.key !== ' ') return
                      e.preventDefault()
                      e.stopPropagation()
                      handleSplit(src.id)
                    }}
                    aria-label={`${src.char} ${glyphEn(src.char)}`}
                  >
                    <span className="tile-body">
                      <span className="tile-glyph">{src.char}</span>
                      <Crack />
                    </span>
                    {locale === 'en' && <span className="tile-gloss">{glyphEn(src.char)}</span>}
                  </button>
                ))}

                {trial.tiles.map((tile, i) => {
                  const selected = trial.selected === tile.id
                  const isTargetTile = trial.solved && tile.char === bp.target
                  return (
                    <button
                      key={tile.id}
                      className={`daily-tile${tile.born ? ' is-born' : ''}${selected ? ' is-selected' : ''}${isTargetTile ? ' is-target-hit' : ''}${drag?.id === tile.id ? ' is-dragging' : ''}`}
                      style={{ ['--i' as string]: i + trial.sources.length }}
                      data-daily-tile-id={tile.id}
                      data-daily-char={tile.char}
                      data-daily-source="false"
                      data-selected={selected ? 'true' : 'false'}
                      disabled={trial.solved}
                      onPointerDown={(e) => {
                        if (e.button !== 0 || trial.solved) return
                        e.preventDefault()
                        downRef.current = {
                          id: tile.id,
                          char: tile.char,
                          isSource: false,
                          x: e.clientX,
                          y: e.clientY,
                          moved: false,
                        }
                        e.currentTarget.setPointerCapture(e.pointerId)
                      }}
                      onPointerMove={(e) => {
                        const d = downRef.current
                        if (!d) return
                        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) {
                          d.moved = true
                          setDrag({ id: d.id, char: d.char, x: e.clientX, y: e.clientY })
                          clearDailyDropMarks()
                          const target = dropTargetTileAt(e.clientX, e.clientY)
                          if (target && target.id !== d.id && !target.isSource) {
                            document
                              .querySelector(`[data-daily-tile-id="${target.id}"]`)
                              ?.classList.add('is-drop')
                          }
                        }
                      }}
                      onPointerUp={finishDrag}
                      onPointerCancel={() => {
                        downRef.current = null
                        setDrag(null)
                        clearDailyDropMarks()
                      }}
                      onKeyDown={(e) => {
                        if (e.key !== 'Enter' && e.key !== ' ') return
                        e.preventDefault()
                        e.stopPropagation()
                        handleTapTile(tile.id)
                      }}
                      aria-label={`${tile.char} ${glyphEn(tile.char)}`}
                    >
                      <span className="tile-body">
                        <span className="tile-glyph">{tile.char}</span>
                        {tile.born && <i className="anchor-pin" />}
                      </span>
                      {locale === 'en' && <span className="tile-gloss">{glyphEn(tile.char)}</span>}
                    </button>
                  )
                })}
              </div>

              {log.length > 0 && (
                <div className="daily-log" aria-live="polite">
                  {log.map((entry, idx) => (
                    <span key={`${entry}-${idx}`}>{entry}</span>
                  ))}
                </div>
              )}

              {!trial.solved ? (
                <div className="daily-controls">
                  <button onClick={handleUndo} disabled={trial.history.length === 0} data-daily-undo>
                    {t.dailyUndoBtn}
                  </button>
                  <button onClick={handleReset} disabled={trial.moves === 0} data-daily-reset>
                    {t.dailyReset}
                  </button>
                  <button onClick={handleHint} data-daily-hint>
                    {t.dailyHintBtn}
                  </button>
                </div>
              ) : (
                <div className="daily-solved-bar" data-daily-solved-bar>
                  <div className="daily-etymology">
                    <b>{bp.target}</b>
                    <div>
                      <h4>
                        {locale === 'en'
                          ? `${glyphEn(bp.target)} (${glyphPinyin(bp.target)})`
                          : recipeSummary(bp.target, 'zh').split(' · ')[0]}
                      </h4>
                      <p>
                        {glyphNote(bp.target, locale, recipeSummary(bp.target, 'zh'))}
                      </p>
                    </div>
                  </div>
                  <button className="daily-next-btn" onClick={handleAdvanceTrial} data-daily-next>
                    <span>{trialIndex < 2 ? t.dailyNextTrial : t.dailyFinish}</span>
                    <i />
                  </button>
                </div>
              )}
            </div>
          </section>
        ) : (
          <section className="daily-summary" data-daily-summary>
            <div className="summary-grid">
              <div className="summary-trials">
                {(activeRecords ?? []).map((rec, i) => (
                  <article key={`${rec.target}-${i}`} className={`summary-row medal-${rec.medal}`}>
                    <div className="summary-glyph">
                      <b>{rec.target}</b>
                      {locale === 'en' && <em>{glyphEn(rec.target)}</em>}
                    </div>
                    <div className="summary-info">
                      <h4>
                        <span>{ROMAN[i]} · {t.dailyTierLabels[i]}</span>
                        <i className={`medal-tag medal-${rec.medal}`}>{t.dailyMedalNames[rec.medal]}</i>
                      </h4>
                      <p>{recipeSummary(rec.target, locale)}</p>
                    </div>
                    <div className="summary-score">
                      <b>{rec.moves}/{rec.par}</b>
                      <span>{t.dailyMoves}</span>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="summary-side">
                <div className="summary-stats">
                  <div className="summary-stats-head">
                    <span>{t.dailyStatsTitle}</span>
                    <span>{t.dailyNextIn} <b>{countdown}</b></span>
                  </div>
                  <div className="stat-boxes">
                    <div><b>{solvedCount}</b><span>{t.dailyStatPlayed}</span></div>
                    <div><b>{currentStreak}</b><span>{t.dailyStatStreak}</span></div>
                    <div><b>{store.bestStreak}</b><span>{t.dailyStatBest}</span></div>
                    <div><b>{perfectDays}</b><span>{t.dailyStatPerfect}</span></div>
                  </div>
                </div>

                <pre className="share-preview" data-share-preview>{shareText}</pre>

                <div className="summary-actions">
                  <button className="summary-primary" onClick={handleCopyShare} data-daily-share>
                    <span>{copied ? t.dailyCopied : t.dailyShareBtn}</span>
                    <i />
                  </button>
                  <div className="summary-links">
                    <button
                      onClick={() => {
                        const next = practiceSeq
                        setPracticeSeq((v) => v + 1)
                        loadPuzzle(generatePracticePuzzle(next), true)
                      }}
                    >
                      {t.dailyPracticeBtn}
                    </button>
                    <button onClick={() => setArchiveOpen(true)}>{t.dailyArchiveBtn}</button>
                    <button onClick={onGoStory}>{t.modeCase}</button>
                    <button onClick={onGoWorkshop}>{t.modeWorkshop}</button>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        )}
      </div>

      {drag && (
        <div
          className="drag-ghost"
          style={{ transform: `translate3d(${drag.x}px, ${drag.y}px, 0)` }}
          aria-hidden="true"
        >
          <span>{drag.char}</span>
        </div>
      )}

      {bloom && (
        <div className="ws-bloom" aria-hidden="true">
          <div className="ws-bloom-ink" />
          <span>{bloom}</span>
          <em>{locale === 'en' ? glyphEn(bloom) : '成字'}</em>
        </div>
      )}

      {archiveOpen && (
        <div className="sheet-scrim" onPointerDown={() => setArchiveOpen(false)} data-daily-archive-modal>
          <aside className="menu-sheet daily-archive-sheet" onPointerDown={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <span>{t.dailyArchiveTitle}</span>
              <button onClick={() => setArchiveOpen(false)} aria-label={t.menuClose}>
                {t.menuClose}
              </button>
            </div>
            <p className="archive-sub">{t.dailyArchiveSub}</p>
            <div className="archive-list">
              {archiveDays.map((d) => (
                <button
                  key={d.key}
                  className={`archive-row${d.solved ? ' is-solved' : ''}${puzzle.dateKey === d.key ? ' is-current' : ''}`}
                  onClick={() => loadPuzzle(generateDailyPuzzle(d.key), false)}
                  data-archive-day={d.num}
                >
                  <span className="archive-num">#{d.num}</span>
                  <span className="archive-date">
                    {d.key}
                    {d.key === todayKey && <em>{t.dailyArchiveToday}</em>}
                  </span>
                  <span className="archive-status">
                    {d.record
                      ? d.record.trials.map((x) => (x.medal === 'gold' ? '◆' : x.medal === 'zhu' ? '◈' : '◇')).join(' ')
                      : '·'}
                  </span>
                </button>
              ))}
            </div>
            <div className="menu-foot">
              <button
                onClick={() => {
                  const next = practiceSeq
                  setPracticeSeq((v) => v + 1)
                  loadPuzzle(generatePracticePuzzle(next), true)
                }}
              >
                {t.dailyPracticeBtn} →
              </button>
            </div>
          </aside>
        </div>
      )}
    </main>
  )
}
