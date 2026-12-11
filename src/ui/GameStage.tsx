import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ActDef, GameState, Locale, Polarity } from '../core/types'
import { ENDING_COPY } from '../data/acts'
import { ENDING_COPY_EN, getActText } from '../i18n/actsEn'
import { UI } from '../i18n/locale'
import Dossier from './Dossier'
import Fx from './Fx'
import Hotspots from './Hotspots'
import StageLayers from './StageLayers'
import Tray from './Tray'
import { ScenePlate } from './ScenePlate'

const IDLE: Record<ActDef['key'], string> = {
  dark: 'act1_dark',
  cage: 'act2_door',
  ferry: 'act3_fog',
  mystery: 'act4_boat',
  dawn: 'act5_storm',
}
const EVO: Partial<Record<ActDef['key'], { step: string; name: string }>> = {
  dark: { step: 'lampLit', name: 'act1_ignite' },
  cage: { step: 'flashEscape', name: 'act2_unbolt' },
  ferry: { step: 'shoreFire', name: 'act3_beacon' },
  mystery: { step: 'letterFound', name: 'act4_reveal' },
  dawn: { step: 'endingDawn', name: 'act5_dawn' },
}

export default function GameStage({
  state,
  act,
  locale,
  phase,
  complete,
  showContinue,
  onSelect,
  onSplit,
  onMerge,
  onPlace,
  onNotice,
  onContinue,
}: {
  state: GameState
  act: ActDef
  locale: Locale
  phase: 'idle' | 'exit' | 'enter'
  complete: boolean
  showContinue: boolean
  onSelect: (id: string | null) => void
  onSplit: (id: string) => void
  onMerge: (a: string, b: string) => boolean
  onPlace: (tileId: string, hotspotId: string, origin: { x: number; y: number }) => void
  onNotice: (text: string) => void
  onContinue: () => void
}) {
  const t = UI[locale]
  const actText = getActText(act, locale)
  const done = state.done[act.id] ?? []
  const hasOptionalLeft = (act.optional ?? []).some((s) => !done.includes(s))
  const evo = EVO[act.key]
  const evolved = !!evo && done.includes(evo.step)
  const baseName = IDLE[act.key]
  const videoName = evolved && evo ? evo.name : baseName
  const mediaBase = `${import.meta.env.BASE_URL}media/cinema/`
  const src = `${mediaBase}${videoName}.mp4`
  const basePoster = `${mediaBase}${baseName}.webp`
  const endPoster = `${mediaBase}${videoName}.webp`
  const [ended, setEnded] = useState(false)
  const [broken, setBroken] = useState(false)
  const [ready, setReady] = useState(false)
  const [frameReady, setFrameReady] = useState(false)
  const [hitstop, setHitstop] = useState(false)
  const [dragChar, setDragChar] = useState<string | null>(null)
  const [leader, setLeader] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null)
  const poster = ended || broken ? endPoster : basePoster
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sealSeen = useRef(false)

  useEffect(() => {
    setEnded(false)
    setBroken(false)
    setReady(false)
    setFrameReady(false)
  }, [videoName, act.id])

  useEffect(() => {
    sealSeen.current = false
  }, [act.id])

  useEffect(() => {
    if (!(act.key === 'dawn' && done.includes('sealBroken')) || sealSeen.current) return
    sealSeen.current = true
    setHitstop(true)
    const tm = window.setTimeout(() => setHitstop(false), 100)
    return () => window.clearTimeout(tm)
  }, [act.key, done])

  useEffect(() => {
    const v = videoRef.current
    if (!v || ended || broken) return
    v.play().catch(() => {})
  }, [src, ended, broken])

  useEffect(() => {
    const v = videoRef.current
    if (!v || ended) return
    if (state.polarity === 'zhu') {
      const tm = window.setTimeout(() => v.pause(), 380)
      return () => window.clearTimeout(tm)
    }
    v.play().catch(() => {})
  }, [state.polarity, src, ended])

  useLayoutEffect(() => {
    if (state.polarity !== 'zhu') return
    const c = canvasRef.current
    const v = videoRef.current
    if (!c || !v || v.readyState < 2) {
      setFrameReady(false)
      return
    }
    const ctx = c.getContext('2d')
    if (!ctx) return
    try {
      c.width = 1280
      c.height = 720
      ctx.drawImage(v, 0, 0, 1280, 720)
      setFrameReady(true)
    } catch {
      setFrameReady(false)
    }
  }, [state.polarity, ready, videoName, ended])

  useLayoutEffect(() => {
    let raf = 0
    const measure = () => {
      const tile = document.querySelector<HTMLElement>('.type-tile.is-selected')
      const hot = document.querySelector<HTMLElement>('.hotspot.is-active')
      if (!tile || !hot) {
        setLeader(null)
        return
      }
      const a = tile.getBoundingClientRect()
      const b = hot.getBoundingClientRect()
      if (b.width <= 0 || b.height <= 0) {
        setLeader(null)
        return
      }
      setLeader({
        x1: a.left + a.width / 2,
        y1: a.top + 1,
        x2: b.left + b.width / 2,
        y2: b.top + b.height / 2,
      })
    }
    raf = window.requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', measure)
    }
  }, [state.selected, state.polarity, state.done, act.id])

  const flipWorld: Polarity = state.polarity
  const handleTap = (id: string) => {
    if (!state.selected) onSelect(id)
    else if (state.selected === id) onSelect(null)
    else {
      const ok = onMerge(state.selected, id)
      if (!ok) onSelect(id)
    }
  }

  const endingDict = locale === 'en' ? ENDING_COPY_EN : ENDING_COPY

  return (
    <article
      className={`stage phase-${phase}${complete ? ' is-complete' : ''}${complete && hasOptionalLeft ? ' has-optional' : ''}${hitstop ? ' is-hitstop' : ''}${flipWorld === 'zhu' ? ' is-zhu' : ' is-ink'}${act.key === 'dawn' ? ' is-rift' : ''}`}
      data-act-stage
      data-act={act.id}
      data-polarity={flipWorld}
      data-complete={complete ? 'true' : 'false'}
      data-has-optional={complete && hasOptionalLeft ? 'true' : 'false'}
      data-show-continue={showContinue ? 'true' : 'false'}
      data-steps={done.join(',')}
      data-ending={state.ending ?? ''}
      data-hitstop={hitstop ? 'true' : 'false'}
      data-video-kind={evolved ? 'evolution' : 'idle'}
      data-video-name={videoName}
    >
      <div className="stage-backdrop" style={{ backgroundImage: `url("${basePoster}")` }} aria-hidden="true" />
      <div className="stage-picture">
        <img className="stage-poster" src={poster} alt="" draggable={false} />
        {!ended && !broken && (
          <video
            key={videoName}
            ref={videoRef}
            className={`stage-video${ready ? ' is-ready' : ''}`}
            src={src}
            poster={basePoster}
            muted
            playsInline
            autoPlay
            loop={!evolved}
            preload="auto"
            data-video-ready={ready ? 'true' : 'false'}
            onCanPlay={() => setReady(true)}
            onLoadedData={() => setReady(true)}
            onEnded={() => {
              setEnded(true)
              setReady(false)
            }}
            onError={() => setBroken(true)}
          />
        )}
        <div className="stage-ink-grade" aria-hidden="true" />
        <div className="zhu-veil" aria-hidden="true">
          <img className="zhu-still" src={poster} alt="" draggable={false} />
          <canvas ref={canvasRef} className={`zhu-canvas${frameReady ? ' is-ready' : ''}`} />
          <div className="zhu-duotone" />
          <ScenePlate act={act} done={done} ending={state.ending} />
          <div className="zhu-paper" />
        </div>
        <StageLayers act={act} done={done} ending={state.ending} />
        <Fx act={act} done={done} polarity={state.polarity} ending={state.ending} locale={locale} />
        <Hotspots act={act} state={state} locale={locale} onPlace={onPlace} onNotice={onNotice} dragChar={dragChar} />
        <div className="picture-vignette" aria-hidden="true" />
        {act.key === 'dawn' && <div className="rift-seam" aria-hidden="true" />}
        {complete && <div className="victory-light" aria-hidden="true" />}
        {complete && !showContinue && (
          <div className="victory-mark" aria-hidden="true" data-victory="true">
            <span>{t.stageCompleteStamp}</span>
          </div>
        )}
      </div>

      {leader && (
        <svg className="guide-line" data-guide-line aria-hidden="true">
          <path
            d={`M ${leader.x1} ${leader.y1} C ${leader.x1} ${(leader.y1 + leader.y2) / 2}, ${leader.x2} ${(leader.y1 + leader.y2) / 2}, ${leader.x2} ${leader.y2}`}
          />
          <circle cx={leader.x2} cy={leader.y2} r="2.4" />
        </svg>
      )}

      <div className="stage-verse-mobile" aria-hidden="true">
        <span>{actText.verse}</span>
        <i>{actText.motto}</i>
      </div>

      <div className="stage-ui">
        <Tray
          act={act}
          state={state}
          locale={locale}
          onTapTile={handleTap}
          onSplit={onSplit}
          onMergeDrop={onMerge}
          onPlaceDrop={(tileId, hotspotId, x, y) => onPlace(tileId, hotspotId, { x, y })}
          onDragChange={setDragChar}
          onNotice={onNotice}
        />
        <Dossier act={act} polarity={state.polarity} locale={locale} />
      </div>

      {showContinue && (
        <button className="continue-plate" onClick={onContinue} data-continue>
          <span className="cp-kicker">
            {act.id === 5 && state.ending ? endingDict[state.ending].title : t.stageContinuePrefix(actText.motto)}
          </span>
          <span className="cp-label">
            {act.id === 5 ? t.stageContinueFinale : t.stageContinueNext}
            <i />
          </span>
          <span className="cp-text">
            {act.id === 5 && state.ending ? endingDict[state.ending].text : actText.coda}
          </span>
          {hasOptionalLeft && <span className="cp-secret">{t.stageSecretRemain}</span>}
        </button>
      )}
    </article>
  )
}
