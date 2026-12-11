import type { ActDef, Ending } from '../core/types'

const has = (done: string[], s: string) => done.includes(s)

export default function StageLayers({
  act,
  done,
  ending,
}: {
  act: ActDef
  done: string[]
  ending: Ending | null
}) {
  if (act.key === 'cage') {
    return (
      <div className="story-layers" aria-hidden="true">
        {has(done, 'split_shuan') && (
          <div className="bolt-fall" data-fx="bolt-fall">
            <i />
          </div>
        )}
        {has(done, 'inquiry') && (
          <div className="claim-strike" data-fx="claim-strike">
            <svg viewBox="0 0 400 110" preserveAspectRatio="none">
              <path d="M18 78C96 34 208 26 382 20c-82 18-177 38-250 66-30 12-60 14-114 24" />
              <path d="M70 90c82-32 180-44 292-46" />
            </svg>
          </div>
        )}
        {has(done, 'flashEscape') && <div className="gap-light" data-fx="gap-light" />}
      </div>
    )
  }
  if (act.key === 'ferry') {
    return (
      <div className="story-layers" aria-hidden="true">
        <div className={`fog-curtain left${has(done, 'fogClear') ? ' open' : ''}`} />
        <div className={`fog-curtain right${has(done, 'fogClear') ? ' open' : ''}`} />
        {has(done, 'fogClear') && (
          <svg className="cleared-moon" viewBox="0 0 200 200" data-fx="cleared">
            <circle cx="100" cy="100" r="48" fill="none" stroke="currentColor" strokeWidth=".8" />
            <circle cx="100" cy="100" r="38" fill="currentColor" opacity=".06" />
          </svg>
        )}
      </div>
    )
  }
  if (act.key === 'mystery') {
    return (
      <div className="story-layers" aria-hidden="true">
        {has(done, 'eyesOpen') && (
          <svg className="eye-tear" viewBox="0 0 100 160" data-fx="eye-tear">
            <path d="M52 10c-8 28 9 36 0 64-9 28 8 38-1 70" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M52 46c-4 7 5 11 0 18M51 94c-4 6 5 10 0 17" fill="none" stroke="currentColor" strokeWidth=".7" />
          </svg>
        )}
        {has(done, 'letterFound') && <div className="letter-rim" data-fx="letter-rim" />}
      </div>
    )
  }
  if (act.key === 'dawn') {
    return (
      <div className="story-layers" aria-hidden="true">
        {has(done, 'sealBroken') && !ending && (
          <div className="evidence-streams" data-fx="evidence-streams">
            {[0, 1, 2, 3].map((i) => (
              <i key={i} style={{ ['--i' as string]: i }} />
            ))}
          </div>
        )}
        {ending === 'dawn' && <div className="dawn-wash" data-fx="dawn-wash" />}
        {ending === 'abyss' && <div className="abyss-wash" data-fx="abyss-wash" />}
      </div>
    )
  }
  return has(done, 'lampLit') ? (
    <div className="story-layers" aria-hidden="true">
      <div className="lamp-glow" data-fx="lamp-glow" />
    </div>
  ) : null
}
