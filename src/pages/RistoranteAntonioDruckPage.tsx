import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import QRCode from 'qrcode'
import {
  ANTONIO_FOTO_HINWEIS,
  RISTORANTE_ANTONIO_ADMIN,
  RISTORANTE_ANTONIO_SPEISEKARTE,
  RISTORANTE_ANTONIO_TISCH,
  RISTORANTE_ANTONIO_ROUTE,
  antonioDruckArt,
  antonioDruckIstListe,
  antonioGerichtZeile,
  antonioStundenKurz,
  antonioSondertageSichtbar,
  antonioSondertagText,
} from '../config/ristoranteAntonio'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import { antonioAnfrageVorbestellHinweis, loadAntonioAnfragen } from '../utils/antonioAnfrage'
import { loadAntonioBestellungen } from '../utils/antonioBestellung'
import { loadAntonioKunden } from '../utils/antonioKunden'
import {
  antonioFeedbackAnalyse,
  antonioFeedbackZeilen,
  antonioSchnittText,
  loadAntonioFeedback,
} from '../utils/antonioFeedback'
import { antonioProtokollZeile, loadAntonioProtokoll } from '../utils/antonioProtokoll'

/** Ein Druckweg für alle Werbemittel. art= in der Adresse wählt das Stück. */
export default function RistoranteAntonioDruckPage() {
  const [params] = useSearchParams()
  const art = antonioDruckArt(params.get('art'))
  const { inhalt, bilder } = useAntonioInhalt()
  const sondertage = antonioSondertageSichtbar(inhalt.urlaube)
  const [qr, setQr] = useState('')
  useAntonioGastTitel('Druck')

  useEffect(() => {
    const ziel = `${window.location.origin}${RISTORANTE_ANTONIO_TISCH}`
    let cancelled = false
    QRCode.toDataURL(ziel, { width: 280, margin: 1, color: { dark: '#1a120e', light: '#fffaf4' } })
      .then((url) => {
        if (!cancelled) setQr(url)
      })
      .catch(() => {
        if (!cancelled) setQr('')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const titel =
    art === 'flyer'
      ? 'Flyer'
      : art === 'speisekarte'
        ? 'Speisekarte'
        : art === 'tischkarte'
          ? 'Tischkarte'
          : art === 'social'
            ? 'Social Media'
            : art === 'reservierungen'
              ? 'Reservierungen'
              : art === 'bestellungen'
                ? 'Bestellungen'
                : art === 'kunden'
                  ? 'Kunden'
                  : art === 'feedback'
                    ? 'Feedback'
                    : art === 'protokoll'
                      ? 'Protokoll'
                      : 'Einladungskarte'
  const von = params.get('von')
  const zurueck = antonioDruckIstListe(art) || von === 'admin'
    ? { to: RISTORANTE_ANTONIO_ADMIN, text: '← Admin' }
    : von === 'gast'
      ? { to: RISTORANTE_ANTONIO_SPEISEKARTE, text: '← Speisekarte' }
      : { to: RISTORANTE_ANTONIO_ROUTE, text: '← Marketing-Menü' }
  const anfragen = loadAntonioAnfragen()
  const bestellungen = loadAntonioBestellungen()
  const kunden = loadAntonioKunden()
  const feedbacks = loadAntonioFeedback()
  const protokoll = loadAntonioProtokoll()
  const feedbackStand = antonioFeedbackAnalyse(feedbacks)

  return (
    <div className="antonio-druck">
      <style>{`
        .antonio-druck { min-height: 100vh; background: #efe6db; color: #1c1a18; font-family: "Palatino Linotype", Palatino, Georgia, serif; }
        .antonio-druck-bar {
          display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; justify-content: space-between;
          padding: 0.7rem 1rem; background: #1a120e; color: #f6efe6;
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .antonio-druck-bar a { color: #f3c7a4; }
        .antonio-druck-bar button {
          background: #c45c26; color: #fff; border: 0; border-radius: 999px;
          padding: 0.55rem 1rem; font-weight: 700; cursor: pointer;
          margin-left: auto;
        }
        .antonio-blatt {
          width: min(210mm, 100%);
          margin: 1rem auto 2rem;
          background: #fffaf4;
          box-shadow: 0 8px 28px rgba(0,0,0,0.12);
          overflow: hidden;
        }
        .antonio-blatt img.hero { width: 100%; height: 220px; object-fit: cover; display: block; }
        .antonio-blatt .innen { padding: 1.2rem 1.3rem 1.5rem; }
        .antonio-blatt h1 { margin: 0; font-weight: 500; font-size: 2rem; }
        .antonio-blatt h2 { margin: 0.9rem 0 0.3rem; font-weight: 500; }
        .antonio-blatt p, .antonio-blatt li { font-family: ui-sans-serif, system-ui, sans-serif; line-height: 1.45; }
        .antonio-karte-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; padding: 1rem; }
        .antonio-mini {
          border: 1px solid #e4d3c2; border-radius: 12px; overflow: hidden; background: #fff;
          min-height: 240px;
        }
        .antonio-mini img { width: 100%; height: 120px; object-fit: cover; display: block; }
        .antonio-mini div { padding: 0.8rem; }
        .antonio-social { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; padding: 1rem; }
        .antonio-post, .antonio-story { background: #1a120e; color: #f6efe6; overflow: hidden; position: relative; }
        .antonio-post { aspect-ratio: 1 / 1; }
        .antonio-story { aspect-ratio: 9 / 16; max-height: 520px; }
        .antonio-post img, .antonio-story img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .antonio-overlay {
          position: absolute; left: 0; right: 0; bottom: 0; padding: 1rem;
          background: linear-gradient(180deg, transparent, rgba(26,18,14,0.92));
        }
        .antonio-qr { width: 140px; height: 140px; display: block; margin: 0.6rem 0; }
        .antonio-fuss { margin-top: 1rem; font-size: 0.85rem; color: #5c5650; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-druck-hinweis { margin: 0; font-size: 0.82rem; color: #f0dcc8; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-liste { width: 100%; border-collapse: collapse; margin-top: 0.8rem; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.92rem; }
        .antonio-liste th, .antonio-liste td { border-bottom: 1px solid #e4d3c2; text-align: left; padding: 0.4rem 0.35rem; vertical-align: top; }
        .antonio-liste th { color: #5c5650; font-size: 0.78rem; }
        .antonio-druck-karte { border: 1px solid #e4d3c2; border-radius: 10px; padding: 0.65rem 0.75rem; margin-top: 0.55rem; }
        .antonio-druck-karte p { margin: 0.15rem 0; }
        @media print {
          @page { margin: 10mm 12mm 14mm 12mm; }
          .antonio-druck { background: #fff; }
          .antonio-druck-bar { display: none !important; }
          .antonio-blatt { box-shadow: none; margin: 0; width: 100%; }
          .seitenfuss { position: fixed; bottom: 0; left: 0; right: 0; text-align: center; font-size: 9pt; color: #5c5650; }
          .seitenfuss::after { content: "Seite " counter(page); }
        }
        @media (max-width: 720px) {
          .antonio-karte-grid, .antonio-social { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="antonio-druck-bar">
        <Link to={zurueck.to}>{zurueck.text}</Link>
        <strong>{von === 'gast' ? titel : `${titel} · Entwurf`}</strong>
        <p className="antonio-druck-hinweis">Im Druckfenster bitte Als PDF wählen oder drucken.</p>
        <button type="button" onClick={() => window.print()}>Drucken / PDF</button>
      </div>

      {art === 'einladung' && (
        <div className="antonio-blatt">
          <img className="hero" src={bilder.gewoelbe} alt="Gastraum" />
          <div className="innen" style={{ textAlign: 'center' }}>
            <p style={{ letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: '0.78rem', color: '#c45c26', fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontWeight: 700 }}>Einladung</p>
            <h1>{inhalt.name}</h1>
            <p>Wir laden Sie herzlich ein – zum Mittagessen oder am Abend.</p>
            <p>{inhalt.tagline}</p>
            <p><strong>{inhalt.address}, {inhalt.city}</strong></p>
            <p>Telefon {inhalt.phoneDisplay}</p>
            <p>{antonioStundenKurz(inhalt)}</p>
            {sondertage.map((eintrag, i) => (
              <p key={`einladung-${eintrag.von}-${i}`}>{antonioSondertagText(eintrag)}</p>
            ))}
            <p className="antonio-fuss">{ANTONIO_FOTO_HINWEIS}</p>
          </div>
        </div>
      )}

      {art === 'flyer' && (
        <div className="antonio-blatt">
          <img className="hero" src={bilder.fassade} alt="Fassade in der Schlossergasse" />
          <div className="innen">
            <h1>{inhalt.name}</h1>
            <p>{inhalt.tagline}</p>
            <p>Pizza, Pasta und italienische Küche in der Schlossergasse. Garten, kinderfreundlich, Gerichte auch zum Mitnehmen.</p>
            <p><strong>{inhalt.address}, {inhalt.city}</strong><br />Telefon {inhalt.phoneDisplay}</p>
            <p>{antonioStundenKurz(inhalt)}</p>
            {sondertage.map((eintrag, i) => (
              <p key={`flyer-${eintrag.von}-${i}`}>{antonioSondertagText(eintrag)}</p>
            ))}
            <p className="antonio-fuss">{ANTONIO_FOTO_HINWEIS}</p>
          </div>
        </div>
      )}

      {art === 'speisekarte' && (
        <div className="antonio-blatt">
          <img className="hero" src={bilder.pasta} alt="Pasta im Lokal" />
          <div className="innen">
            <h1>Speisekarte</h1>
            <p>{inhalt.name}</p>
            {inhalt.karte.map((block, i) => (
              <div key={`${block.titel}-${i}`}>
                <h2>{block.titel}</h2>
                <ul>
                  {block.gerichte.map((g, gi) => (
                    <li key={`${g.nr}-${g.name}-${gi}`}><strong>{antonioGerichtZeile(g)}</strong>{g.note ? ` – ${g.note}` : ''}</li>
                  ))}
                </ul>
                {block.hinweis ? <p>{block.hinweis}</p> : null}
              </div>
            ))}
            <p className="antonio-fuss">{inhalt.address}, {inhalt.city} · {inhalt.phoneDisplay}</p>
            <p className="antonio-fuss">{ANTONIO_FOTO_HINWEIS}</p>
          </div>
        </div>
      )}

      {art === 'tischkarte' && (
        <div className="antonio-blatt">
          <img className="hero" src={bilder.eingang} alt="Eingang" />
          <div className="innen" style={{ textAlign: 'center' }}>
            <h1>{inhalt.name}</h1>
            <p>Willkommen am Tisch</p>
            {qr ? <img className="antonio-qr" src={qr} alt="QR zur Tischseite" style={{ margin: '0.6rem auto' }} /> : <p>Der QR-Code wird vorbereitet.</p>}
            <p>Bitte scannen Sie den Code mit dem Handy.</p>
            <p>Speisekarte, Bildergalerie, Tischreservierung und Bestellung zum Mitnehmen.</p>
            <p>Gerne hinterlassen Sie uns eine kurze Rückmeldung zu Ihrem Besuch.</p>
            <p>Telefonisch erreichen Sie uns unter {inhalt.phoneDisplay}.</p>
            <p className="antonio-fuss">{inhalt.address}, {inhalt.city} · {ANTONIO_FOTO_HINWEIS}</p>
          </div>
        </div>
      )}

      {art === 'social' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Social Media</h1>
            <p>Beitrag und Story für Facebook und Instagram.</p>
            <p className="antonio-fuss">{ANTONIO_FOTO_HINWEIS}</p>
          </div>
          <div className="antonio-social">
            <div className="antonio-post">
              <img src={bilder.pizza} alt="Pizza im Lokal" />
              <div className="antonio-overlay">
                <strong>{inhalt.name}</strong>
                <div>Pizza in der Schlossergasse · {inhalt.address}</div>
              </div>
            </div>
            <div className="antonio-story">
              <img src={bilder.garten} alt="Außenansicht in der Schlossergasse" />
              <div className="antonio-overlay">
                <strong>{inhalt.address}</strong>
                <div>{inhalt.phoneDisplay}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {art === 'reservierungen' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Reservierungen</h1>
            <p>{inhalt.name} · {anfragen.length} {anfragen.length === 1 ? 'Eintrag' : 'Einträge'}</p>
            {anfragen.length === 0 ? <p>Noch keine Reservierung.</p> : null}
            {anfragen.map((a) => (
              <div className="antonio-druck-karte" key={a.id}>
                <p><strong>{a.status === 'neu' ? 'Wartet' : 'Bestätigt'} · {a.name}</strong> · {a.telefon}</p>
                <p>{a.tag} um {a.uhrzeit} · {a.personen} Personen</p>
                {a.zeilen.length ? <p>{antonioAnfrageVorbestellHinweis(a)}</p> : null}
                {a.notiz ? <p>Notiz: {a.notiz}</p> : null}
              </div>
            ))}
          </div>
        </div>
      )}

      {art === 'bestellungen' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Bestellungen</h1>
            <p>{inhalt.name} · {bestellungen.length} {bestellungen.length === 1 ? 'Eintrag' : 'Einträge'}</p>
            {bestellungen.length === 0 ? <p>Noch keine Bestellung.</p> : null}
            {bestellungen.map((b) => (
              <div className="antonio-druck-karte" key={b.id}>
                <p><strong>{b.status === 'neu' ? 'Wartet' : 'Bestätigt'} · {b.name}</strong> · {b.telefon}</p>
                <p>Abholung {b.tag} um {b.uhrzeit} · {b.summe}</p>
                <p>{b.zeilen.map((z) => `${z.anzahl} × ${z.nr ? `${z.nr} ` : ''}${z.name}`).join(', ')}</p>
                {b.notiz ? <p>Notiz: {b.notiz}</p> : null}
              </div>
            ))}
          </div>
        </div>
      )}

      {art === 'kunden' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Kunden</h1>
            <p>{inhalt.name} · {kunden.length} {kunden.length === 1 ? 'Gast' : 'Gäste'}</p>
            {kunden.length === 0 ? <p>Noch kein Gast.</p> : (
              <table className="antonio-liste">
                <thead>
                  <tr><th>Name</th><th>Telefon</th><th>Zuletzt</th><th>Notiz</th></tr>
                </thead>
                <tbody>
                  {kunden.map((k) => (
                    <tr key={k.id}>
                      <td>{k.name}</td>
                      <td>{k.telefon}</td>
                      <td>{k.zuletzt.slice(0, 10)}</td>
                      <td>{k.notiz || '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {art === 'feedback' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Feedback</h1>
            <p>{inhalt.name} · {feedbackStand.anzahl} Stimmen · Besuch {antonioSchnittText(feedbackStand.besuch)} · Essen {antonioSchnittText(feedbackStand.essen)}</p>
            {feedbacks.length === 0 ? <p>Noch kein Feedback.</p> : null}
            {feedbacks.map((f) => (
              <div className="antonio-druck-karte" key={f.id}>
                <p><strong>{f.status === 'neu' ? 'Neu' : 'Fertig'} · {f.name}</strong> · {f.telefon}</p>
                {antonioFeedbackZeilen(f).map((zeile) => (
                  <p key={`${f.id}-${zeile}`}>{zeile}</p>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {art === 'protokoll' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Protokoll</h1>
            <p>{inhalt.name} · wer hat reserviert, bestätigt, zurückgesetzt oder gelöscht.</p>
            {protokoll.length === 0 ? <p>Noch kein Eintrag.</p> : (
              <table className="antonio-liste">
                <thead>
                  <tr><th>Zeit</th><th>Wer</th><th>Was</th><th>Gast</th></tr>
                </thead>
                <tbody>
                  {protokoll.map((eintrag) => (
                    <tr key={eintrag.id}>
                      <td>{eintrag.zeit.slice(0, 16).replace('T', ' ')}</td>
                      <td>{eintrag.wer} · {eintrag.werArt === 'gast' ? 'Gast' : 'Team'}</td>
                      <td>{antonioProtokollZeile(eintrag)}</td>
                      <td>{eintrag.gastName}{eintrag.gastTelefon ? ` · ${eintrag.gastTelefon}` : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      <AntonioCopyrightFuss hell />
      <div className="seitenfuss" />
    </div>
  )
}
