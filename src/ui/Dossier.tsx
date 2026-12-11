import type { ActDef, Locale, Polarity } from '../core/types'
import { getActText } from '../i18n/actsEn'
import { UI } from '../i18n/locale'

function Marked({ text }: { text: string }) {
  const parts = text.split(/(【[^】]+】)/g).filter(Boolean)
  return (
    <>
      {parts.map((part, i) => {
        const m = /^【(.+)】$/.exec(part)
        if (m) {
          return (
            <em className="doc-mark" key={`${part}-${i}`}>
              {m[1]}
            </em>
          )
        }
        return <span key={`${part}-${i}`}>{part}</span>
      })}
    </>
  )
}

function Sheet({
  act,
  world,
  active,
  locale,
}: {
  act: ActDef
  world: Polarity
  active: boolean
  locale: Locale
}) {
  const t = UI[locale]
  const copy = getActText(act, locale)
  const text = world === 'ink' ? copy.inkText : copy.zhuText
  const verse = locale === 'en' ? copy.verse.split(', ') : copy.verse.split('，')
  return (
    <div className={`dossier-sheet ${world}`} data-sheet-world={world} aria-hidden={!active}>
      <div className="dossier-verse">
        {verse.map((line) => (
          <span key={line}>{line}</span>
        ))}
        <i>{copy.motto}</i>
      </div>
      <div className="dossier-main">
        <div className="dossier-meta">
          <span>{world === 'ink' ? t.dossierInkMeta : t.dossierZhuMeta}</span>
          <i />
          <span>{world === 'ink' ? t.worldInkLong : t.worldZhuLong}</span>
        </div>
        <p className="dossier-text">
          <Marked text={text} />
        </p>
      </div>
      <div className="dossier-seal" aria-hidden="true">
        {world === 'ink' ? t.dossierInkSeal : t.dossierZhuSeal}
      </div>
    </div>
  )
}

export default function Dossier({
  act,
  polarity,
  locale,
}: {
  act: ActDef
  polarity: Polarity
  locale: Locale
}) {
  return (
    <section className="dossier" data-doc-world={polarity} aria-label={locale === 'en' ? 'Twin-World Dossier' : '双界文书'}>
      <div className={polarity === 'ink' ? 'dossier-fold ink on' : 'dossier-fold ink'}>
        <Sheet act={act} world="ink" active={polarity === 'ink'} locale={locale} />
      </div>
      <div className={polarity === 'zhu' ? 'dossier-fold zhu on' : 'dossier-fold zhu'}>
        <Sheet act={act} world="zhu" active={polarity === 'zhu'} locale={locale} />
      </div>
    </section>
  )
}
