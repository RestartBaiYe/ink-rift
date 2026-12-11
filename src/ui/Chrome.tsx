import * as E from '../core/gameEngine'
import type { ActDef, GameState, Locale, Mode, Polarity } from '../core/types'
import { ACTS, ENDING_COPY } from '../data/acts'
import { ENDING_COPY_EN, getActText } from '../i18n/actsEn'
import { UI } from '../i18n/locale'
import { TwoPoleSeal } from './Art'

const CN = ['一', '二', '三', '四', '五']
const ROMAN = ['I', 'II', 'III', 'IV', 'V']

export function TopBar({
  mode,
  act,
  locale,
  polarity,
  evidenceCount,
  hintLevel,
  muted,
  completed,
  dailySolvedToday,
  onFlip,
  onMenu,
  onEvidence,
  onHint,
  onUndo,
  onSound,
  onGuide,
  onToggleLocale,
  onMode,
}: {
  mode: Mode
  act: ActDef
  locale: Locale
  polarity: Polarity
  evidenceCount: number
  hintLevel: number
  muted: boolean
  completed: boolean[]
  dailySolvedToday: boolean
  onFlip: (e: React.MouseEvent<HTMLButtonElement>) => void
  onMenu: () => void
  onEvidence: () => void
  onHint: () => void
  onUndo: () => void
  onSound: () => void
  onGuide: () => void
  onToggleLocale: () => void
  onMode: (mode: 'daily' | 'case' | 'workshop') => void
}) {
  const t = UI[locale]
  const actText = getActText(act, locale)
  const canFlip = mode === 'case' || mode === 'daily'
  const label =
    mode === 'daily'
      ? t.dailyTitle
      : mode === 'workshop'
        ? t.wsTitle
        : mode === 'finale'
          ? t.finaleKicker
          : actText.title

  return (
    <header className="topbar" data-mode={mode} data-polarity={polarity}>
      <div className="topbar-left">
        <button
          className="two-pole-wrap"
          onClick={onFlip}
          data-testid="two-pole"
          disabled={!canFlip}
          aria-label={t.flipAria}
          title={t.flipTitle}
        >
          <TwoPoleSeal />
        </button>
        <div className="act-mark">
          <div className="act-mark-line">
            <span data-testid="act-title">{label}</span>
            <span className="world-word" data-world-word>
              {polarity === 'ink' ? t.worldInk : t.worldZhu}
            </span>
          </div>
          {mode === 'case' && (
            <div className="act-progress" aria-hidden="true">
              {ACTS.map((a, i) => (
                <i key={a.id} className={completed[i] ? 'on' : act.id === a.id ? 'now' : ''} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="topbar-right">
        <div className="mode-switch" role="group" aria-label="Mode">
          <button
            className={mode === 'daily' ? 'on' : ''}
            onClick={() => onMode('daily')}
            data-mode="daily"
          >
            {t.modeDaily}
            {!dailySolvedToday && <i className="mode-dot" aria-hidden="true" />}
          </button>
          <span>/</span>
          <button
            className={mode === 'case' ? 'on' : ''}
            onClick={() => onMode('case')}
            data-mode="case"
          >
            {t.modeCase}
          </button>
          <span>/</span>
          <button
            className={mode === 'workshop' ? 'on' : ''}
            onClick={() => onMode('workshop')}
            data-mode="workshop"
          >
            {t.modeWorkshop}
          </button>
        </div>

        <nav className="char-controls" aria-label="Controls">
          <button onClick={onMenu} title={t.ctrlMenuTitle} data-control="menu">{t.ctrlMenu}</button>
          <button onClick={onEvidence} title={t.ctrlEvidenceTitle} data-control="evidence" data-count={evidenceCount}>
            {t.ctrlEvidence}
            {evidenceCount > 0 && <i className="ctrl-dot" />}
          </button>
          <button onClick={onHint} title={t.ctrlHintTitle} data-control="hint" data-level={hintLevel} disabled={mode !== 'case'}>
            {t.ctrlHint}
            {hintLevel > 0 && <em className="ctrl-num">{hintLevel}</em>}
          </button>
          <button onClick={onUndo} title={t.ctrlUndoTitle} data-control="undo" disabled={mode !== 'case'}>
            {t.ctrlUndo}
          </button>
          <button onClick={onSound} title={muted ? t.ctrlSoundTitleOff : t.ctrlSoundTitleOn} data-control="sound" data-muted={muted}>
            {muted ? t.ctrlSoundOff : t.ctrlSoundOn}
          </button>
          <button onClick={onGuide} title={t.ctrlGuideTitle} data-control="guide">
            {t.ctrlGuide}
          </button>
          <button
            className="lang-ctrl"
            onClick={onToggleLocale}
            title={locale === 'en' ? '切换中文' : 'Switch to English'}
            data-control="lang"
          >
            {locale === 'en' ? '中' : 'EN'}
          </button>
        </nav>
      </div>
    </header>
  )
}

export function ActCard({
  act,
  locale,
  finale,
  onSkip,
}: {
  act: ActDef | null
  locale: Locale
  finale?: boolean
  onSkip: () => void
}) {
  const t = UI[locale]
  const actText = act ? getActText(act, locale) : null
  const idx = (act?.id ?? 1) - 1
  return (
    <div className="act-card" onClick={onSkip} data-act-card data-finale-card={finale ? 'true' : 'false'}>
      <div className="act-card-inner">
        <div className="act-card-kicker">
          {finale ? t.actCardFinale : locale === 'en' ? `ACT ${ROMAN[idx]}` : `第${CN[idx]}幕`}
        </div>
        <div className="act-card-title">{finale ? t.actCardFinaleTitle : actText?.short}</div>
        <div className="act-card-rule" />
        <div className="act-card-verse">
          {finale ? t.actCardFinaleVerse : actText?.verse}
        </div>
        <div className="act-card-motto">{finale ? t.actCardFinaleMotto : actText?.motto}</div>
      </div>
      <div className="act-card-skip">{t.actCardSkip}</div>
    </div>
  )
}

export function MenuSheet({
  open,
  state,
  locale,
  onClose,
  onDaily,
  onAct,
  onReset,
  onCover,
  onFinale,
}: {
  open: boolean
  state: GameState
  locale: Locale
  onClose: () => void
  onDaily: () => void
  onAct: (index: number) => void
  onReset: () => void
  onCover: () => void
  onFinale: () => void
}) {
  if (!open) return null
  const t = UI[locale]
  return (
    <div className="sheet-scrim" onPointerDown={onClose} data-menu>
      <aside className="menu-sheet" onPointerDown={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <span>{t.menuHead}</span>
          <button onClick={onClose} aria-label={t.menuClose}>{t.menuClose}</button>
        </div>
        <ol className="menu-acts">
          {ACTS.map((a, i) => {
            const done = E.isComplete(state, a)
            const copy = getActText(a, locale)
            return (
              <li key={a.id}>
                <button onClick={() => onAct(i)} disabled={state.mode === 'cover'} data-menu-act={a.id}>
                  <span className="menu-num">{locale === 'en' ? ROMAN[i] : CN[i]}</span>
                  <span className="menu-name">{copy.short}</span>
                  <span className="menu-verse">{copy.verse}</span>
                  <span className={done ? 'menu-dot on' : 'menu-dot'} />
                </button>
              </li>
            )
          })}
        </ol>
        <div className="menu-foot">
          <button onClick={onDaily}>{t.menuDaily}</button>
          <button onClick={onFinale}>{t.menuFinale}</button>
          <button onClick={onReset} disabled={state.mode !== 'case'}>{t.menuReset}</button>
          <button onClick={onCover}>{t.menuCover}</button>
        </div>
        <p className="menu-note">{t.menuNote}</p>
      </aside>
    </div>
  )
}

export function EvidenceSheet({
  open,
  state,
  locale,
  onClose,
}: {
  open: boolean
  state: GameState
  locale: Locale
  onClose: () => void
}) {
  if (!open) return null
  const t = UI[locale]
  const endingDict = locale === 'en' ? ENDING_COPY_EN : ENDING_COPY
  return (
    <div className="sheet-scrim" onPointerDown={onClose} data-evidence-sheet>
      <aside className="evidence-sheet" onPointerDown={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <span>{t.evidenceHead}</span>
          <button onClick={onClose} aria-label={t.menuClose}>{t.menuClose}</button>
        </div>
        <div className="evidence-list">
          {ACTS.map((a) => {
            const held = state.evidence.includes(a.evidence.id)
            const copy = getActText(a, locale)
            return (
              <article key={a.id} className={held ? 'evidence-row held' : 'evidence-row'} data-evidence-id={a.evidence.id}>
                <div className="evidence-glyph">
                  {held ? a.evidence.glyph : t.evidenceEmptyGlyph}
                </div>
                <div>
                  <h4>{held ? copy.evidence.name : t.evidenceEmptyTitle}</h4>
                  <p>{held ? copy.evidence.deduction : t.evidencePending(locale === 'en' ? ROMAN[a.id - 1] : CN[a.id - 1])}</p>
                </div>
                <span className="evidence-act">{locale === 'en' ? ROMAN[a.id - 1] : CN[a.id - 1]}</span>
              </article>
            )
          })}
        </div>
        <p className="evidence-foot">
          {state.ending ? t.evidenceFootDone(endingDict[state.ending].title) : t.evidenceFootPending}
        </p>
      </aside>
    </div>
  )
}

export function GuideSheet({
  open,
  locale,
  onClose,
}: {
  open: boolean
  locale: Locale
  onClose: () => void
}) {
  if (!open) return null
  const t = UI[locale]
  return (
    <div className="sheet-scrim" onPointerDown={onClose} data-guide-sheet>
      <aside className="guide-sheet" onPointerDown={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <span>{t.guideTitle}</span>
          <button onClick={onClose} aria-label={t.menuClose}>{t.menuClose}</button>
        </div>
        <p className="guide-intro">{t.guideIntro}</p>
        <div className="guide-cards">
          <div className="guide-card">
            <div className="guide-demo">
              <span className="gd-tile is-crack">灭</span>
              <i>→</i>
              <span className="gd-tile">一</span>
              <em>+</em>
              <span className="gd-tile">火</span>
            </div>
            <div>
              <h4>{t.guideStep1Title}</h4>
              <p>{t.guideStep1Body}</p>
            </div>
          </div>
          <div className="guide-card">
            <div className="guide-demo">
              <span className="gd-tile">日</span>
              <em>+</em>
              <span className="gd-tile">月</span>
              <i>→</i>
              <span className="gd-tile is-gold">明</span>
            </div>
            <div>
              <h4>{t.guideStep2Title}</h4>
              <p>{t.guideStep2Body}</p>
            </div>
          </div>
          <div className="guide-card">
            <div className="guide-demo">
              <span className="gd-tile">墨</span>
              <i>⇄</i>
              <span className="gd-tile is-zhu">朱</span>
            </div>
            <div>
              <h4>{t.guideStep3Title}</h4>
              <p>{t.guideStep3Body}</p>
            </div>
          </div>
        </div>
        <div className="guide-keys">
          <span>{t.guideKeysTitle}</span>
          <p>{t.guideKeys}</p>
        </div>
        <button className="guide-close-btn" onClick={onClose}>{t.guideClose}</button>
      </aside>
    </div>
  )
}

export function Notice({ text }: { text: string | null }) {
  return (
    <div className={text ? 'notice show' : 'notice'} aria-live="polite" data-notice={text ?? ''}>
      {text}
    </div>
  )
}

export function HintLine({ level, act, locale }: { level: number; act: ActDef; locale: Locale }) {
  if (level <= 0) return null
  const t = UI[locale]
  const copy = getActText(act, locale)
  return (
    <div className="hint-line" data-hint={level}>
      <span className="hint-mark">{t.hintMark}</span>
      <p>{copy.hints[Math.min(level, 3) - 1]}</p>
    </div>
  )
}
