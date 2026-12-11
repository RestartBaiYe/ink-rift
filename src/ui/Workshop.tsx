import { useEffect, useMemo, useRef, useState } from 'react'
import { soundEngine } from '../audio/soundEngine'
import type { Locale } from '../core/types'
import {
  ANIM_LABEL, RECIPES, ROOTS, TOTAL_RECIPES, findRecipe, loadCodex, saveCodex,
} from '../data/words'
import { ANIM_LABEL_EN, glyphEn, glyphNote } from '../i18n/glyphs'
import { UI } from '../i18n/locale'

export default function Workshop({
  locale,
  onClose,
  onDaily,
  onMenu,
}: {
  locale: Locale
  onClose: () => void
  onDaily: () => void
  onMenu: () => void
}) {
  const t = UI[locale]
  const [slotA, setSlotA] = useState<string | null>(null)
  const [slotB, setSlotB] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [last, setLast] = useState<string | null>(null)
  const [codex, setCodex] = useState<string[]>(() => loadCodex())
  const [codexOpen, setCodexOpen] = useState(false)
  const [shake, setShake] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [bloom, setBloom] = useState<{ char: string; anim: string } | null>(null)
  const shakeTimer = useRef<number | null>(null)

  const set = useMemo(() => new Set(codex), [codex])

  useEffect(() => {
    saveCodex(codex)
  }, [codex])

  useEffect(() => {
    if (!bloom) return
    const tm = window.setTimeout(() => setBloom(null), 1500)
    return () => window.clearTimeout(tm)
  }, [bloom])

  useEffect(() => {
    return () => {
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!codexOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCodexOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [codexOpen])

  const triggerShake = () => {
    setShake(false)
    if (shakeTimer.current) window.clearTimeout(shakeTimer.current)
    window.requestAnimationFrame(() => {
      setShake(true)
      shakeTimer.current = window.setTimeout(() => setShake(false), 380)
    })
  }

  const tryMerge = (a: string, b: string) => {
    const recipe = findRecipe(a, b)
    if (!recipe) {
      triggerShake()
      setMsg(t.wsBadMerge)
      setSlotA(null)
      setSlotB(null)
      soundEngine.cue('ui')
      return
    }
    setMsg(null)
    setResult(recipe.result)
    setLast(recipe.result)
    setCodex((prev) => (prev.includes(recipe.result) ? prev : [...prev, recipe.result]))
    setBloom({
      char: recipe.result,
      anim: locale === 'en' ? `${glyphEn(recipe.result)} · ${ANIM_LABEL_EN[recipe.anim]}` : ANIM_LABEL[recipe.anim],
    })
    setSlotA(null)
    setSlotB(null)
    soundEngine.cue('merge')
  }

  const pick = (char: string) => {
    setMsg(null)
    soundEngine.cue('pick')
    if (!slotA) { setSlotA(char); return }
    if (!slotB) {
      setSlotB(char)
      tryMerge(slotA, char)
      return
    }
    setSlotA(char)
    setSlotB(null)
  }

  const useResult = () => {
    if (!result) return
    setMsg(null)
    soundEngine.cue('pick')
    // Fix: if slotA is already occupied, chain-merge slotA + result instead of wiping slotA!
    if (slotA && !slotB) {
      setSlotB(result)
      tryMerge(slotA, result)
      return
    }
    setSlotA(result)
    setSlotB(null)
  }

  const lastRecipe = last ? RECIPES.find((r) => r.result === last) : null

  return (
    <main className="workshop" data-workshop>
      <div className="ws-grain" aria-hidden="true" />

      <header className="ws-head">
        <div>
          <span className="ws-kicker">{t.wsKicker}</span>
          <h1>{t.wsTitle}</h1>
        </div>
        <div className="ws-head-actions">
          <button onClick={onDaily}>{t.wsDaily}</button>
          <button onClick={onMenu}>{t.ctrlMenu}</button>
          <button onClick={onClose}>{t.wsBack}</button>
        </div>
      </header>

      <section className="ws-left">
        <p className="ws-poem">{t.wsPoem1}<br />{t.wsPoem2}</p>
        <p className="ws-sub">{t.wsSub}</p>
        <div className="ws-count" data-codex-count={codex.length}>
          <b>{String(codex.length).padStart(2, '0')}</b>
          <span>/ {TOTAL_RECIPES} {t.wsCollected}</span>
        </div>
        <button className="ws-codex-btn" onClick={() => setCodexOpen(true)} data-codex-open>
          {t.wsCodexBtn}
          <i />
        </button>
      </section>

      <section className={`ws-table${shake ? ' is-shake' : ''}`} data-merge-try={slotA && slotB ? 'true' : 'false'}>
        <div className="ws-slots">
          <button
            type="button"
            className={`ws-slot${slotA ? ' filled' : ''}`}
            data-slot="a"
            onClick={() => setSlotA(null)}
            aria-label={t.wsSlotA}
          >
            <span>{slotA ?? (locale === 'en' ? 'A' : '甲')}</span>
            <em>{slotA && locale === 'en' ? glyphEn(slotA) : t.wsSlotA}</em>
          </button>
          <span className="ws-plus">+</span>
          <button
            type="button"
            className={`ws-slot${slotB ? ' filled' : ''}`}
            data-slot="b"
            onClick={() => setSlotB(null)}
            aria-label={t.wsSlotB}
          >
            <span>{slotB ?? (locale === 'en' ? 'B' : '乙')}</span>
            <em>{slotB && locale === 'en' ? glyphEn(slotB) : t.wsSlotB}</em>
          </button>
          <span className="ws-plus">=</span>
          <button
            type="button"
            className={`ws-result${result ? ' filled' : ''}`}
            onClick={useResult}
            data-result-char={result ?? ''}
            title={result ? t.wsResultReady : ''}
          >
            <span>{result ?? (locale === 'en' ? '?' : '成')}</span>
            <em>{result ? (locale === 'en' ? glyphEn(result) : t.wsResultReady) : t.wsResultWait}</em>
          </button>
        </div>
        <div className={msg ? 'ws-tip is-warn' : 'ws-tip'}>
          {msg ?? (slotA
            ? t.wsTipPicked(locale === 'en' ? `${slotA} ${glyphEn(slotA)}` : slotA)
            : t.wsTipStart)}
        </div>

        <div className="ws-roots" aria-label={t.wsKicker}>
          {ROOTS.map((r) => (
            <button key={r.char} className="ws-root" onClick={() => pick(r.char)} data-root={r.char}>
              <span>{r.char}</span>
              {locale === 'en'
                ? <em>{glyphEn(r.char)}</em>
                : r.label !== r.char && <em>{r.label}</em>}
            </button>
          ))}
        </div>
        <div className="ws-recipe-hint">
          <span>{t.wsExampleMark}</span>
          <p>{t.wsExampleText}</p>
        </div>
      </section>

      <section className="ws-recent" aria-label={t.wsRecentLabel}>
        <span className="ws-recent-label">{t.wsRecentLabel}</span>
        {last && lastRecipe ? (
          <div className="ws-last">
            <b>{last}</b>
            {locale === 'en' && <i className="ws-last-en">{glyphEn(last)}</i>}
            <span>{glyphNote(last, locale, lastRecipe.note)}</span>
          </div>
        ) : (
          <div className="ws-last empty"><b>·</b><span>{t.wsRecentEmpty}</span></div>
        )}
      </section>

      {bloom && (
        <div className="ws-bloom" data-bloom={bloom.char} aria-hidden="true">
          <div className="ws-bloom-ink" />
          <span>{bloom.char}</span>
          <em>{bloom.anim}</em>
        </div>
      )}

      {codexOpen && (
        <div className="ws-codex-scrim" onPointerDown={() => setCodexOpen(false)} data-codex>
          <aside className="ws-codex" onPointerDown={(e) => e.stopPropagation()}>
            <div className="ws-codex-head">
              <div>
                <span>{t.wsCodexTitle}</span>
                <b>{codex.length} / {TOTAL_RECIPES}</b>
              </div>
              <button onClick={() => setCodexOpen(false)}>{t.menuClose}</button>
            </div>
            <div className="ws-codex-list">
              {RECIPES.map((r) => {
                const known = set.has(r.result)
                return (
                  <article
                    key={r.result}
                    className={known ? 'ws-entry on' : 'ws-entry'}
                    data-codex-entry={r.result}
                  >
                    <div className="ws-entry-glyph">{known ? r.result : '？'}</div>
                    <div>
                      <h4>
                        {r.a}{locale === 'en' ? ` (${glyphEn(r.a)})` : ''} <i>+</i> {r.b}{locale === 'en' ? ` (${glyphEn(r.b)})` : ''} <i>=</i> {known ? `${r.result}${locale === 'en' ? ` ${glyphEn(r.result)}` : ''}` : '？'}
                      </h4>
                      <p>{known ? glyphNote(r.result, locale, r.note) : t.wsCodexLocked}</p>
                    </div>
                  </article>
                )
              })}
            </div>
          </aside>
        </div>
      )}
    </main>
  )
}
