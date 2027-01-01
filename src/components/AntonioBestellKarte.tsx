import { useEffect, useState } from 'react'
import { antonioGerichtZeile, type AntonioKartenBlock } from '../config/ristoranteAntonio'
import AntonioKarteSprung from './AntonioKarteSprung'
import { antonioGerichtSchluessel } from '../utils/antonioBestellung'
import { antonioKarteGruppeKlemmen, antonioKarteSprungName } from '../utils/antonioKarteSprung'

/** Bestellen: eine Gerichtegruppe nach der anderen, nicht die ganze Karte auf einmal. */
export default function AntonioBestellKarte({
  karte,
  anzahlVon,
  setzen,
  sprungLabel,
  ankerId,
}: {
  karte: readonly AntonioKartenBlock[]
  anzahlVon: (schluessel: string) => number
  setzen: (gericht: { nr: string; name: string; preis: string }, anzahl: number) => void
  sprungLabel: string
  ankerId: string
}) {
  const [gruppe, setGruppe] = useState(0)
  const index = antonioKarteGruppeKlemmen(gruppe, karte.length)
  const block = karte[index]
  const vorher = index > 0 ? karte[index - 1] : null
  const nachher = index < karte.length - 1 ? karte[index + 1] : null

  useEffect(() => {
    setGruppe((alt) => antonioKarteGruppeKlemmen(alt, karte.length))
  }, [karte.length])

  function zeigen(neu: number) {
    setGruppe(antonioKarteGruppeKlemmen(neu, karte.length))
    window.requestAnimationFrame(() => {
      document.getElementById(ankerId)?.scrollIntoView({ block: 'start' })
    })
  }

  if (!block) return null

  return (
    <div className="antonio-bestell-karte" id={ankerId}>
      <style>{`
        .antonio-bestell-karte { scroll-margin-top: 3.4rem; min-width: 0; max-width: 100%; }
        .antonio-bestell-karte .antonio-karte-sprung-huelle {
          position: sticky;
          top: env(safe-area-inset-top, 0px);
          z-index: 6;
          background: #fffaf4;
          min-width: 0;
          max-width: 100%;
        }
        .antonio-bestell-karte .antonio-karte-sprung { max-width: 100%; }
        .antonio-bestell-zeile { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.6rem; align-items: center; padding: 0.55rem 0; border-bottom: 1px solid #eadfd2; }
        .antonio-bestell-zeile > div { min-width: 0; }
        .antonio-bestell-zeile strong { display: block; font-size: 1.02rem; overflow-wrap: anywhere; }
        .antonio-bestell-zeile span { color: #5c5650; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.88rem; overflow-wrap: anywhere; }
        .antonio-bestell-menge { display: flex; align-items: center; gap: 0.35rem; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-bestell-menge button { width: 2.1rem; height: 2.1rem; border: 0; border-radius: 999px; background: #c45c26; color: #fff; font-weight: 700; cursor: pointer; }
        .antonio-bestell-menge button.leer { background: #efe6db; color: #1a120e; }
        .antonio-bestell-blaettern {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
          margin-top: 0.9rem;
        }
        .antonio-bestell-blaettern button {
          min-height: 44px;
          border: 0;
          border-radius: 12px;
          background: #efe6db;
          color: #1a120e;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
          cursor: pointer;
          padding: 0.55rem 0.6rem;
        }
        .antonio-bestell-blaettern button:disabled {
          opacity: 0.4;
          cursor: default;
        }
        .antonio-bestell-stand {
          margin: 0.15rem 0 0;
          color: #5c5650;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.82rem;
        }
      `}</style>
      <AntonioKarteSprung
        label={sprungLabel}
        aktiv={`#gruppe-${index}`}
        onWahl={(href) => {
          const n = Number(href.replace('#gruppe-', ''))
          if (Number.isFinite(n)) zeigen(n)
        }}
        eintraege={karte.map((eintrag, i) => ({ href: `#gruppe-${i}`, titel: eintrag.titel }))}
      />
      <p className="antonio-bestell-stand">{index + 1} von {karte.length}</p>
      <h3 style={{ margin: '0.55rem 0 0.2rem', fontWeight: 500 }}>{block.titel}</h3>
      {block.gerichte.filter((g) => g.name.trim()).map((g, gi) => {
        const schluessel = antonioGerichtSchluessel(g)
        const anzahl = anzahlVon(schluessel)
        return (
          <div className="antonio-bestell-zeile" key={`${schluessel}-${gi}`}>
            <div>
              <strong>{antonioGerichtZeile(g)}</strong>
              {g.note ? <span>{g.note}</span> : null}
            </div>
            <div className="antonio-bestell-menge">
              <button type="button" className={anzahl ? '' : 'leer'} onClick={() => setzen(g, anzahl - 1)} aria-label={`${g.name} weniger`}>−</button>
              <strong>{anzahl}</strong>
              <button type="button" onClick={() => setzen(g, anzahl + 1)} aria-label={`${g.name} dazu`}>+</button>
            </div>
          </div>
        )
      })}
      <div className="antonio-bestell-blaettern">
        <button type="button" disabled={!vorher} onClick={() => zeigen(index - 1)}>
          {vorher ? `← ${antonioKarteSprungName(vorher.titel)}` : '← Zurück'}
        </button>
        <button type="button" disabled={!nachher} onClick={() => zeigen(index + 1)}>
          {nachher ? `${antonioKarteSprungName(nachher.titel)} →` : 'Weiter →'}
        </button>
      </div>
    </div>
  )
}
