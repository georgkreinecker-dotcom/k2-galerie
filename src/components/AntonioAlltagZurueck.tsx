import { Link, useLocation } from 'react-router-dom'
import { RISTORANTE_ANTONIO_ADMIN, antonioVonAlltag } from '../config/ristoranteAntonio'

/** Nur wenn der Alltag die Gastseite geöffnet hat: zurück dorthin. Gäste sehen das nicht. */
export default function AntonioAlltagZurueck() {
  const location = useLocation()
  if (!antonioVonAlltag(location.search)) return null
  return (
    <div className="antonio-alltag-zurueck">
      <style>{`
        .antonio-alltag-zurueck {
          max-width: 58rem;
          margin: 0 auto;
          padding: 0.85rem 1.1rem 0;
        }
        .antonio-alltag-zurueck a {
          display: inline-block;
          color: #f0dcc8;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.95rem;
          font-weight: 700;
          text-decoration: none;
        }
      `}</style>
      <Link to={RISTORANTE_ANTONIO_ADMIN}>Zurück zu Admin</Link>
    </div>
  )
}

export function useAntonioVonAlltag(): boolean {
  const location = useLocation()
  return antonioVonAlltag(location.search)
}
