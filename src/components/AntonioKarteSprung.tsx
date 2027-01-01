import { antonioKarteSprungName } from '../utils/antonioKarteSprung'

export type AntonioKarteSprungEintrag = {
  href: string
  titel: string
}

/** Eine Zeile zum Wischen: Bereiche der Speisekarte, ohne Umbruch-Wand. */
export default function AntonioKarteSprung({
  eintraege,
  label,
  aktiv,
  onWahl,
}: {
  eintraege: readonly AntonioKarteSprungEintrag[]
  label: string
  aktiv?: string
  onWahl?: (href: string) => void
}) {
  return (
    <div className="antonio-karte-sprung-huelle">
      <style>{`
        .antonio-karte-sprung {
          display: flex;
          flex-wrap: nowrap;
          gap: 0.35rem;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          overscroll-behavior-x: contain;
          scroll-snap-type: x proximity;
          scrollbar-width: none;
          margin: 0.4rem 0 0.2rem;
          padding: 0.15rem 0 0.45rem;
        }
        .antonio-karte-sprung::-webkit-scrollbar { display: none; }
        .antonio-karte-sprung a,
        .antonio-karte-sprung button {
          flex: 0 0 auto;
          white-space: nowrap;
          scroll-snap-align: start;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.82rem;
          font-weight: 700;
          color: #1a120e;
          background: #efe6db;
          border: 0;
          border-radius: 999px;
          padding: 0.45rem 0.75rem;
          min-height: 40px;
          box-sizing: border-box;
          display: inline-flex;
          align-items: center;
          text-decoration: none;
          cursor: pointer;
        }
        .antonio-karte-sprung a.aktiv,
        .antonio-karte-sprung button.aktiv {
          background: #c45c26;
          color: #fff;
        }
      `}</style>
      <nav className="antonio-karte-sprung" aria-label={label}>
        {eintraege.map((eintrag) => {
          const name = antonioKarteSprungName(eintrag.titel)
          const istAktiv = aktiv === eintrag.href
          if (onWahl) {
            return (
              <button
                key={eintrag.href}
                type="button"
                className={istAktiv ? 'aktiv' : undefined}
                title={eintrag.titel}
                aria-current={istAktiv ? 'true' : undefined}
                onClick={() => onWahl(eintrag.href)}
              >
                {name}
              </button>
            )
          }
          return (
            <a key={eintrag.href} href={eintrag.href} title={eintrag.titel} className={istAktiv ? 'aktiv' : undefined}>
              {name}
            </a>
          )
        })}
      </nav>
    </div>
  )
}
