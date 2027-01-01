import { antonioGerichtZeile, type AntonioKartenBlock } from '../config/ristoranteAntonio'
import AntonioKarteSprung from './AntonioKarteSprung'

/** Speisekarte für Gäste. Eine Liste, Kundenseite und eigene Kartenseite. */
export default function AntonioSpeisekarteListe({ karte }: { karte: readonly AntonioKartenBlock[] }) {
  return (
    <div className="antonio-karte-liste">
      <style>{`
        .antonio-karte-liste .antonio-karte-sprung-huelle {
          position: sticky;
          top: env(safe-area-inset-top, 0px);
          z-index: 6;
          background: #fffaf4;
        }
        .antonio-karte-liste [id^="karte-"] { scroll-margin-top: 3.4rem; }
        .antonio-karte-liste .antonio-dish { padding: 0.55rem 0; border-bottom: 1px solid #eadfd2; }
        .antonio-karte-liste .antonio-dish strong { display: block; font-size: 1.05rem; }
        .antonio-karte-liste .antonio-dish span { color: #5c5650; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.9rem; }
        .antonio-karte-hinweis { margin: 0.35rem 0 0; color: #5c5650; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.85rem; }
      `}</style>
      <AntonioKarteSprung
        label="Bereiche der Speisekarte"
        eintraege={karte.map((block, i) => ({ href: `#karte-${i}`, titel: block.titel }))}
      />
      {karte.map((block, i) => (
        <div key={`${block.titel}-${i}`} id={`karte-${i}`}>
          <h3 style={{ margin: '0.9rem 0 0.2rem', fontWeight: 500 }}>{block.titel}</h3>
          {block.gerichte.map((g, gi) => (
            <div className="antonio-dish" key={`${g.nr}-${g.name}-${gi}`}>
              <strong>{antonioGerichtZeile(g)}</strong>
              {g.note ? <span>{g.note}</span> : null}
            </div>
          ))}
          {block.hinweis ? <p className="antonio-karte-hinweis">{block.hinweis}</p> : null}
        </div>
      ))}
    </div>
  )
}
