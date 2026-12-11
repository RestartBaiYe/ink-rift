import type { ActDef, Ending, Locale, Polarity } from '../core/types'
import { getActText } from '../i18n/actsEn'

const has = (done: string[], step: string) => done.includes(step)

function Inscription({ act, done, polarity, locale }: { act: ActDef; done: string[]; polarity: Polarity; locale: Locale }) {
  const ins = act.inscription
  if (!ins) return null
  if (!ins.appearAfter.every((s) => has(done, s))) return null
  if (ins.world !== 'both' && ins.world !== polarity) return null
  const lines = getActText(act, locale).inscription ?? ins.lines
  const vertical = locale === 'zh' && ins.vertical
  return (
    <div
      className={`inscription ${vertical ? 'vertical' : 'horizontal'} ${act.key}`}
      style={{ left: `${ins.x}%`, top: `${ins.y}%` }}
      data-inscription
    >
      {lines.map((line, i) => (
        <span key={line} style={{ animationDelay: `${i * 260}ms` }}>
          {line}
        </span>
      ))}
    </div>
  )
}

function SecretNote({ act, done, polarity, locale }: { act: ActDef; done: string[]; polarity: Polarity; locale: Locale }) {
  const note = act.secretNote
  if (!note) return null
  if (!note.appearAfter.every((s) => has(done, s))) return null
  if (note.world !== 'both' && note.world !== polarity) return null
  const lines = getActText(act, locale).secretNote ?? note.lines
  return (
    <div
      className={`secret-note ${locale === 'zh' && note.vertical ? 'vertical' : ''}`}
      style={{ left: `${note.x}%`, top: `${note.y}%` }}
      data-secret-note
    >
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </div>
  )
}

function Dust({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <div className="fx-dust" aria-hidden="true" data-fx="dust">
      {Array.from({ length: 26 }).map((_, i) => (
        <i
          key={i}
          style={{
            left: `${28 + ((i * 29) % 55)}%`,
            top: `${56 + ((i * 17) % 30)}%`,
            animationDelay: `${(i % 9) * 90}ms`,
            ['--dx' as string]: `${-40 + ((i * 23) % 120)}px`,
            ['--dy' as string]: `${-30 - ((i * 13) % 90)}px`,
          }}
        />
      ))}
    </div>
  )
}

function Embers({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <div className="fx-embers" aria-hidden="true" data-fx="embers">
      {Array.from({ length: 54 }).map((_, i) => (
        <i
          key={i}
          style={{
            left: `${58 + ((i * 13) % 18)}%`,
            top: `${68 + ((i * 7) % 16)}%`,
            animationDelay: `${(i % 13) * 130}ms`,
            ['--drift' as string]: `${-70 + ((i * 37) % 150)}px`,
            ['--rise' as string]: `${-120 - ((i * 31) % 240)}px`,
            ['--sz' as string]: `${1 + (i % 3)}px`,
          }}
        />
      ))}
    </div>
  )
}

function Ripples({ show, letter }: { show: boolean; letter?: boolean }) {
  if (!show) return null
  return (
    <div className={letter ? 'fx-ripples letter' : 'fx-ripples'} aria-hidden="true" data-fx="ripples">
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} style={{ animationDelay: `${i * 340}ms` }} />
      ))}
    </div>
  )
}

function Shards({ show, ending }: { show: boolean; ending: Ending | null }) {
  if (!show) return null
  return (
    <div className={`fx-shards ${ending ?? 'none'}`} aria-hidden="true" data-fx="shards">
      {Array.from({ length: 22 }).map((_, i) => (
        <i
          key={i}
          style={{
            left: `${44 + ((i * 11) % 14)}%`,
            top: `${40 + ((i * 7) % 16)}%`,
            animationDelay: `${(i % 8) * 40}ms`,
            ['--sx' as string]: `${-150 + ((i * 41) % 300)}px`,
            ['--sy' as string]: `${-100 + ((i * 53) % 240)}px`,
            ['--rot' as string]: `${(i * 63) % 360}deg`,
            ['--delay' as string]: `${(i % 8) * 40}ms`,
          }}
        />
      ))}
    </div>
  )
}

function CageBreak({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <div className="fx-cage" aria-hidden="true" data-fx="cage-broken">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          style={{
            left: `${22 + i * 12}%`,
            ['--fall' as string]: `${-30 - ((i * 37) % 90)}px`,
            ['--rot' as string]: `${-18 + ((i * 23) % 36)}deg`,
            animationDelay: `${i * 55}ms`,
          }}
        />
      ))}
    </div>
  )
}

export default function Fx({
  act,
  done,
  polarity,
  ending,
  locale,
}: {
  act: ActDef
  done: string[]
  polarity: Polarity
  ending: Ending | null
  locale: Locale
}) {
  return (
    <div className="fx-layer" aria-hidden="true">
      <Inscription act={act} done={done} polarity={polarity} locale={locale} />
      <SecretNote act={act} done={done} polarity={polarity} locale={locale} />
      <Dust show={act.key === 'dark' && has(done, 'dustClear')} />
      <Embers show={act.key === 'ferry' && has(done, 'shoreFire')} />
      <Ripples
        show={
          (act.key === 'ferry' && has(done, 'boatApproach')) ||
          (act.key === 'mystery' && has(done, 'tear')) ||
          (act.key === 'mystery' && has(done, 'mindBlank'))
        }
        letter={act.key === 'mystery'}
      />
      <Shards show={act.key === 'dawn' && has(done, 'sealBroken')} ending={ending} />
      <CageBreak show={act.key === 'cage' && has(done, 'flashEscape')} />
    </div>
  )
}
