import type { ActDef, GameState, Locale } from '../core/types'
import { getActText } from '../i18n/actsEn'

export default function Hotspots({
  act,
  state,
  locale,
  onPlace,
  onNotice,
  dragChar,
}: {
  act: ActDef
  state: GameState
  locale: Locale
  onPlace: (tileId: string, hotspotId: string, origin: { x: number; y: number }) => void
  onNotice: (text: string) => void
  dragChar: string | null
}) {
  const done = state.done[act.id] ?? []
  const selected = state.tiles.find((t) => t.id === state.selected) ?? null
  const activeChar = selected?.char ?? dragChar
  const actText = getActText(act, locale)
  return (
    <div className="hotspot-layer">
      {act.hotspots.map((h) => {
        if (done.includes(h.step)) return null
        if (h.requiresStep && !done.includes(h.requiresStep)) return null
        const offWorld = h.world !== 'both' && h.world !== state.polarity
        const resonant = offWorld && !!activeChar && h.accepts.includes(activeChar)
        const active = !!activeChar && h.accepts.includes(activeChar)
        const copy = actText.hotspots[h.id] ?? { label: h.label, hint: h.hint }
        if (offWorld && !resonant) {
          return (
            <div
              key={h.id}
              className="hotspot off-world"
              data-hotspot-id={h.id}
              data-world={h.world}
              data-hidden="true"
              data-active="false"
              aria-hidden="true"
              style={{
                left: `${h.x}%`,
                top: `${h.y}%`,
                width: `${h.w}%`,
                height: `${h.h}%`,
              }}
            />
          )
        }
        return (
          <button
            key={h.id}
            className={`hotspot${h.round ? ' is-round' : ' is-rect'}${active ? ' is-active' : ''}${resonant ? ' is-resonant' : ''}${h.optional ? ' is-optional' : ''}`}
            style={{
              left: `${h.x}%`,
              top: `${h.y}%`,
              width: `${h.w}%`,
              height: `${h.h}%`,
            }}
            data-hotspot-id={h.id}
            data-world={h.world}
            data-hidden="false"
            data-active={active ? 'true' : 'false'}
            data-resonant={resonant ? 'true' : 'false'}
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect()
              const origin = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
              if (state.selected) {
                onPlace(state.selected, h.id, origin)
              } else {
                onNotice(`${copy.label} · ${copy.hint}`)
              }
            }}
            aria-label={`${copy.label}, ${copy.hint}`}
          >
            <span className="hotspot-mark" aria-hidden="true">
              <i />
            </span>
            <span className="hotspot-label">
              <b>{copy.label}</b>
              <em>{copy.hint}</em>
            </span>
          </button>
        )
      })}
    </div>
  )
}
