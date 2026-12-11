import { useEffect, useRef, useState } from 'react'
import type { ActDef, GameState, Locale, Tile } from '../core/types'
import { getActText } from '../i18n/actsEn'
import { glyphEn } from '../i18n/glyphs'
import { UI } from '../i18n/locale'

export interface TrayItem {
  id: string
  char: string
  source: boolean
  splittable: boolean
  born: boolean
  anchor: boolean
}

function Crack() {
  return (
    <svg className="tile-crack" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M8 5l7 11-3 5 9 4-2 10" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path d="M15 16l-6 3M21 25l8-2" fill="none" stroke="currentColor" strokeWidth=".8" />
    </svg>
  )
}

function clearDropMarks() {
  document.querySelectorAll('.is-drop').forEach((el) => el.classList.remove('is-drop'))
}

function dropTargetAt(x: number, y: number) {
  const el = document.elementFromPoint(x, y) as HTMLElement | null
  if (!el) return null
  const hot = el.closest('[data-hotspot-id]') as HTMLElement | null
  if (hot) return { kind: 'hotspot' as const, id: hot.dataset.hotspotId as string }
  const tile = el.closest('[data-tile-id]') as HTMLElement | null
  if (tile) {
    return {
      kind: 'tile' as const,
      id: tile.dataset.tileId as string,
      isSource: tile.dataset.source === 'true',
    }
  }
  return null
}

export default function Tray({
  act,
  state,
  locale,
  onTapTile,
  onSplit,
  onMergeDrop,
  onPlaceDrop,
  onDragChange,
  onNotice,
}: {
  act: ActDef
  state: GameState
  locale: Locale
  onTapTile: (id: string) => void
  onSplit: (id: string) => void
  onMergeDrop: (a: string, b: string) => void
  onPlaceDrop: (tileId: string, hotspotId: string, x: number, y: number) => void
  onDragChange: (char: string | null) => void
  onNotice: (text: string) => void
}) {
  const t = UI[locale]
  const actText = getActText(act, locale)
  const items: TrayItem[] = [
    ...state.sources.map((s) => ({
      id: s.id,
      char: s.char,
      source: true,
      splittable: s.splittable,
      born: false,
      anchor: true,
    })),
    ...state.tiles.map((tile: Tile) => ({
      id: tile.id,
      char: tile.char,
      source: false,
      splittable: act.splits.some((r) => r.char === tile.char),
      born: tile.born,
      anchor: tile.anchor,
    })),
  ]
  const [drag, setDrag] = useState<{ id: string; char: string; x: number; y: number } | null>(null)
  const down = useRef<{
    id: string
    char: string
    source: boolean
    x: number
    y: number
    moved: boolean
  } | null>(null)
  const [guideOn, setGuideOn] = useState(false)
  const splitMie = (state.done[1] ?? []).includes('split_mie')

  useEffect(() => {
    if (act.id !== 1 || splitMie) {
      setGuideOn(false)
      return
    }
    setGuideOn(true)
    const tm = window.setTimeout(() => setGuideOn(false), 10000)
    return () => window.clearTimeout(tm)
  }, [act.id, splitMie])

  useEffect(() => () => clearDropMarks(), [])

  const finish = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = down.current
    down.current = null
    const wasDrag = !!drag
    setDrag(null)
    onDragChange(null)
    clearDropMarks()
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* 已释放 */
    }
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    const dist = Math.hypot(dx, dy)
    if (wasDrag || dist > 7) {
      if (d.source) {
        if (dy > 24) onSplit(d.id)
        else onNotice(t.traySplitHint)
        return
      }
      const target = dropTargetAt(e.clientX, e.clientY)
      if (target?.kind === 'hotspot') {
        onPlaceDrop(d.id, target.id, e.clientX, e.clientY)
        return
      }
      if (target?.kind === 'tile' && target.id !== d.id) {
        if (target.isSource) onNotice(t.traySourceBlocked)
        else onMergeDrop(d.id, target.id)
        return
      }
      return
    }
    if (d.source) onSplit(d.id)
    else onTapTile(d.id)
  }

  return (
    <div className="tray" data-tray>
      <div className="tray-rail" aria-hidden="true">
        <span>{t.trayTitle}</span>
      </div>
      <div className="tray-items">
        {items.map((item, i) => {
          const selected = state.selected === item.id
          return (
            <button
              key={item.id}
              className={`type-tile${item.source ? ' is-source' : ''}${item.born ? ' is-born' : ''}${selected ? ' is-selected' : ''}${drag?.id === item.id ? ' is-dragging' : ''}`}
              style={{ ['--i' as string]: i }}
              data-tile-id={item.id}
              data-tile-char={item.char}
              data-splittable={item.splittable ? 'true' : 'false'}
              data-source={item.source ? 'true' : 'false'}
              data-born={item.born ? 'true' : 'false'}
              data-selected={selected ? 'true' : 'false'}
              aria-label={
                locale === 'en'
                  ? `${item.char} (${glyphEn(item.char)}), ${item.source ? 'tap to split' : 'tap to select'}`
                  : `${item.char}${item.source ? '，可拆' : '，可选'}`
              }
              onPointerDown={(e) => {
                if (e.button !== 0) return
                e.preventDefault()
                down.current = {
                  id: item.id,
                  char: item.char,
                  source: item.source,
                  x: e.clientX,
                  y: e.clientY,
                  moved: false,
                }
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                const d = down.current
                if (!d) return
                const dist = Math.hypot(e.clientX - d.x, e.clientY - d.y)
                if (dist > 7) {
                  const first = !d.moved
                  d.moved = true
                  setDrag({ id: d.id, char: d.char, x: e.clientX, y: e.clientY })
                  if (first) onDragChange(d.source ? null : d.char)
                  clearDropMarks()
                  if (!d.source) {
                    const target = dropTargetAt(e.clientX, e.clientY)
                    if (target?.kind === 'hotspot') {
                      document.querySelector(`[data-hotspot-id="${target.id}"]`)?.classList.add('is-drop')
                    } else if (target?.kind === 'tile' && target.id !== d.id && !target.isSource) {
                      document.querySelector(`[data-tile-id="${target.id}"]`)?.classList.add('is-drop')
                    }
                  }
                } else if (drag) {
                  setDrag({ ...drag, x: e.clientX, y: e.clientY })
                }
              }}
              onPointerUp={finish}
              onPointerCancel={(e) => {
                down.current = null
                setDrag(null)
                onDragChange(null)
                clearDropMarks()
                try {
                  e.currentTarget.releasePointerCapture(e.pointerId)
                } catch {
                  /* noop */
                }
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return
                e.preventDefault()
                e.stopPropagation()
                if (item.source) onSplit(item.id)
                else onTapTile(item.id)
              }}
            >
              <span className="tile-body">
                <span className="tile-glyph">{item.char}</span>
                {item.splittable && <Crack />}
                {item.anchor && item.born && <i className="anchor-pin" title={locale === 'en' ? 'Cross-world anchor' : '跨界锚定'} />}
              </span>
              {locale === 'en' && <span className="tile-gloss">{glyphEn(item.char)}</span>}
              {item.source && guideOn && act.guide?.char === item.char && actText.guideText && (
                <span className="tile-guide" data-guide="true">
                  {actText.guideText}
                </span>
              )}
            </button>
          )
        })}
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
      <div className="tray-note" aria-hidden="true">
        <span>{t.trayNoteLeft}</span>
        <i />
        <span>{t.trayNoteRight}</span>
      </div>
    </div>
  )
}
