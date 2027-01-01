import { useState, type FormEvent, type ReactNode } from 'react'
import { antonioStandBrauchtSchutz } from '../config/ristoranteAntonio'
import { ANTONIO_STAND_API } from '../utils/antonioStand'
import {
  loadAntonioAdminSchluessel,
  saveAntonioAdminSchluessel,
} from '../utils/antonioAdminSchutz'
import AntonioCopyrightFuss from './AntonioCopyrightFuss'

/** Online: Alltag nur mit Schlüssel. Lokal bleibt ohne Extra-Schritt. */
export default function AntonioAdminTor({ children }: { children: ReactNode }) {
  const braucht = antonioStandBrauchtSchutz()
  const [schluessel, setSchluessel] = useState(() => loadAntonioAdminSchluessel())
  const [eingabe, setEingabe] = useState('')
  const [fehler, setFehler] = useState('')
  const [prueft, setPrueft] = useState(false)

  if (!braucht) return <>{children}</>
  if (schluessel) return <>{children}</>

  async function frei(e: FormEvent) {
    e.preventDefault()
    const wert = eingabe.trim()
    if (!wert) {
      setFehler('Bitte den Alltag-Schlüssel eintragen.')
      return
    }
    setPrueft(true)
    setFehler('')
    try {
      const antwort = await fetch(`${ANTONIO_STAND_API}?pruefen=1`, {
        cache: 'no-store',
        headers: { 'X-Antonio-Schluessel': wert },
      })
      if (antwort.status === 401) {
        setFehler('Der Schlüssel stimmt nicht.')
        return
      }
      saveAntonioAdminSchluessel(wert)
      setSchluessel(wert)
    } catch {
      setFehler('Gerade keine Verbindung. Bitte später noch einmal.')
    } finally {
      setPrueft(false)
    }
  }

  return (
    <div className="antonio-admin-tor">
      <style>{`
        .antonio-admin-tor {
          min-height: 100vh;
          background: #1a120e;
          color: #f6efe6;
          font-family: ui-sans-serif, system-ui, sans-serif;
          padding: max(2.2rem, calc(env(safe-area-inset-top, 0px) + 1.2rem)) 1.2rem max(3rem, calc(env(safe-area-inset-bottom, 0px) + 1.5rem));
        }
        .antonio-admin-tor main { max-width: 26rem; margin: 0 auto; }
        .antonio-admin-tor h1 { margin: 0 0 0.55rem; font-size: 1.45rem; }
        .antonio-admin-tor p { margin: 0.35rem 0 0; color: #f0dcc8; line-height: 1.5; }
        .antonio-admin-tor form { margin-top: 1rem; display: grid; gap: 0.65rem; }
        .antonio-admin-tor input {
          min-height: 46px; border-radius: 12px; border: 1px solid #e4d3c2;
          padding: 0.55rem 0.75rem; font-size: 1rem;
        }
        .antonio-admin-tor button {
          min-height: 46px; border: 0; border-radius: 999px;
          background: #c45c26; color: #fff; font-weight: 700; cursor: pointer;
        }
        .antonio-admin-tor .fehler { color: #f3c7a4; }
      `}</style>
      <main>
        <h1>Alltag · Ristorante Antonio</h1>
        <p>Bitte den Alltag-Schlüssel eintragen. Den bekommen Duli und Toni von Georg.</p>
        <form onSubmit={(e) => void frei(e)}>
          <label>
            Alltag-Schlüssel
            <input
              type="password"
              autoComplete="current-password"
              value={eingabe}
              onChange={(e) => setEingabe(e.target.value)}
            />
          </label>
          <button type="submit" disabled={prueft}>{prueft ? 'Prüfen …' : 'Alltag öffnen'}</button>
        </form>
        {fehler ? <p className="fehler">{fehler}</p> : null}
      </main>
      <AntonioCopyrightFuss />
    </div>
  )
}
