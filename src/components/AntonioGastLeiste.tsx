import { Link } from 'react-router-dom'
import { RISTORANTE_ANTONIO_ABHOLEN, RISTORANTE_ANTONIO_KUNDE, antonioGastPfad } from '../config/ristoranteAntonio'
import { useAntonioVonAlltag } from './AntonioAlltagZurueck'

/** Unten immer greifbar: Anrufen, Tisch, Mitnehmen. */
export default function AntonioGastLeiste({ telefon }: { telefon: string }) {
  const vonAlltag = useAntonioVonAlltag()
  return (
    <nav className="antonio-gast-leiste" aria-label="Schnell zum Lokal">
      <style>{`
        .antonio-gast-leiste {
          position: sticky;
          bottom: 0;
          z-index: 15;
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 0.4rem;
          padding: 0.55rem 0.7rem calc(0.55rem + env(safe-area-inset-bottom));
          background: #2a1812;
        }
        .antonio-gast-leiste a {
          display: block;
          text-align: center;
          text-decoration: none;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
          font-size: 0.92rem;
          border-radius: 999px;
          padding: 0.72rem 0.4rem;
        }
        .antonio-gast-leiste a.anrufen { background: #f6efe6; color: #1a120e; }
        .antonio-gast-leiste a.tisch,
        .antonio-gast-leiste a.mitnehmen { background: #c45c26; color: #fff; }
      `}</style>
      <a className="anrufen" href={`tel:${telefon}`}>Anrufen</a>
      <Link className="tisch" to={antonioGastPfad(`${RISTORANTE_ANTONIO_KUNDE}#tisch`, vonAlltag)}>Reservieren</Link>
      <Link className="mitnehmen" to={antonioGastPfad(RISTORANTE_ANTONIO_ABHOLEN, vonAlltag)}>Abholung</Link>
    </nav>
  )
}
