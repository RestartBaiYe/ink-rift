import * as E from './core/gameEngine'
import { ACTS } from './data/acts'
import { useJourney } from './app/useJourney'
import { UI } from './i18n/locale'
import Cover from './ui/Cover'
import DailyRift from './ui/DailyRift'
import { ActCard, EvidenceSheet, GuideSheet, HintLine, MenuSheet, Notice, TopBar } from './ui/Chrome'
import GameStage from './ui/GameStage'
import Finale from './ui/Finale'
import Workshop from './ui/Workshop'

export default function App() {
  const j = useJourney()
  const {
    state, locale, phase, target, flip, act, complete, completed,
    showContinue, notice, muted, dailySolvedToday,
  } = j

  return (
    <div
      className="app"
      data-mode={state.mode}
      data-locale={locale}
      data-polarity={state.polarity}
      data-phase={phase}
      data-act={state.actIndex + 1}
      style={{ ['--fx' as string]: `${flip.x}px`, ['--fy' as string]: `${flip.y}px` }}
    >
      {state.mode !== 'cover' && phase !== 'card' && (
        <TopBar
          mode={state.mode}
          act={act}
          locale={locale}
          polarity={state.polarity}
          evidenceCount={state.evidence.length}
          hintLevel={state.hintLevel}
          muted={muted}
          completed={completed}
          dailySolvedToday={dailySolvedToday}
          onFlip={(e) => {
            if (state.mode !== 'case' && state.mode !== 'daily') return
            j.flipWorld({ x: e.clientX, y: e.clientY })
          }}
          onMenu={() => j.setMenuOpen(true)}
          onEvidence={() => j.setEvidenceOpen(true)}
          onHint={j.onHint}
          onUndo={j.onUndo}
          onSound={() => j.setMuted(!muted)}
          onGuide={() => j.setGuideOpen(true)}
          onToggleLocale={j.toggleLocale}
          onMode={j.onMode}
        />
      )}

      {phase === 'card' && (
        <ActCard
          act={target?.kind === 'act' ? ACTS[target.index] : null}
          locale={locale}
          finale={target?.kind === 'finale'}
          onSkip={j.commitTarget}
        />
      )}

      {phase !== 'card' && state.mode === 'cover' && (
        <Cover
          locale={locale}
          hasSavedStory={state.actEnteredAt > 0}
          dailySolvedToday={dailySolvedToday}
          onDaily={j.onOpenDaily}
          onStart={j.onStart}
          onWorkshop={() => j.onMode('workshop')}
          onGuide={() => j.setGuideOpen(true)}
          onToggleLocale={j.toggleLocale}
        />
      )}

      {phase !== 'card' && state.mode === 'daily' && (
        <DailyRift
          locale={locale}
          polarity={state.polarity}
          onFlipWorld={j.flipWorld}
          onNotice={j.notify}
          onGoStory={j.onStart}
          onGoWorkshop={() => j.onMode('workshop')}
          onDailySolvedChange={j.setDailySolvedToday}
        />
      )}

      {phase !== 'card' && state.mode === 'case' && (
        <GameStage
          state={state}
          act={act}
          locale={locale}
          phase={phase === 'exit' ? 'exit' : phase === 'enter' ? 'enter' : 'idle'}
          complete={complete}
          showContinue={showContinue}
          onSelect={j.onSelect}
          onSplit={j.onSplit}
          onMerge={j.onMerge}
          onPlace={j.onPlace}
          onNotice={j.notify}
          onContinue={j.onContinue}
        />
      )}

      {phase !== 'card' && state.mode === 'workshop' && (
        <Workshop
          locale={locale}
          onClose={j.closeWorkshop}
          onDaily={j.onOpenDaily}
          onMenu={() => j.setMenuOpen(true)}
        />
      )}

      {phase !== 'card' && state.mode === 'finale' && (
        <Finale
          state={state}
          locale={locale}
          onBack={() => j.setState({ ...state, mode: 'case' })}
          onAct5={() => j.travel({ kind: 'act', index: 4 })}
          onDaily={j.onOpenDaily}
          onWorkshop={() => j.setState(E.openWorkshop(state))}
          onRestart={j.onRestart}
        />
      )}

      <Notice text={notice} />
      {state.mode === 'case' && phase === 'idle' && state.hintLevel > 0 && (
        <HintLine level={state.hintLevel} act={act} locale={locale} />
      )}
      <MenuSheet
        open={j.menuOpen}
        state={state}
        locale={locale}
        onClose={() => j.setMenuOpen(false)}
        onDaily={j.onOpenDaily}
        onAct={(i) => j.travel({ kind: 'act', index: i })}
        onReset={() => {
          if (state.mode !== 'case') return
          j.setMenuOpen(false)
          j.setState(E.resetAct(state))
          j.setShowContinue(false)
          j.notify(UI[locale].noticeActReset)
        }}
        onCover={() => {
          j.setMenuOpen(false)
          j.setState(E.toCover(state))
          j.setPhase('idle')
          j.setShowContinue(false)
        }}
        onFinale={() => j.travel({ kind: 'finale' })}
      />
      <EvidenceSheet
        open={j.evidenceOpen}
        state={state}
        locale={locale}
        onClose={() => j.setEvidenceOpen(false)}
      />
      <GuideSheet
        open={j.guideOpen}
        locale={locale}
        onClose={() => j.setGuideOpen(false)}
      />
    </div>
  )
}
