import { useEffect, useRef, useState } from 'react'
import type { GameState, Locale } from '../core/types'
import { ACTS, ENDING_COPY } from '../data/acts'
import { ENDING_COPY_EN, UNFINISHED_ENDING_COPY, getActText } from '../i18n/actsEn'
import { UI } from '../i18n/locale'
import { exportSealPlate } from './exportPlate'
import { SealStamp } from './Art'

export default function Finale({
  state,
  locale,
  onBack,
  onAct5,
  onDaily,
  onWorkshop,
  onRestart,
}: {
  state: GameState
  locale: Locale
  onBack: () => void
  onAct5: () => void
  onDaily: () => void
  onWorkshop: () => void
  onRestart: () => void
}) {
  const t = UI[locale]
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [exported, setExported] = useState(false)
  const [busy, setBusy] = useState(false)
  const [sealUrl, setSealUrl] = useState<string | null>(null)
  const resolved = state.ending !== null
  const endingTag = state.ending ?? 'open'
  const copy = resolved
    ? (locale === 'en' ? ENDING_COPY_EN : ENDING_COPY)[state.ending!]
    : UNFINISHED_ENDING_COPY[locale]

  useEffect(() => {
    if (!sealUrl) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSealUrl(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      URL.revokeObjectURL(sealUrl)
    }
  }, [sealUrl])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let w = 0
    let h = 0
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const pointer = { x: -999, y: -999, active: false }
    const parts = Array.from({ length: 430 }).map((_, i) => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0007, vy: (Math.random() - 0.5) * 0.0005,
      s: 0.6 + Math.random() * 2.4,
      zhu: i % 3 === 0,
      a: 0.12 + Math.random() * 0.34,
    }))
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
    }
    resize()
    window.addEventListener('resize', resize)
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    }
    canvas.addEventListener('pointermove', onMove, { passive: true })
    canvas.addEventListener('pointerdown', onMove)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = () => {
      ctx.fillStyle = 'rgba(12,14,18,0.16)'
      ctx.fillRect(0, 0, w, h)
      for (const p of parts) {
        if (pointer.active) {
          const px = pointer.x / w
          const py = pointer.y / h
          const dx = px - p.x
          const dy = py - p.y
          const d2 = dx * dx + dy * dy
          if (d2 < 0.035) {
            const f = (0.035 - d2) * 0.0055
            p.vx += dx * f
            p.vy += dy * f
          }
        }
        p.vx = p.vx * 0.986 + (Math.random() - 0.5) * 0.00009
        p.vy = p.vy * 0.986 + (Math.random() - 0.5) * 0.00009
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = 1
        if (p.x > 1) p.x = 0
        if (p.y < 0) p.y = 1
        if (p.y > 1) p.y = 0
        ctx.beginPath()
        ctx.fillStyle = p.zhu
          ? `rgba(140,29,24,${p.a})`
          : `rgba(239,233,221,${p.a * 0.55})`
        ctx.arc(p.x * w, p.y * h, p.s, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!reduce) raf = requestAnimationFrame(draw)
    }
    ctx.fillStyle = '#0c0e12'
    ctx.fillRect(0, 0, w, h)
    draw()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onMove)
    }
  }, [])

  const doExport = async () => {
    if (busy) return
    setBusy(true)
    try {
      const url = await exportSealPlate(state, locale)
      setSealUrl(url)
      setExported(true)
    } catch {
      setExported(false)
    } finally {
      setBusy(false)
    }
  }

  const downloadName = locale === 'en' ? 'ink-rift-seal-plate.png' : '墨隙-结案印谱.png'

  return (
    <main className="finale" data-finale data-ending={endingTag} data-exported={exported ? 'true' : 'false'}>
      <canvas ref={canvasRef} className="finale-canvas" aria-hidden="true" />
      <div className="finale-veil" aria-hidden="true" />

      <section className="finale-copy">
        <div className="finale-kicker">{t.finaleKicker}</div>
        <h1>{t.finaleTitle}</h1>
        <p className="finale-lines">
          {t.finaleLines.map((l) => <span key={l}>{l}</span>)}
        </p>
        <div className="finale-ending">
          <SealStamp glyph={copy.seal} size={64} tone={resolved ? 'red' : 'gold'} />
          <div>
            <h3>{copy.title}<i>{copy.subtitle}</i></h3>
            <p>{copy.text}</p>
          </div>
        </div>
        <div className="finale-actions">
          {resolved ? (
            <button className="finale-primary" onClick={doExport} disabled={busy} data-export>
              <span>{busy ? t.finaleExporting : exported ? t.finaleExported : t.finaleAction}</span>
              <i />
            </button>
          ) : (
            <button className="finale-primary" onClick={onAct5} data-goto-act5>
              <span>{t.finaleReturnAct5}</span>
              <i />
            </button>
          )}
          <button onClick={onDaily}>{t.finaleDaily}</button>
          <button onClick={onBack}>{t.finaleBack}</button>
          <button onClick={onWorkshop}>{t.finaleWorkshop}</button>
          <button onClick={onRestart}>{t.finaleRestart}</button>
        </div>
        <p className="finale-epilogue">{t.finaleEpilogue}</p>
      </section>

      {sealUrl && (
        <div className="seal-modal" data-seal-modal onPointerDown={() => setSealUrl(null)}>
          <div className="seal-modal-frame" onPointerDown={(e) => e.stopPropagation()}>
            <div className="seal-modal-head">
              <span>{t.finaleModalTitle}</span>
              <button onClick={() => setSealUrl(null)}>{t.menuClose}</button>
            </div>
            <img src={sealUrl} alt={t.finaleModalTitle} />
            <div className="seal-modal-foot">
              <a href={sealUrl} download={downloadName}>{t.finaleModalSave}</a>
              <span>{t.finaleModalFoot}</span>
            </div>
          </div>
        </div>
      )}

      <aside className="finale-poster" aria-label={t.finalePosterSub}>
        <div className="poster-inner">
          <div className="poster-title">墨隙</div>
          <div className="poster-sub">{t.finalePosterSub}</div>
          <div className="poster-evidence">
            {ACTS.map((a) => {
              const held = state.evidence.includes(a.evidence.id)
              const actText = getActText(a, locale)
              return (
                <div key={a.id} className={held ? 'held' : ''}>
                  <b>{held ? a.evidence.glyph : t.evidenceEmptyGlyph}</b>
                  <span>{held ? actText.evidence.name : t.evidenceEmptyTitle}</span>
                </div>
              )
            })}
          </div>
          <div className="poster-ending">{copy.text}</div>
          <div className="poster-foot">
            <span>{t.brandFull}</span>
            <span>MOXI / {endingTag.toUpperCase()}</span>
          </div>
        </div>
      </aside>
    </main>
  )
}
