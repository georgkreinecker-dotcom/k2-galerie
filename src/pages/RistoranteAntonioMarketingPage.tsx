import { Link } from 'react-router-dom'
import { ANTONIO_FOTO_HINWEIS, ANTONIO_MARKETING, RISTORANTE_ANTONIO_ADMIN, RISTORANTE_ANTONIO_KUNDE } from '../config/ristoranteAntonio'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'

/** Marketing-Menü für Georg: das ganze Paket an einem Ort. Noch nicht öffentlich. */
export default function RistoranteAntonioMarketingPage() {
  const { inhalt, bilder } = useAntonioInhalt()
  useAntonioGastTitel('Marketing')
  return (
    <div className="antonio-mkt">
      <style>{`
        .antonio-mkt {
          min-height: 100vh;
          background: #1a120e;
          color: #f6efe6;
          font-family: "Palatino Linotype", Palatino, Georgia, serif;
        }
        .antonio-mkt-banner {
          background: #c45c26;
          color: #fff;
          text-align: center;
          padding: 0.45rem 1rem;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.82rem;
          font-weight: 700;
        }
        .antonio-mkt-hero {
          position: relative;
          min-height: 220px;
          display: flex;
          align-items: flex-end;
          background: #2a1812 center/cover no-repeat;
        }
        .antonio-mkt-hero img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .antonio-mkt-hero-text {
          position: relative;
          width: 100%;
          padding: 1.4rem 1.2rem 1.2rem;
          background: linear-gradient(180deg, transparent, rgba(26,18,14,0.92));
        }
        .antonio-mkt-hero h1 { margin: 0; font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 500; }
        .antonio-mkt-hero p { margin: 0.35rem 0 0; color: #f0dcc8; }
        .antonio-mkt-tueren {
          max-width: 58rem;
          margin: 0 auto;
          padding: 1.1rem 1.1rem 0;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.8rem;
        }
        .antonio-mkt-tuer {
          display: block;
          text-decoration: none;
          border-radius: 16px;
          padding: 1rem 1.05rem;
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .antonio-mkt-tuer.admin { background: #c45c26; color: #fff; }
        .antonio-mkt-tuer.kunde { background: #fffaf4; color: #1c1a18; }
        .antonio-mkt-tuer strong { display: block; font-size: 1.2rem; }
        .antonio-mkt-tuer span { display: block; margin-top: 0.25rem; font-size: 0.9rem; }
        .antonio-mkt-handy {
          max-width: 58rem;
          margin: 0.9rem auto 0;
          padding: 0 1.1rem;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.8rem;
        }
        .antonio-mkt-handy-karte {
          background: #fffaf4;
          color: #1c1a18;
          border-radius: 16px;
          padding: 0.9rem 0.95rem 1rem;
          text-align: center;
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .antonio-mkt-handy-karte strong { display: block; font-size: 1.1rem; }
        .antonio-mkt-handy-karte span { display: block; margin-top: 0.25rem; color: #5c5650; font-size: 0.88rem; }
        .antonio-mkt-handy-karte img { width: min(100%, 220px); height: auto; margin-top: 0.65rem; }
        @media (max-width: 640px) {
          .antonio-mkt-tueren, .antonio-mkt-handy { grid-template-columns: 1fr; }
        }
        .antonio-mkt-grid {
          max-width: 58rem;
          margin: 0 auto;
          padding: 1.1rem 1.1rem 2.4rem;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 0.9rem;
        }
        .antonio-mkt-card {
          display: block;
          background: #fffaf4;
          color: #1c1a18;
          border-radius: 16px;
          overflow: hidden;
          text-decoration: none;
        }
        .antonio-mkt-card img { width: 100%; height: 140px; object-fit: cover; display: block; }
        .antonio-mkt-card div { padding: 0.85rem 0.95rem 1rem; }
        .antonio-mkt-card strong { display: block; font-size: 1.15rem; font-weight: 500; }
        .antonio-mkt-card span {
          display: block;
          margin-top: 0.25rem;
          color: #5c5650;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.9rem;
          line-height: 1.4;
        }
        .antonio-mkt-card em {
          display: inline-block;
          margin-top: 0.65rem;
          font-style: normal;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
          color: #c45c26;
        }
        @media (max-width: 640px) {
          .antonio-mkt-tueren { grid-template-columns: 1fr; }
        }
        .antonio-mkt-hinweis {
          max-width: 58rem;
          margin: 0 auto;
          padding: 0 1.1rem 1.6rem;
          color: #cbb8a4;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.78rem;
          text-align: center;
        }
      `}</style>

      <div className="antonio-mkt-banner">Marketing-Menü · Entwurf für den Pächter · noch nicht öffentlich</div>

      <div className="antonio-mkt-hero">
        <img src={bilder.hero} alt="Gastraum im Ristorante Antonio" />
        <div className="antonio-mkt-hero-text">
          <h1>{inhalt.name}</h1>
          <p>Admin pflegt. Kundenseite zeigt. Karten und Flyer liegen darunter.</p>
        </div>
      </div>

      <div className="antonio-mkt-tueren">
        <Link className="antonio-mkt-tuer admin" to={RISTORANTE_ANTONIO_ADMIN}>
          <strong>Admin</strong>
          <span>Fotos, Speisekarte, Zeiten, Reservierungen, Bestellungen, Kunden und Feedback.</span>
        </Link>
        <Link className="antonio-mkt-tuer kunde" to={RISTORANTE_ANTONIO_KUNDE}>
          <strong>Kundenseite</strong>
          <span>So sieht der Gast das Lokal.</span>
        </Link>
      </div>

      <div className="antonio-mkt-handy">
        <div className="antonio-mkt-handy-karte">
          <strong>Handy · Gast</strong>
          <span>QR scannen. Reservieren mit deiner Nummer.</span>
          <img src="/ristorante-antonio/qr-handy-gast.png" alt="QR Kundenseite fürs Handy" />
        </div>
        <div className="antonio-mkt-handy-karte">
          <strong>Handy · Admin</strong>
          <span>QR scannen. Als Team bestätigen.</span>
          <img src="/ristorante-antonio/qr-handy-admin.png" alt="QR Admin fürs Handy" />
        </div>
      </div>

      <div className="antonio-mkt-grid">
        {ANTONIO_MARKETING.filter((item) => item.id !== 'homepage').map((item) => (
          <Link className="antonio-mkt-card" key={item.id} to={item.to}>
            <img src={
              item.id === 'speisekarte' ? bilder.pasta
                : item.id === 'einladung' ? bilder.gewoelbe
                  : item.id === 'flyer' ? bilder.fassade
                    : item.id === 'tischkarte' || item.id === 'tisch' ? bilder.eingang
                      : item.id === 'social' ? bilder.pizza
                  : item.id === 'galerie' ? bilder.gewoelbe
                      : item.id === 'abholen' || item.id === 'angebote' ? bilder.pizza
                        : bilder.hero
            } alt="" />
            <div>
              <strong>{item.titel}</strong>
              <span>{item.text}</span>
              <em>Öffnen →</em>
            </div>
          </Link>
        ))}
      </div>
      <p className="antonio-mkt-hinweis">{ANTONIO_FOTO_HINWEIS}</p>
      <AntonioCopyrightFuss />
    </div>
  )
}
