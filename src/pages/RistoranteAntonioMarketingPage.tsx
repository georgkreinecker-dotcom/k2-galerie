/**
 * Ristorante Marketing – Marketingcheck der Antonio-App.
 * Nur APf / Alltag. Keine Kundenseite. Keine K2-/ök2-Daten.
 */

import { Link } from 'react-router-dom'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import { RISTORANTE_ANTONIO_ADMIN } from '../config/ristoranteAntonio'
import { antonioLizenzBestellSatzText, antonioLizenzPlatzSatzText } from '../utils/antonioLizenz'

const printStyles = `
  @media print {
    @page { margin: 12mm 14mm 14mm 14mm; }
    .antonio-mkt-no-print { display: none !important; }
    .antonio-marketing-page { max-width: none !important; padding: 0 !important; background: #fffefb !important; color: #1c1a18 !important; font-size: 10.5pt; line-height: 1.45; }
    .antonio-marketing-page section { break-inside: avoid; margin-bottom: 0.65rem !important; }
    .antonio-marketing-page h1 { font-size: 1.2rem; }
    .antonio-marketing-page h2 { font-size: 1rem; margin: 0.55rem 0 0.28rem 0 !important; }
    .antonio-marketing-page p, .antonio-marketing-page li { font-size: 10pt; }
    .antonio-marketing-page table { font-size: 8.5pt !important; width: 100%; }
    .antonio-marketing-page table th, .antonio-marketing-page table td { padding: 0.22rem 0.3rem !important; }
    .seitenfuss { position: fixed; bottom: 6mm; right: 14mm; font-size: 8pt; color: #5c5650; }
    .seitenfuss::after { content: "Seite " counter(page); }
  }
`

const tabelle = {
  width: '100%',
  borderCollapse: 'collapse' as const,
  fontSize: '0.88rem',
  margin: '0.45rem 0 0.8rem',
}

const zelle = {
  border: '1px solid #e4d3c2',
  padding: '0.4rem 0.5rem',
  textAlign: 'left' as const,
  verticalAlign: 'top' as const,
}

export default function RistoranteAntonioMarketingPage() {
  return (
    <div className="antonio-marketing-page" style={{ minHeight: '100vh', background: '#f6f1ea', color: '#1c1a18', fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}>
      <style>{printStyles}</style>
      <article style={{ maxWidth: 860, margin: '0 auto', padding: '1.25rem 1.2rem 2.2rem' }}>
        <header className="antonio-mkt-no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
          <Link to={RISTORANTE_ANTONIO_ADMIN} style={{ color: '#5c5650', textDecoration: 'none', fontSize: '0.9rem' }}>
            ← Alltag
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            style={{
              minHeight: 42,
              padding: '0.4rem 1rem',
              border: 0,
              borderRadius: 999,
              background: '#b54a1e',
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Als PDF drucken
          </button>
        </header>

        <p style={{ margin: 0, color: '#b54a1e', fontWeight: 700, letterSpacing: '0.02em' }}>Ristorante Marketing</p>
        <h1 style={{ margin: '0.25rem 0 0.55rem', fontSize: '1.45rem', lineHeight: 1.25 }}>Marketingcheck der Restaurant-App</h1>
        <p style={{ margin: '0 0 1.1rem', lineHeight: 1.55, color: '#5c5650' }}>
          Stand 01.01.27. Geprüft: Ristorante Antonio – Speisekarte, Tisch, Vorbestellung, Mitnehmen, Alltag. Preise der anderen Anbieter von deren öffentlichen Seiten, meist netto.
        </p>

        <section style={{ marginBottom: '1.2rem', padding: '0.95rem 1.05rem', background: '#fffefb', border: '1px solid #e4d3c2', borderRadius: 12 }}>
          <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.08rem', color: '#b54a1e' }}>Urteil</h2>
          <p style={{ margin: 0, lineHeight: 1.55 }}>
            <strong>Ja, es gibt eine Marktchance.</strong> Sie liegt bei kleinen und mittleren Lokalen, die eine eigene App wollen.
            Der faire Verkaufspreis liegt bei <strong>49–79 € im Monat</strong>.
            Das heutige Modell mit <strong>{antonioLizenzBestellSatzText()} plus {antonioLizenzPlatzSatzText()} pro Platz</strong> liegt im Beispiel unter den alten Sätzen, im Monat aber noch über vielen Festpreisen.
          </p>
        </section>

        <section style={{ marginBottom: '1.2rem' }}>
          <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem' }}>Was der Markt zahlt</h2>
          <table style={tabelle}>
            <thead>
              <tr>
                <th style={zelle}>Angebot</th>
                <th style={zelle}>Preis</th>
                <th style={zelle}>Was das Lokal bekommt</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style={zelle}>resmio Basic</td><td style={zelle}>0 €</td><td style={zelle}>Reservierung, Speisekarte, Bestellung mit 4 % Provision</td></tr>
              <tr><td style={zelle}>DISH Reservierung</td><td style={zelle}>39–54 € / Monat</td><td style={zelle}>nur Tisch, keine Provision</td></tr>
              <tr><td style={zelle}>DISH Premium</td><td style={zelle}>79–94 € / Monat</td><td style={zelle}>Tisch plus Bestellung</td></tr>
              <tr><td style={zelle}>resmio Premium</td><td style={zelle}>69,90 € / Monat</td><td style={zelle}>Tisch, Google, Bewertungen</td></tr>
              <tr><td style={zelle}>OpenTable Core</td><td style={zelle}>99 € / Monat</td><td style={zelle}>Tisch plus Gästenetz, 1,50 € je Netz-Gast</td></tr>
              <tr><td style={zelle}>gastronovi Bestellung</td><td style={zelle}>69 € oder 29 € + 5 %</td><td style={zelle}>Bestellung, nur mit deren Kasse</td></tr>
              <tr><td style={zelle}>Lieferando Abholung</td><td style={zelle}>14 % vom Bon</td><td style={zelle}>bringt fremde Gäste, bei 25 € schon 3,50 €</td></tr>
            </tbody>
          </table>
          <p style={{ margin: 0, lineHeight: 1.55 }}>
            Zwei Türen sind offen: Quandoo hat den Betrieb eingestellt, GloriaFood endet im Frühjahr 2027.
            In Österreich gibt es rund 27.000 Restaurantbetriebe, in Deutschland rund 142.000.
            Die realistische Zielgruppe sind inhabergeführte Lokale ohne große Kassenwelt.
          </p>
        </section>

        <section style={{ marginBottom: '1.2rem' }}>
          <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem' }}>Was die App kann – und was noch fehlt</h2>
          <p style={{ margin: '0 0 0.45rem', lineHeight: 1.55 }}>
            <strong>Stark:</strong> eigene App auf dem Handy, Speisekarte, Tisch mit Vorbestellung, Mitnehmen, Alltag für zwei Wirte, Druck und Monatsrechnung. Kein Marktplatz, der 14 % nimmt.
          </p>
          <p style={{ margin: 0, lineHeight: 1.55 }}>
            <strong>Noch nicht verkaufsreif für viele Lokale:</strong> Kundeseite öffentlich noch zu. Reservierung und Bestellung liegen noch auf dem Gerät. Gemeinsamer Stand online muss zuverlässig laufen. Keine Online-Zahlung, keine Kasse, kein Google-Tisch, kein Gästenetz. Bisher ein Lokal, noch kein fertiges Paket für das nächste.
          </p>
        </section>

        <section style={{ marginBottom: '1.2rem' }}>
          <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem' }}>Preis heute gegen Markt</h2>
          <p style={{ margin: '0 0 0.45rem', lineHeight: 1.55 }}>
            Im Code stehen {antonioLizenzBestellSatzText()} auf bestätigte Bestellung und {antonioLizenzPlatzSatzText()} pro Platz, wenn keine Bestellung dabei ist.
          </p>
          <p style={{ margin: '0 0 0.45rem', lineHeight: 1.55 }}>
            Beispiel für ein normales Lokal im Monat: 200 Abholungen zu 25 € = 5.000 € → 100 €.
            120 Tische ohne Vorbestellung, je 3 Plätze = 360 Plätze → 36 €.
            Zusammen rund <strong>136 € im Monat</strong>.
          </p>
          <p style={{ margin: 0, lineHeight: 1.55 }}>
            Das liegt über DISH Premium, resmio und OpenTable Core.
            OpenTable nimmt 1,50 € nur, wenn deren Netz den Gast bringt.
            Hier kommt der Gast vom eigenen Lokal. {antonioLizenzPlatzSatzText()} pro Platz ist milder als früher, volle Tische zahlen trotzdem mit.
            Für Antonio selbst bleibt das Modell die interne Nutzungsgebühr.
            Für den Verkauf an andere Lokale bleibt der Festpreis klarer.
          </p>
        </section>

        <section style={{ marginBottom: '1.2rem' }}>
          <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.08rem' }}>Empfohlener Verkaufspreis</h2>
          <table style={tabelle}>
            <thead>
              <tr>
                <th style={zelle}>Paket</th>
                <th style={zelle}>Preis</th>
                <th style={zelle}>Für wen</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style={zelle}>Einstieg</td><td style={zelle}>49 € / Monat</td><td style={zelle}>Speisekarte, Tisch, Mitnehmen, Alltag</td></tr>
              <tr><td style={zelle}>Lokal</td><td style={zelle}>69 € / Monat</td><td style={zelle}>dazu Vorbestellung, Angebote, Monatsrechnung</td></tr>
              <tr><td style={zelle}>Einrichtung</td><td style={zelle}>0–290 € einmalig</td><td style={zelle}>Karte, Fotos, Handy-App, kurze Einweisung</td></tr>
              <tr><td style={zelle}>Optional</td><td style={zelle}>2–3 % nur auf Online-Bestellung</td><td style={zelle}>nur wenn das Lokal keinen Festpreis will</td></tr>
            </tbody>
          </table>
          <p style={{ margin: 0, lineHeight: 1.55 }}>
            Monatlich kündbar schlägt 12 Monate Bindung bei kleinen Wirten.
            20 Lokale zu 69 € sind rund 1.380 € im Monat. 50 Lokale rund 3.450 €.
            Das ist machbar, wenn Einrichtung und Stand je Lokal ohne Handarbeit laufen.
          </p>
        </section>

        <section style={{ marginBottom: '1.2rem', padding: '0.95rem 1.05rem', background: '#fffefb', border: '1px solid #e4d3c2', borderRadius: 12 }}>
          <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.08rem', color: '#b54a1e' }}>Nächster Schritt vor dem Verkauf</h2>
          <p style={{ margin: 0, lineHeight: 1.55 }}>
            Ein Lokal muss im Alltag stabil laufen, Stand und Bestellung auf Mac und Handy gleich.
            Danach erst das zweite Lokal.
          </p>
        </section>

        <div className="seitenfuss" aria-hidden="true" />
        <AntonioCopyrightFuss hell />
      </article>
    </div>
  )
}
