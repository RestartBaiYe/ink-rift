import { useCallback, useEffect, useRef, useState } from 'react'
import * as E from '../core/gameEngine'
import { dateKeyFromDate, loadDailyStore } from '../core/dailyEngine'
import { ACTS, getAct } from '../data/acts'
import { soundEngine, type SoundCue } from '../audio/soundEngine'
import type { ActionResult, GameState, Locale } from '../core/types'
import { UI, detectLocale, saveLocale, translateEngineReason } from '../i18n/locale'

export type Phase = 'idle' | 'exit' | 'card' | 'enter'
export type Target = { kind: 'act'; index: number; resume?: boolean } | { kind: 'finale' } | null

const CASE_STORAGE_KEY = 'inkrift.case.v1'

const effectCue: Record<string, SoundCue> = {
  ignite: 'candle', unbolt: 'bolt', fog: 'fog', beacon: 'fire', boat: 'oar',
  reveal: 'paper', tear: 'tear', seal: 'seal', dawn: 'dawn', abyss: 'abyss',
  dust: 'paper', inquiry: 'paper', escape: 'flip',
}

function loadSavedCase(): GameState {
  try {
    const raw = localStorage.getItem(CASE_STORAGE_KEY)
    if (!raw) return E.createInitialState(0)
    return E.restoreCaseState(JSON.parse(raw))
  } catch {
    return E.createInitialState(0)
  }
}

function persistCase(s: GameState): void {
  try {
    const payload = E.serializeCaseState(s)
    if (!payload) localStorage.removeItem(CASE_STORAGE_KEY)
    else localStorage.setItem(CASE_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    /* private mode */
  }
}

export function useJourney() {
  const [state, setReactState] = useState<GameState>(() => loadSavedCase())
  const stateRef = useRef(state)
  const setState = useCallback((next: GameState) => {
    stateRef.current = next
    setReactState(next)
    persistCase(next)
  }, [])

  const [locale, setLocaleState] = useState<Locale>(() => detectLocale())
  const localeRef = useRef(locale)
  const setLocale = useCallback((next: Locale) => {
    localeRef.current = next
    setLocaleState(next)
    saveLocale(next)
  }, [])
  const toggleLocale = useCallback(() => {
    setLocale(localeRef.current === 'en' ? 'zh' : 'en')
  }, [setLocale])

  const [phase, setPhase] = useState<Phase>('idle')
  const [target, setTarget] = useState<Target>(null)
  const [flip, setFlip] = useState(() => ({
    x: window.innerWidth / 2,
    y: window.innerHeight * 0.42,
  }))
  const [menuOpen, setMenuOpen] = useState(false)
  const [evidenceOpen, setEvidenceOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [muted, setMuted] = useState(false)
  const mutedRef = useRef(muted)
  mutedRef.current = muted
  const [notice, setNotice] = useState<string | null>(null)
  const noticeTimer = useRef<number | null>(null)
  const autoRiftDone = useRef(false)
  const [showContinue, setShowContinue] = useState(false)
  const [dailySolvedToday, setDailySolvedToday] = useState(() => {
    const today = dateKeyFromDate(new Date())
    return !!loadDailyStore().records[today]
  })

  const act = getAct(state.actIndex)
  const complete = state.mode === 'case' && E.isComplete(state, act)
  const completed = ACTS.map((a) => E.isComplete(state, a))

  const notify = useCallback((text: string) => {
    setNotice(text)
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(null), 2600)
  }, [])

  const apply = useCallback((res: ActionResult, origin?: { x: number; y: number }) => {
    if (!res.ok) {
      setState(res.state)
      const loc = localeRef.current
      const raw = res.event.kind === 'blocked' ? res.event.reason : ''
      notify(raw ? translateEngineReason(raw, loc) : UI[loc].noticeBlockedDefault)
      soundEngine.cue('ui')
      return
    }
    let next = res.state
    if (res.event.kind === 'place' && res.event.video) next = { ...next, polarity: 'ink' }
    setState(next)
    if (origin) setFlip(origin)
    switch (res.event.kind) {
      case 'split': soundEngine.cue('split'); break
      case 'merge': soundEngine.cue('merge'); break
      case 'place': soundEngine.cue(effectCue[res.event.effect] ?? 'place'); break
      case 'flip': soundEngine.cue('flip'); break
      default: soundEngine.cue('ui')
    }
  }, [notify, setState])

  const flipWorld = useCallback((origin?: { x: number; y: number }) => {
    const mode = stateRef.current.mode
    if ((mode !== 'case' && mode !== 'daily') || phase !== 'idle') return
    if (mode === 'case' && stateRef.current.actIndex === 0) autoRiftDone.current = true
    setFlip(origin ?? { x: window.innerWidth / 2, y: window.innerHeight * 0.42 })
    setState(E.toggleWorld(stateRef.current))
    soundEngine.cue('flip')
  }, [phase, setState])

  const onSplit = useCallback((id: string) => {
    const before = stateRef.current
    const source = Array.from(document.querySelectorAll<HTMLElement>('[data-tile-id]')).find(
      (el) => el.dataset.tileId === id,
    )
    const box = source?.getBoundingClientRect()
    const origin = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined
    const res = E.splitChar(before, getAct(before.actIndex), id)
    apply(res, origin)
    if (
      res.ok &&
      !autoRiftDone.current &&
      before.mode === 'case' &&
      before.actIndex === 0 &&
      before.polarity === 'ink' &&
      !E.isComplete(res.state, getAct(0))
    ) {
      autoRiftDone.current = true
      if (origin) setFlip(origin)
      window.setTimeout(() => {
        const now = stateRef.current
        if (
          now.mode === 'case' &&
          now.actIndex === 0 &&
          now.polarity === 'ink' &&
          !E.isComplete(now, getAct(0))
        ) {
          setState(E.toggleWorld(now))
          soundEngine.cue('flip')
        }
      }, 480)
    }
  }, [apply, setState])

  const onMerge = useCallback((a: string, b: string): boolean => {
    const res = E.mergeTiles(stateRef.current, getAct(stateRef.current.actIndex), a, b)
    apply(res)
    return res.ok
  }, [apply])

  const onPlace = useCallback((tile: string, hotspot: string, origin: { x: number; y: number }) => {
    setFlip(origin)
    apply(E.placeChar(stateRef.current, getAct(stateRef.current.actIndex), tile, hotspot), origin)
  }, [apply])

  const onSelect = useCallback((id: string | null) => {
    if (id) soundEngine.cue('pick')
    setState(E.selectTile(stateRef.current, id))
  }, [setState])

  const onUndo = useCallback(() => {
    if (stateRef.current.mode !== 'case') return
    apply(E.undo(stateRef.current))
  }, [apply])

  const onHint = useCallback(() => {
    if (stateRef.current.mode !== 'case') return
    const level = stateRef.current.hintLevel
    const next = level >= 3 ? 0 : level + 1
    setState({ ...stateRef.current, hintLevel: next })
    soundEngine.cue('paper')
  }, [setState])

  const commitTarget = useCallback(() => {
    const t = target
    if (!t) { setPhase('enter'); return }
    if (t.kind === 'finale') setState(E.openFinale(stateRef.current))
    else if (t.resume) setState({ ...stateRef.current, mode: 'case' })
    else setState(E.enterAct(stateRef.current, t.index))
    setPhase('enter')
  }, [setState, target])

  const travel = useCallback((t: Target) => {
    if (!t || phase !== 'idle') return
    setTarget(t)
    setPhase('exit')
    setMenuOpen(false)
    setEvidenceOpen(false)
    setGuideOpen(false)
    soundEngine.cue('paper')
  }, [phase])

  const onStart = useCallback(() => {
    const s = stateRef.current
    if (s.actEnteredAt > 0) travel({ kind: 'act', index: s.actIndex, resume: true })
    else travel({ kind: 'act', index: 0 })
  }, [travel])

  const onOpenDaily = useCallback(() => {
    setMenuOpen(false)
    setEvidenceOpen(false)
    setGuideOpen(false)
    setState(E.openDaily(stateRef.current))
    setPhase('idle')
    soundEngine.cue('paper')
  }, [setState])

  const onContinue = useCallback(() => {
    if (stateRef.current.actIndex >= 4) travel({ kind: 'finale' })
    else travel({ kind: 'act', index: stateRef.current.actIndex + 1 })
  }, [travel])

  const onMode = useCallback((mode: 'daily' | 'case' | 'workshop') => {
    if (phase !== 'idle') return
    setNotice(null)
    const s = stateRef.current
    if (mode === 'daily') {
      if (s.mode !== 'daily') setState(E.openDaily(s))
      return
    }
    if (mode === 'workshop') {
      if (s.mode !== 'workshop') setState(E.openWorkshop(s))
      return
    }
    if (s.actEnteredAt > 0) setState({ ...s, mode: 'case' })
    else travel({ kind: 'act', index: 0 })
  }, [phase, setState, travel])

  const closeWorkshop = useCallback(() => {
    const s = stateRef.current
    setState({ ...s, mode: s.actEnteredAt > 0 ? 'case' : 'cover' })
  }, [setState])

  const onRestart = useCallback(() => {
    autoRiftDone.current = false
    const fresh = E.beginCase(E.createInitialState(Date.now()), Date.now())
    setState(fresh)
    setPhase('idle')
    setShowContinue(false)
    notify(UI[localeRef.current].noticeRestart)
  }, [notify, setState])

  useEffect(() => {
    document.documentElement.lang = locale === 'en' ? 'en' : 'zh-CN'
    document.title =
      locale === 'en'
        ? 'Ink Rift · Daily Hanzi Alchemy & Dual-World Noir'
        : '墨隙：活字改命 · 双界汉字解构与每日一隙'
  }, [locale])

  useEffect(() => {
    document.body.classList.add('ready')
    const unlock = () => {
      soundEngine.unlock()
      soundEngine.setMuted(mutedRef.current)
    }
    window.addEventListener('pointerdown', unlock, { once: true, capture: true })
    window.addEventListener('keydown', unlock, { once: true, capture: true })
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true })
      window.removeEventListener('keydown', unlock, { capture: true })
    }
  }, [])

  useEffect(() => { soundEngine.setMuted(muted) }, [muted])

  useEffect(() => {
    const scene = state.mode === 'cover' ? 'cover'
      : state.mode === 'finale' ? 'finale'
      : state.mode === 'workshop' ? 'ink'
      : state.polarity
    soundEngine.setScene(scene)
  }, [state.mode, state.polarity])

  useEffect(() => {
    if (phase === 'exit') {
      const t = window.setTimeout(() => setPhase('card'), 450)
      return () => window.clearTimeout(t)
    }
    if (phase === 'card') {
      const t = window.setTimeout(() => commitTarget(), 1100)
      return () => window.clearTimeout(t)
    }
    if (phase === 'enter') {
      const t = window.setTimeout(() => setPhase('idle'), 550)
      return () => window.clearTimeout(t)
    }
  }, [phase, commitTarget])

  useEffect(() => {
    if (!complete || phase !== 'idle') {
      setShowContinue(false)
      return
    }
    setShowContinue(false)
    const t = window.setTimeout(() => {
      setShowContinue(true)
      soundEngine.cue('bell', { intensity: 0.65 })
    }, 1500)
    return () => window.clearTimeout(t)
  }, [complete, phase])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setEvidenceOpen(false)
        setGuideOpen(false)
        return
      }
      if (menuOpen || evidenceOpen || guideOpen) return
      const mode = stateRef.current.mode
      if (e.code === 'Space' && (mode === 'case' || mode === 'daily') && phase === 'idle') {
        e.preventDefault()
        flipWorld()
      } else if (mode === 'case' && phase === 'idle') {
        if ((e.key === 'z' || e.key === 'Z') && !e.ctrlKey && !e.metaKey) {
          e.preventDefault()
          onUndo()
        } else if (e.key === 'h' || e.key === 'H') {
          e.preventDefault()
          onHint()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flipWorld, onUndo, onHint, phase, menuOpen, evidenceOpen, guideOpen])

  useEffect(() => {
    const qa = {
      mode: state.mode, locale, phase, act: state.actIndex + 1, title: act.title,
      polarity: state.polarity, done: state.done, evidence: state.evidence,
      ending: state.ending, complete, hintLevel: state.hintLevel,
      videos: document.querySelectorAll('video').length,
      stages: document.querySelectorAll('[data-act-stage]').length,
    }
    ;(window as unknown as { __MOXI__: typeof qa }).__MOXI__ = qa
  }, [state, locale, phase, act, complete])

  return {
    state, locale, setLocale, toggleLocale,
    phase, target, flip, act, complete, completed, showContinue, notice, muted,
    menuOpen, evidenceOpen, guideOpen, dailySolvedToday,
    setMenuOpen, setEvidenceOpen, setGuideOpen, setDailySolvedToday,
    notify, flipWorld, onSplit, onMerge, onPlace, onSelect, onUndo, onHint,
    onStart, onOpenDaily, onContinue, onMode, closeWorkshop, onRestart, travel, commitTarget,
    setMuted, setState, setPhase, setShowContinue,
  }
}
