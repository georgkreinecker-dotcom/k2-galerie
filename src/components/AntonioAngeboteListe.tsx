import {
  ANTONIO_ANGEBOT_ARTEN,
  antonioAngebotArtText,
  antonioAngeboteSichtbar,
  antonioDatumKurz,
  type AntonioAngebot,
} from '../config/ristoranteAntonio'

function angebotZeit(a: AntonioAngebot): string {
  if (a.von && a.bis) return a.von === a.bis ? antonioDatumKurz(a.von) : `${antonioDatumKurz(a.von)} – ${antonioDatumKurz(a.bis)}`
  if (a.von) return `ab ${antonioDatumKurz(a.von)}`
  if (a.bis) return `bis ${antonioDatumKurz(a.bis)}`
  return ''
}

/** Gast sieht nur, was gerade gilt. Eine Liste für Kundenseite, Tisch und Mitnehmen. */
export default function AntonioAngeboteListe({
  angebote,
  leerText = 'Derzeit keine aktuellen Angebote.',
}: {
  angebote: readonly AntonioAngebot[] | undefined
  leerText?: string
}) {
  const sichtbar = antonioAngeboteSichtbar(angebote)
  return (
    <div className="antonio-angebote">
      <style>{`
        .antonio-angebote { display: grid; gap: 0.85rem; }
        .antonio-angebote-gruppe h3 {
          margin: 0 0 0.35rem; font-size: 1.02rem; font-weight: 500;
          font-family: ui-sans-serif, system-ui, sans-serif; color: #5c4033;
        }
        .antonio-angebot {
          border: 1px solid #eadfd2; border-radius: 12px; padding: 0.7rem 0.8rem;
          background: #fff; margin-top: 0.4rem;
        }
        .antonio-angebot-art {
          display: inline-block; font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.04em;
          background: #c45c26; color: #fff; border-radius: 999px; padding: 0.18rem 0.55rem;
        }
        .antonio-angebot strong { display: block; margin-top: 0.35rem; font-size: 1.08rem; }
        .antonio-angebot span:not(.antonio-angebot-art) { display: block; color: #5c5650; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.9rem; }
        .antonio-angebot-art { color: #fff; }
        .antonio-angebot-preis { margin-top: 0.25rem; font-weight: 700; color: #1a120e; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-angebote-leer { margin: 0; color: #5c5650; font-family: ui-sans-serif, system-ui, sans-serif; }
      `}</style>
      {sichtbar.length === 0 ? <p className="antonio-angebote-leer">{leerText}</p> : null}
      {ANTONIO_ANGEBOT_ARTEN.map((art) => {
        const liste = sichtbar.filter((a) => a.art === art.id)
        if (liste.length === 0) return null
        return (
          <div className="antonio-angebote-gruppe" key={art.id}>
            <h3>{art.label === 'Aktion' ? 'Aktionen' : art.label === 'Spezialangebot' ? 'Spezialangebote' : 'Empfehlungen'}</h3>
            {liste.map((a) => (
              <article className="antonio-angebot" key={a.id}>
                <span className="antonio-angebot-art">{antonioAngebotArtText(a.art)}</span>
                <strong>{a.titel}</strong>
                {a.text ? <span>{a.text}</span> : null}
                {a.preis ? <div className="antonio-angebot-preis">{a.preis}</div> : null}
                {angebotZeit(a) ? <span>{angebotZeit(a)}</span> : null}
              </article>
            ))}
          </div>
        )
      })}
    </div>
  )
}
