import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Locale } from '../core/types'
import { dailyNumberForDate, dateKeyFromDate } from '../core/dailyEngine'
import { UI } from '../i18n/locale'

function WoodcutRiver() {
  return (
    <svg className="cover-woodcut" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
          <path d="M0 0v9" stroke="#8c1d18" strokeOpacity=".13" strokeWidth=".7" />
        </pattern>
        <radialGradient id="sunG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8c1d18" stopOpacity=".92" />
          <stop offset="72%" stopColor="#8c1d18" stopOpacity=".78" />
          <stop offset="100%" stopColor="#8c1d18" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1280" height="800" fill="#efe9dd" />
      <rect width="1280" height="800" fill="url(#hatch)" />
      <circle cx="880" cy="250" r="92" fill="url(#sunG)" />
      <circle cx="880" cy="250" r="60" fill="none" stroke="#8c1d18" strokeOpacity=".5" />
      <g stroke="#0c0e12" fill="none" strokeLinecap="round">
        <path d="M0 510c90-30 150 20 230-6s150-44 240-12 170 30 260 0 190-30 290 8 200 16 260-6" strokeOpacity=".34" />
        <path d="M0 548c100-20 170 24 260 2s160-30 250-4 150 22 260-2 190-22 290 6 160 12 220 0" strokeOpacity=".26" />
        <path d="M0 590c120-16 180 18 280 2s170-24 260 0 180 18 290-8 200-12 300 12 110 10 150 4" strokeOpacity=".4" />
        <path d="M0 642c130-12 200 14 300 0s180-18 270 0 200 12 300-10 210-10 300 12 70 8 110 4" strokeOpacity=".2" />
      </g>
      <g fill="#0c0e12" transform="translate(520 78)">
        <path d="M430 522c42-8 84-8 120 0 18 4 30 10 36 16-56 8-120 8-176 0 6-6 12-12 20-16Z" opacity=".72" />
        <path d="M446 520v-46h6v46zM540 520v-46h6v46z" opacity=".7" />
        <path d="M454 474h86l-12-16h-62z" opacity=".65" />
        <circle cx="500" cy="488" r="5" fill="#d4a252" />
      </g>
      <g stroke="#8c1d18" fill="none">
        <path d="M115 90h250v250H115z" strokeOpacity=".28" />
        <path d="M135 110h210v210H135z" strokeOpacity=".16" />
        <path d="M240 130v170M260 130v170" strokeOpacity=".55" strokeWidth="2" />
        <path d="M250 168c-14-12-24-12-34-4M250 202c14-14 26-12 36-5M250 238c-12-10-22-10-32-3" strokeOpacity=".45" />
      </g>
      <g opacity=".4" stroke="#0c0e12" fill="none">
        <path d="M0 330c80-38 170-20 240-44s150-52 230-22 130 40 220 18 170-34 260-10 190 30 330-6" />
        <path d="M0 372c94-28 150-10 220-30s170-36 250-12 150 26 230 8 160-22 250-2 190 22 330-8" />
        <path d="M0 406c110-20 160-4 250-22s180-24 260-4 160 12 240 0 150-12 240 6 200 10 290-10" />
      </g>
      <g fill="#8c1d18">
        <path d="M1050 96h92v92h-92z" opacity=".12" />
        <path d="M1070 116h52v52h-52z" fill="none" stroke="#8c1d18" strokeOpacity=".6" />
        <path d="M1096 124v36M1082 142h28" stroke="#8c1d18" strokeOpacity=".65" strokeWidth="2" />
      </g>
      <rect x="0.5" y="0.5" width="1279" height="799" fill="none" stroke="#0c0e12" strokeOpacity=".2" />
    </svg>
  )
}

export default function Cover({
  locale,
  hasSavedStory,
  dailySolvedToday,
  onDaily,
  onStart,
  onWorkshop,
  onGuide,
  onToggleLocale,
}: {
  locale: Locale
  hasSavedStory: boolean
  dailySolvedToday: boolean
  onDaily: () => void
  onStart: () => void
  onWorkshop: () => void
  onGuide: () => void
  onToggleLocale: () => void
}) {
  const t = UI[locale]
  const dailyNum = useMemo(() => Math.max(1, dailyNumberForDate(dateKeyFromDate(new Date()))), [])
  const [split, setSplit] = useState(52)
  const [dragging, setDragging] = useState(false)
  const [videoOk, setVideoOk] = useState(true)
  const handleRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const media = (file: string) => `${import.meta.env.BASE_URL}media/cinema/${file}`
  const coverVideo = media('cover_river.mp4')
  const coverPoster = media('cover_river.webp')

  const move = useCallback((clientX: number) => {
    const box = fieldRef.current?.getBoundingClientRect()
    if (!box) return
    const next = ((clientX - box.left) / box.width) * 100
    setSplit(Math.max(16, Math.min(86, next)))
  }, [])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const p = v.play()
    if (p) void p.catch(() => {})
  }, [videoOk])

  useEffect(() => {
    if (!dragging) return
    const onMove = (e: PointerEvent) => move(e.clientX)
    const onUp = () => setDragging(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [dragging, move])

  return (
    <main
      className="cover"
      data-testid="cover"
      style={{ ['--split' as string]: `${split}%` }}
      ref={fieldRef}
    >
      <div className="cover-ink-layer">
        {videoOk ? (
          <video
            className="cover-video"
            ref={videoRef}
            src={coverVideo}
            poster={coverPoster}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onError={() => setVideoOk(false)}
            data-cover-video
          />
        ) : (
          <img className="cover-video" src={coverPoster} alt="" />
        )}
        <div className="cover-ink-grade" />
      </div>

      <div className="cover-zhu-layer" aria-hidden="true">
        <div
          className="cover-zhu-still"
          style={{ backgroundImage: `url("${coverPoster}")` }}
        />
        <WoodcutRiver />
        <div className="cover-paper" />
      </div>

      <div className="cover-titles" aria-hidden="true">
        <div className="cover-title-clip ink-side">
          <div className="cover-title">
            <span>墨</span>
            <span>隙</span>
            {locale === 'en' && <em className="cover-en-sub">INK RIFT</em>}
          </div>
        </div>
        <div className="cover-title-clip zhu-side">
          <div className="cover-title">
            <span>墨</span>
            <span>隙</span>
            {locale === 'en' && <em className="cover-en-sub">INK RIFT</em>}
          </div>
        </div>
      </div>

      <div
        className={`cover-divider ${dragging ? 'is-drag' : ''}`}
        ref={handleRef}
        role="slider"
        aria-label={t.coverDividerLabel}
        aria-valuemin={16}
        aria-valuemax={86}
        aria-valuenow={Math.round(split)}
        tabIndex={0}
        data-cover-divider
        data-split={Math.round(split)}
        onPointerDown={(e) => {
          e.preventDefault()
          setDragging(true)
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e.clientX)
        }}
        onPointerMove={(e) => {
          if (!dragging) return
          e.preventDefault()
          move(e.clientX)
        }}
        onPointerUp={() => setDragging(false)}
        onDoubleClick={() => setSplit(52)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setSplit((v) => Math.max(16, v - 3))
          if (e.key === 'ArrowRight') setSplit((v) => Math.min(86, v + 3))
        }}
      >
        <i className="divider-line" />
        <span className="divider-grip">
          <i />
          <i />
        </span>
        <span className="divider-hint">{t.coverDividerHint}</span>
      </div>

      <header className="cover-head">
        <span className="cover-kicker">{t.coverKicker}</span>
        <div className="cover-head-right">
          <span className="cover-sub">{t.coverSub}</span>
          <button
            className="cover-lang-btn"
            onClick={onToggleLocale}
            data-lang-toggle
            aria-label={locale === 'en' ? 'Switch to Chinese' : 'Switch to English'}
          >
            {locale === 'en' ? '中文' : 'EN'}
          </button>
        </div>
      </header>

      <section className="cover-copy">
        <div className="cover-lines">
          {t.coverLines.map((line, i) => (
            <p key={line} style={{ animationDelay: `${500 + i * 160}ms` }}>
              {line}
            </p>
          ))}
        </div>
        <div className="cover-actions">
          <button className="action-primary is-daily" onClick={onDaily} data-cover-daily>
            <span className="action-seal">日</span>
            <span className="action-label">
              {t.coverDailyCta}
              <em className="action-badge">
                #{dailyNum} {dailySolvedToday ? `· ${t.coverDailyDone}` : ''}
              </em>
            </span>
          </button>
          <button className="action-primary" onClick={onStart} data-start>
            <span className="action-seal">啟</span>
            <span>{hasSavedStory ? t.coverStoryResume : t.coverStoryCta}</span>
          </button>
        </div>
        <div className="cover-quiet-row">
          <button className="action-quiet" onClick={onWorkshop} data-cover-workshop>
            {t.coverWorkshop}
          </button>
          <span className="quiet-sep" aria-hidden="true">·</span>
          <button className="action-quiet" onClick={onGuide} data-cover-guide>
            {t.coverGuide}
          </button>
        </div>
      </section>

      <footer className="cover-foot">
        <span>{t.coverFootLeft}</span>
        <span className="foot-rule" />
        <span>{t.coverFootRight}</span>
      </footer>
    </main>
  )
}
