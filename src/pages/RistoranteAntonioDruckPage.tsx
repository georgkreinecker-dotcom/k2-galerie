import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ANTONIO_FOTO_HINWEIS,
  RISTORANTE_ANTONIO_ADMIN,
  RISTORANTE_ANTONIO_KUNDE,
  RISTORANTE_ANTONIO_SPEISEKARTE,
  antonioDruckArt,
  antonioDruckIstListe,
  antonioSondertageSichtbar,
} from '../config/ristoranteAntonio'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'
import { antonioFotoPosition } from '../utils/antonioFotos'
import {
  AntonioDruckEinladung,
  AntonioDruckFlyer,
  AntonioDruckSocialMuster,
  AntonioDruckSpeisekarte,
  AntonioDruckTischkarte,
  AntonioMusterKarteAngebote,
} from '../components/AntonioDruckStuecke'
import {
  antonioSocialBeitraege,
  antonioSocialBildSpeichern,
  antonioSocialTextKopieren,
} from '../utils/antonioSocial'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import { antonioAnfrageVorbestellHinweis, loadAntonioAnfragen } from '../utils/antonioAnfrage'
import { loadAntonioBestellungen } from '../utils/antonioBestellung'
import { loadAntonioKunden } from '../utils/antonioKunden'
import { antonioKundeStand } from '../utils/antonioGastStand'
import {
  antonioFeedbackAnalyse,
  antonioFeedbackZeilen,
  antonioSchnittText,
  loadAntonioFeedback,
} from '../utils/antonioFeedback'
import { antonioProtokollZeile, loadAntonioProtokoll } from '../utils/antonioProtokoll'
import {
  ANTONIO_LIZENZ_AUSSTELLER_EMAIL,
  ANTONIO_LIZENZ_AUSSTELLER_FIRMA,
  ANTONIO_LIZENZ_AUSSTELLER_NAME,
  antonioLizenzBestellSatzText,
  antonioLizenzBetragText,
  antonioLizenzMonatGueltig,
  antonioLizenzMonatRechnung,
  antonioLizenzMonatTitel,
  antonioLizenzRechnungDatum,
  antonioLizenzRechnungNr,
  antonioLizenzPlatzSatzText,
} from '../utils/antonioLizenz'
import { ANTONIO_VERTRAG_DATEI, antonioHandbuchHtml, loadAntonioHandbuch, loadAntonioHandbuchKapitel, type AntonioHandbuchKapitel } from '../utils/antonioHandbuch'
import { antonioKundenQrBild } from '../utils/antonioQr'
import AntonioKundenQr from '../components/AntonioKundenQr'

/** Ein Druckweg für alle Werbemittel. art= in der Adresse wählt das Stück. */
export default function RistoranteAntonioDruckPage() {
  const [params] = useSearchParams()
  const art = antonioDruckArt(params.get('art'))
  const { inhalt, bilder, fotoFokus } = useAntonioInhalt()
  const sondertage = antonioSondertageSichtbar(inhalt.urlaube)
  const [qr, setQr] = useState('')
  const [handbuch, setHandbuch] = useState<AntonioHandbuchKapitel[]>([])
  const [vertrag, setVertrag] = useState<AntonioHandbuchKapitel | null>(null)
  const [socialStand, setSocialStand] = useState('')
  const socialBeitraege = antonioSocialBeitraege(inhalt)
  useAntonioGastTitel('Druck')

  useEffect(() => {
    let cancelled = false
    void antonioKundenQrBild()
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

  useEffect(() => {
    if (art !== 'handbuch') return
    let cancelled = false
    void loadAntonioHandbuch().then((kapitel) => {
      if (!cancelled) setHandbuch(kapitel)
    })
    return () => {
      cancelled = true
    }
  }, [art])

  useEffect(() => {
    if (art !== 'vertrag') return
    let cancelled = false
    void loadAntonioHandbuchKapitel(ANTONIO_VERTRAG_DATEI).then((kapitel) => {
      if (!cancelled) setVertrag(kapitel)
    })
    return () => {
      cancelled = true
    }
  }, [art])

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
                      : art === 'handbuch'
                        ? 'Bedienerhandbuch'
                        : art === 'lizenz'
                          ? 'Rechnung'
                          : art === 'vertrag'
                            ? 'Vertrag Benützung und Inhaberschaft'
                            : 'Einladungskarte'
  const von = params.get('von')
  const zurueck = art === 'handbuch' || art === 'vertrag' || antonioDruckIstListe(art) || von === 'admin'
    ? { to: RISTORANTE_ANTONIO_ADMIN, text: 'Zurück zu Admin' }
    : von === 'gast'
      ? { to: RISTORANTE_ANTONIO_SPEISEKARTE, text: '← Speisekarte' }
      : { to: RISTORANTE_ANTONIO_KUNDE, text: '← Kundenseite' }
  const anfragen = loadAntonioAnfragen()
  const bestellungen = loadAntonioBestellungen()
  const kunden = loadAntonioKunden()
  const feedbacks = loadAntonioFeedback()
  const protokoll = loadAntonioProtokoll()
  const feedbackStand = antonioFeedbackAnalyse(feedbacks)
  const lizenzMonat = antonioLizenzMonatGueltig(params.get('monat'))
  const lizenzStand = antonioLizenzMonatRechnung(lizenzMonat, anfragen, bestellungen)

  return (
    <div className="antonio-druck">
      <style>{`
        .antonio-druck { min-height: 100vh; background: #efe6db; color: #1c1a18; font-family: "Palatino Linotype", Palatino, Georgia, serif; }
        .antonio-druck-bar {
          display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; justify-content: space-between;
          padding: max(0.7rem, env(safe-area-inset-top, 0px)) max(1rem, env(safe-area-inset-right, 0px)) 0.7rem max(1rem, env(safe-area-inset-left, 0px)); background: #1a120e; color: #f6efe6;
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
        .antonio-social-karte { background: #fff; border: 1px solid #e4d3c2; border-radius: 14px; overflow: hidden; }
        .antonio-social-karte h2 { margin: 0; padding: 0.75rem 0.85rem 0.2rem; font-size: 1.15rem; }
        .antonio-social-karte p { margin: 0.2rem 0.85rem; }
        .antonio-social-bild { background: #1a120e; overflow: hidden; position: relative; }
        .antonio-social-bild.post { aspect-ratio: 1 / 1; }
        .antonio-social-bild.story { aspect-ratio: 9 / 16; max-height: 420px; }
        .antonio-social-bild img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .antonio-social-text { white-space: pre-wrap; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.92rem; line-height: 1.45; margin: 0.6rem 0.85rem; }
        .antonio-social-knoepfe { display: flex; flex-wrap: wrap; gap: 0.45rem; padding: 0 0.85rem 0.9rem; }
        .antonio-social-knoepfe button {
          background: #c45c26; color: #fff; border: 0; border-radius: 999px;
          padding: 0.55rem 0.95rem; font-weight: 700; cursor: pointer;
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .antonio-qr { width: 140px; height: 140px; display: block; margin: 0.6rem 0; }
        .antonio-druck-pflege { margin: 0; font-size: 0.82rem; color: #f0dcc8; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-fuss { margin-top: 1rem; font-size: 0.85rem; color: #5c5650; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-druck-hinweis { margin: 0; font-size: 0.82rem; color: #f0dcc8; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-liste { width: 100%; border-collapse: collapse; margin-top: 0.8rem; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.92rem; }
        .antonio-liste th, .antonio-liste td { border-bottom: 1px solid #e4d3c2; text-align: left; padding: 0.4rem 0.35rem; vertical-align: top; }
        .antonio-liste th { color: #5c5650; font-size: 0.78rem; }
        .antonio-rechnung-kopf { display: flex; justify-content: space-between; gap: 1.2rem; margin: 0.9rem 0 1rem; }
        .antonio-rechnung-kopf p { margin: 0.12rem 0; }
        .antonio-rechnung-meta { margin: 0.4rem 0 0.8rem; }
        .antonio-rechnung-summe { margin-top: 0.8rem; font-size: 1.15rem; }
        @media (max-width: 720px) {
          .antonio-rechnung-kopf { flex-direction: column; }
        }
        .antonio-druck-karte { border: 1px solid #e4d3c2; border-radius: 10px; padding: 0.65rem 0.75rem; margin-top: 0.55rem; }
        .antonio-druck-karte p { margin: 0.15rem 0; }
        .antonio-handbuch h1 { font-size: 1.55rem; margin: 0 0 0.35rem; }
        .antonio-handbuch h2 { font-size: 1.05rem; margin: 0.7rem 0 0.2rem; }
        .antonio-handbuch p, .antonio-handbuch li { margin: 0.18rem 0; line-height: 1.4; font-size: 0.95rem; }
        .antonio-handbuch ul { margin: 0.2rem 0 0.4rem; padding-left: 1.15rem; }
        .antonio-handbuch-kapitel + .antonio-handbuch-kapitel { margin-top: 1.1rem; padding-top: 0.8rem; border-top: 1px solid #e4d3c2; }
        .antonio-seitenumbruch { height: 0; }
        .antonio-handbuch-muster { margin: 1.2rem auto 0; width: min(210mm, 100%); }
        .antonio-muster-kicker {
          margin: 0 0 0.45rem; padding: 0 0.2rem;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.82rem; font-weight: 700; letter-spacing: 0.04em;
          color: #5c4033; text-transform: uppercase;
        }
        .antonio-handbuch-muster .antonio-blatt { margin-top: 0; }
        @media print {
          @page { margin: 10mm 12mm 14mm 12mm; }
          .antonio-druck { background: #fff; }
          .antonio-druck-bar { display: none !important; }
          .antonio-blatt { box-shadow: none; margin: 0; width: 100%; }
          .seitenfuss { position: fixed; bottom: 0; left: 0; right: 0; text-align: center; font-size: 9pt; color: #5c5650; }
          .seitenfuss::after { content: "Seite " counter(page); }
          .antonio-handbuch h1 { font-size: 14pt; }
          .antonio-handbuch h2 { font-size: 11pt; margin: 0.35rem 0 0.12rem; }
          .antonio-handbuch p, .antonio-handbuch li { font-size: 10.5pt; line-height: 1.4; }
          .antonio-handbuch-kapitel { break-inside: avoid; }
          .antonio-handbuch-kapitel + .antonio-handbuch-kapitel { margin-top: 0.55rem; padding-top: 0.4rem; }
          .antonio-seitenumbruch { break-before: page; }
          .antonio-handbuch-muster { break-before: page; margin-top: 0; }
        }
        @media (max-width: 720px) {
          .antonio-karte-grid, .antonio-social { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="antonio-druck-bar">
        <Link to={zurueck.to}>{zurueck.text}</Link>
        <strong>{von === 'gast' ? titel : `${titel} · Entwurf`}</strong>
        {art === 'social' ? (
          <p className="antonio-druck-hinweis">Text kopieren, Bild speichern, dann bei Facebook oder Instagram einfügen. Auf dem Bild sitzt der Kunden-QR.</p>
        ) : (
          <>
            {art === 'vertrag' ? (
              <p className="antonio-druck-pflege">Derselbe Text wie im Handbuch. Eine Quelle.</p>
            ) : von === 'admin' || antonioDruckIstListe(art) || art === 'handbuch' ? (
              <p className="antonio-druck-pflege">Diese Drucksorte nimmt den aktuellen Stand aus Drucksorten, Lokal und Karte.</p>
            ) : null}
            <p className="antonio-druck-hinweis">Im Druckfenster bitte Als PDF wählen oder drucken.</p>
            <button type="button" onClick={() => window.print()}>Drucken / PDF</button>
          </>
        )}
      </div>

      {art === 'einladung' && (
        <AntonioDruckEinladung inhalt={inhalt} bilder={bilder} fotoFokus={fotoFokus} qr={qr} sondertage={sondertage} />
      )}

      {art === 'flyer' && (
        <AntonioDruckFlyer inhalt={inhalt} bilder={bilder} fotoFokus={fotoFokus} qr={qr} sondertage={sondertage} />
      )}

      {art === 'speisekarte' && (
        <AntonioDruckSpeisekarte inhalt={inhalt} bilder={bilder} fotoFokus={fotoFokus} qr={qr} />
      )}

      {art === 'tischkarte' && (
        <AntonioDruckTischkarte inhalt={inhalt} bilder={bilder} fotoFokus={fotoFokus} qr={qr} />
      )}

      {art === 'social' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Social Media</h1>
            <p>Fertige Beiträge aus dem aktuellen Stand vom Lokal. Die App postet nicht selbst. Text kopieren, Bild speichern, dann bei Facebook oder Instagram einfügen.</p>
            <AntonioKundenQr qr={qr} />
            {socialStand ? <p><strong>{socialStand}</strong></p> : null}
            <p className="antonio-fuss">{ANTONIO_FOTO_HINWEIS}</p>
          </div>
          <div className="antonio-social">
            {socialBeitraege.map((beitrag) => (
              <div className="antonio-social-karte" key={beitrag.id}>
                <h2>{beitrag.titel}</h2>
                <p>{beitrag.zweck}</p>
                <div className={`antonio-social-bild ${beitrag.format}`}>
                  <img
                    src={bilder[beitrag.slot]}
                    alt={beitrag.titel}
                    style={{ objectPosition: antonioFotoPosition(fotoFokus[beitrag.slot], beitrag.slot) }}
                  />
                </div>
                <p className="antonio-social-text">{beitrag.text}</p>
                <div className="antonio-social-knoepfe">
                  <button
                    type="button"
                    onClick={() => {
                      void antonioSocialTextKopieren(beitrag.text).then((ok) => {
                        setSocialStand(ok ? 'Text kopiert. Jetzt bei Facebook oder Instagram einfügen.' : 'Text konnte nicht kopiert werden.')
                      })
                    }}
                  >
                    Text kopieren
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void antonioSocialBildSpeichern(
                        bilder[beitrag.slot],
                        fotoFokus[beitrag.slot],
                        beitrag.format,
                        `antonio-${beitrag.id}-${beitrag.format}.jpg`,
                        qr,
                      ).then((ok) => {
                        setSocialStand(ok ? 'Bild gespeichert. Danach den Text einfügen.' : 'Bild konnte nicht gespeichert werden.')
                      })
                    }}
                  >
                    Bild speichern
                  </button>
                </div>
              </div>
            ))}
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
                  <tr><th>Name</th><th>Telefon</th><th>Besuche</th><th>Letzter Besuch</th><th>Stammgast</th><th>Notiz</th></tr>
                </thead>
                <tbody>
                  {kunden.map((k) => {
                    const stand = antonioKundeStand(k)
                    return (
                    <tr key={k.id}>
                      <td>{k.name}</td>
                      <td>{k.telefon}</td>
                      <td>{stand.besuche}</td>
                      <td>{stand.letzterBesuch || '–'}</td>
                      <td>{stand.stammgast ? 'ja' : 'nein'}</td>
                      <td>{k.notiz || '–'}</td>
                    </tr>
                    )
                  })}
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

      {art === 'handbuch' && (
        <>
          <div className="antonio-blatt antonio-handbuch">
            <div className="innen">
              {handbuch.length === 0 ? <p>Handbuch wird geladen.</p> : handbuch.map((kapitel) => (
                <div
                  className="antonio-handbuch-kapitel"
                  key={kapitel.datei}
                  dangerouslySetInnerHTML={{ __html: antonioHandbuchHtml(kapitel.text) }}
                />
              ))}
            </div>
          </div>
          {handbuch.length > 0 ? (
            <>
              <div className="antonio-handbuch-muster">
                <p className="antonio-muster-kicker">Muster: Speisekarte</p>
                <AntonioDruckSpeisekarte inhalt={inhalt} bilder={bilder} fotoFokus={fotoFokus} qr={qr} />
              </div>
              <div className="antonio-handbuch-muster">
                <p className="antonio-muster-kicker">Muster: Einladungskarte</p>
                <AntonioDruckEinladung inhalt={inhalt} bilder={bilder} fotoFokus={fotoFokus} qr={qr} sondertage={sondertage} />
              </div>
              <div className="antonio-handbuch-muster">
                <p className="antonio-muster-kicker">Muster: Flyer</p>
                <AntonioDruckFlyer inhalt={inhalt} bilder={bilder} fotoFokus={fotoFokus} qr={qr} sondertage={sondertage} />
              </div>
              <div className="antonio-handbuch-muster">
                <p className="antonio-muster-kicker">Muster: Tischkarte</p>
                <AntonioDruckTischkarte inhalt={inhalt} bilder={bilder} fotoFokus={fotoFokus} qr={qr} />
              </div>
              <div className="antonio-handbuch-muster">
                <p className="antonio-muster-kicker">Muster: Social Media</p>
                <AntonioDruckSocialMuster inhalt={inhalt} bilder={bilder} fotoFokus={fotoFokus} qr={qr} beitraege={socialBeitraege} />
              </div>
              <div className="antonio-handbuch-muster">
                <p className="antonio-muster-kicker">Musterseite: Speisekarte und Angebote</p>
                <AntonioMusterKarteAngebote inhalt={inhalt} qr={qr} />
              </div>
            </>
          ) : null}
        </>
      )}

      {art === 'vertrag' && von !== 'admin' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Vertrag Benützung und Inhaberschaft</h1>
            <p>Dieser Vertrag ist nur im Alltag.</p>
          </div>
        </div>
      )}

      {art === 'vertrag' && von === 'admin' && (
        <div className="antonio-blatt antonio-handbuch">
          <div className="innen">
            {vertrag ? (
              <div
                className="antonio-handbuch-kapitel"
                dangerouslySetInnerHTML={{
                  __html: antonioHandbuchHtml(vertrag.text.replace(/^\[SEITENUMBRUCH\]\s*/m, '')),
                }}
              />
            ) : (
              <p>Vertrag wird geladen.</p>
            )}
          </div>
        </div>
      )}

      {art === 'lizenz' && von !== 'admin' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Rechnung</h1>
            <p>Diese Rechnung ist nur im Alltag.</p>
          </div>
        </div>
      )}

      {art === 'lizenz' && von === 'admin' && (
        <div className="antonio-blatt">
          <div className="innen">
            <h1>Rechnung</h1>
            <div className="antonio-rechnung-kopf">
              <div>
                <p><strong>Aussteller</strong></p>
                <p>{ANTONIO_LIZENZ_AUSSTELLER_NAME}</p>
                <p>{ANTONIO_LIZENZ_AUSSTELLER_FIRMA}</p>
                <p>{ANTONIO_LIZENZ_AUSSTELLER_EMAIL}</p>
              </div>
              <div>
                <p><strong>Rechnungsempfänger</strong></p>
                <p>{inhalt.name}</p>
                <p>{inhalt.address}</p>
                <p>{inhalt.city}</p>
              </div>
            </div>
            <p className="antonio-rechnung-meta"><strong>Rechnungsnr.:</strong> {antonioLizenzRechnungNr(lizenzMonat)} · <strong>Datum:</strong> {antonioLizenzRechnungDatum(lizenzMonat)}</p>
            <p>Leistung: Benützung der App Ristorante Antonio im {antonioLizenzMonatTitel(lizenzMonat)}. Nur bestätigte Vorgänge.</p>
            <table className="antonio-liste">
              <thead>
                <tr><th>Pos</th><th>Bezeichnung</th><th>Menge</th><th>Betrag</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td>{antonioLizenzBestellSatzText()} auf bestätigte Bestellungen ({antonioLizenzBetragText(lizenzStand.bestellSummeEuro)})</td>
                  <td>1</td>
                  <td>{antonioLizenzBetragText(lizenzStand.bestellGebuehrEuro)}</td>
                </tr>
                <tr>
                  <td>2</td>
                  <td>{antonioLizenzPlatzSatzText()} pro Reservierungsplatz ohne Bestellung</td>
                  <td>{lizenzStand.plaetze}</td>
                  <td>{antonioLizenzBetragText(lizenzStand.platzGebuehrEuro)}</td>
                </tr>
              </tbody>
            </table>
            <p className="antonio-rechnung-summe"><strong>Gesamtbetrag: {antonioLizenzBetragText(lizenzStand.gesamtEuro)}</strong></p>
            <p>Zahlbar innerhalb von 14 Tagen nach Rechnungsdatum ohne Abzug.</p>
            <p><strong>Zahlung per Überweisung</strong></p>
            {inhalt.lizenzIban.trim() ? (
              <>
                <p>{inhalt.lizenzKontoinhaber.trim() || ANTONIO_LIZENZ_AUSSTELLER_NAME}</p>
                <p>IBAN {inhalt.lizenzIban.trim()}</p>
                {inhalt.lizenzBic.trim() ? <p>BIC {inhalt.lizenzBic.trim()}</p> : null}
                <p>Verwendungszweck: {antonioLizenzRechnungNr(lizenzMonat)}</p>
              </>
            ) : (
              <p>Konto fehlt noch. Im Alltag unter Lokal eintragen.</p>
            )}
            {lizenzStand.zeilen.length === 0 ? (
              <p>In diesem Monat noch kein bestätigter Vorgang.</p>
            ) : (
              <>
                <p><strong>Leistungsnachweis</strong></p>
                <table className="antonio-liste">
                  <thead>
                    <tr><th>Tag</th><th>Gast</th><th>Vorgang</th><th>Gebühr</th></tr>
                  </thead>
                  <tbody>
                    {lizenzStand.zeilen.map((zeile) => (
                      <tr key={zeile.id}>
                        <td>{zeile.tag}</td>
                        <td>{zeile.name}</td>
                        <td>{zeile.text}</td>
                        <td>{antonioLizenzBetragText(zeile.gebuehrEuro)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
            <p>{ANTONIO_LIZENZ_AUSSTELLER_NAME} · {ANTONIO_LIZENZ_AUSSTELLER_FIRMA}</p>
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
