import { Link } from 'react-router-dom'
import {
  ANTONIO_FOTO_HINWEIS,
  ANTONIO_TEXT_ABHOLEN,
  ANTONIO_TEXT_VORBESTELLEN,
  RISTORANTE_ANTONIO_ABHOLEN,
  RISTORANTE_ANTONIO_GALERIE,
  RISTORANTE_ANTONIO_KUNDE,
  RISTORANTE_ANTONIO_RUECKMELDUNG,
  antonioGastPfad,
} from '../config/ristoranteAntonio'
import AntonioAlltagZurueck, { useAntonioVonAlltag } from '../components/AntonioAlltagZurueck'
import AntonioAngeboteListe from '../components/AntonioAngeboteListe'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import AntonioGastLeiste from '../components/AntonioGastLeiste'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'
import { antonioFotoPosition } from '../utils/antonioFotos'

/** Gast am Tisch: Seiten öffnen. Rückmeldung liegt auf einer eigenen Seite. */
export default function RistoranteAntonioTischPage() {
  const { inhalt, bilder, fotoFokus } = useAntonioInhalt()
  const vonAlltag = useAntonioVonAlltag()
  useAntonioGastTitel('Am Tisch')

  return (
    <div className="antonio-tisch">
      <style>{`
        .antonio-tisch { min-height: 100vh; background: #1a120e; color: #f6efe6; font-family: "Palatino Linotype", Palatino, Georgia, serif; padding-top: env(safe-area-inset-top, 0px); }
        .antonio-tisch-kopf { max-width: 42rem; margin: 0 auto; padding: 1.4rem 1.1rem 0.4rem; text-align: center; }
        .antonio-tisch-kopf img { width: min(42rem, 100%); height: 180px; object-fit: cover; border-radius: 16px; display: block; margin: 0 auto 0.9rem; }
        .antonio-tisch-kopf h1 { margin: 0; font-weight: 500; font-size: clamp(1.9rem, 5vw, 2.6rem); }
        .antonio-tisch-kopf p { margin: 0.4rem 0 0; color: #f0dcc8; }
        .antonio-tisch-shell { max-width: 42rem; margin: 0 auto; padding: 0.6rem 1.1rem 1.2rem; }
        .antonio-tisch-karte { background: #fffaf4; color: #1c1a18; border-radius: 16px; padding: 1.1rem 1.15rem 1.2rem; margin-top: 0.9rem; }
        .antonio-tisch-karte h2 { margin: 0 0 0.5rem; font-size: 1.3rem; font-weight: 500; }
        .antonio-tisch-links { display: grid; gap: 0.5rem; }
        .antonio-tisch-links a {
          display: block; text-decoration: none; font-family: ui-sans-serif, system-ui, sans-serif; font-weight: 700;
          background: #c45c26; color: #fff; border-radius: 12px; padding: 0.8rem 1rem;
        }
        .antonio-tisch-links a.hell { background: #efe6db; color: #1a120e; }
        .antonio-tisch-fuss { text-align: center; color: #cbb8a4; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.78rem; margin-top: 1.2rem; }
      `}</style>

      <AntonioAlltagZurueck />
      <div className="antonio-tisch-kopf">
        <img src={bilder.eingang} alt="Eingang Ristorante Antonio" style={{ objectPosition: antonioFotoPosition(fotoFokus.eingang, 'eingang') }} />
        <h1>{inhalt.name}</h1>
        <p>Willkommen. Hier finden Sie Speisekarte, Reservierung und Bestellung zum Mitnehmen.</p>
      </div>

      <div className="antonio-tisch-shell">
        <section className="antonio-tisch-karte">
          <h2>Unser Angebot</h2>
          <div className="antonio-tisch-links">
            <Link to={antonioGastPfad(RISTORANTE_ANTONIO_KUNDE, vonAlltag)}>Speisekarte und Lokal</Link>
            <Link className="hell" to={antonioGastPfad(`${RISTORANTE_ANTONIO_KUNDE}#tisch`, vonAlltag)}>Tisch reservieren</Link>
            <Link className="hell" to={antonioGastPfad(`${RISTORANTE_ANTONIO_KUNDE}#vorbestellen`, vonAlltag)}>{ANTONIO_TEXT_VORBESTELLEN}</Link>
            <Link className="hell" to={antonioGastPfad(RISTORANTE_ANTONIO_ABHOLEN, vonAlltag)}>{ANTONIO_TEXT_ABHOLEN}</Link>
            <Link className="hell" to={antonioGastPfad(RISTORANTE_ANTONIO_GALERIE, vonAlltag)}>Bildergalerie</Link>
            <Link className="hell" to={antonioGastPfad(`${RISTORANTE_ANTONIO_KUNDE}#angebote`, vonAlltag)}>Aktionen und Empfehlungen</Link>
            <Link className="hell" to={antonioGastPfad(RISTORANTE_ANTONIO_RUECKMELDUNG, vonAlltag)}>Rückmeldung</Link>
            <a className="hell" href={`tel:${inhalt.phoneTel}`}>Anrufen {inhalt.phoneDisplay}</a>
          </div>
        </section>

        <section className="antonio-tisch-karte">
          <h2>Aktionen, Spezialangebote, Empfehlungen</h2>
          <AntonioAngeboteListe angebote={inhalt.angebote} />
        </section>

        <p className="antonio-tisch-fuss">{inhalt.address} · {inhalt.city} · {ANTONIO_FOTO_HINWEIS}</p>
        <AntonioCopyrightFuss />
      </div>
      <AntonioGastLeiste telefon={inhalt.phoneTel} />
    </div>
  )
}
