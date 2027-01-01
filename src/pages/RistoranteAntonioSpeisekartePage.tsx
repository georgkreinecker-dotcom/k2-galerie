import { Link } from 'react-router-dom'
import { ANTONIO_FOTO_HINWEIS, RISTORANTE_ANTONIO_KUNDE, antonioDruckPfad, antonioGastPfad } from '../config/ristoranteAntonio'
import AntonioAlltagZurueck, { useAntonioVonAlltag } from '../components/AntonioAlltagZurueck'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import AntonioGastLeiste from '../components/AntonioGastLeiste'
import AntonioSpeisekarteListe from '../components/AntonioSpeisekarteListe'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'

/** Speisekarte für Gäste, eigene Seite. Liest denselben Stand wie der Admin. */
export default function RistoranteAntonioSpeisekartePage() {
  const { inhalt } = useAntonioInhalt()
  const vonAlltag = useAntonioVonAlltag()
  useAntonioGastTitel('Speisekarte')

  return (
    <div className="antonio-sk">
      <style>{`
        .antonio-sk {
          min-height: 100vh;
          background: #1a120e;
          color: #f6efe6;
          font-family: "Palatino Linotype", Palatino, Georgia, serif;
          padding-top: env(safe-area-inset-top, 0px);
        }
        .antonio-sk-kopf {
          max-width: 42rem;
          margin: 0 auto;
          padding: 1.4rem 1.1rem 0.4rem;
          text-align: center;
        }
        .antonio-sk-kopf a {
          color: #f0dcc8;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.9rem;
        }
        .antonio-sk-kopf h1 { margin: 0.7rem 0 0.25rem; font-weight: 500; font-size: clamp(1.8rem, 4vw, 2.6rem); }
        .antonio-sk-kopf p { margin: 0; color: #f0dcc8; }
        .antonio-sk-shell { max-width: 42rem; margin: 0 auto; padding: 0.6rem 1.1rem 1.4rem; }
        .antonio-sk-karte {
          background: #fffaf4;
          color: #1c1a18;
          border-radius: 16px;
          padding: 1.15rem 1.2rem 1.25rem;
        }
        .antonio-sk-hinweis {
          margin: 1rem 0 0;
          text-align: center;
          color: #cbb8a4;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.78rem;
        }
        .antonio-sk-druck {
          display: inline-flex; align-items: center; justify-content: center;
          margin-top: 0.7rem; padding: 0.55rem 0.95rem; border-radius: 999px;
          background: #c45c26; color: #fff; text-decoration: none; font-weight: 700;
          font-family: ui-sans-serif, system-ui, sans-serif; min-height: 44px;
        }
      `}</style>

      <AntonioAlltagZurueck />
      <div className="antonio-sk-kopf">
        <Link to={antonioGastPfad(RISTORANTE_ANTONIO_KUNDE, vonAlltag)}>← Zurück zum Lokal</Link>
        <h1>Speisekarte</h1>
        <p>{inhalt.name} · {inhalt.city}</p>
        <Link className="antonio-sk-druck" to={antonioDruckPfad('speisekarte', vonAlltag ? 'admin' : 'gast')}>Drucken / PDF</Link>
      </div>

      <main className="antonio-sk-shell">
        <section className="antonio-sk-karte">
          <AntonioSpeisekarteListe karte={inhalt.karte} />
        </section>
        <p className="antonio-sk-hinweis">{inhalt.address} · {inhalt.city} · {ANTONIO_FOTO_HINWEIS}</p>
        <AntonioCopyrightFuss />
      </main>
      <AntonioGastLeiste telefon={inhalt.phoneTel} />
    </div>
  )
}
