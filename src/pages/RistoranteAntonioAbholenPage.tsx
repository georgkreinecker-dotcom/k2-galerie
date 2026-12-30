import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { RISTORANTE_ANTONIO_KUNDE, antonioGastPfad, antonioGerichtZeile, antonioTagIso } from '../config/ristoranteAntonio'
import AntonioAlltagZurueck, { useAntonioVonAlltag } from '../components/AntonioAlltagZurueck'
import AntonioAngeboteListe from '../components/AntonioAngeboteListe'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import AntonioWhatsAppKnopf from '../components/AntonioWhatsAppKnopf'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'
import { antonioHandyZiele } from '../utils/antonioInhalt'
import {
  ANTONIO_BESTELLUNG_EVENT,
  antonioAbholKarte,
  antonioAbholSumme,
  antonioAbholzeiten,
  antonioBestellungStandText,
  antonioGastBestellungZuruecksetzen,
  antonioGerichtSchluessel,
  antonioNaechsterAbholtag,
  antonioNeueBestellungId,
  antonioZeileAusGericht,
  loadAntonioGastBestellung,
  saveAntonioBestellung,
  type AntonioBestellung,
  type AntonioBestellzeile,
} from '../utils/antonioBestellung'
import { antonioFormularWert } from '../utils/antonioFormular'
import { antonioBestellungAnLokalText, antonioWhatsAppSenden } from '../utils/antonioWhatsApp'
import { ANTONIO_KUNDEN_EVENT } from '../utils/antonioKunden'
import { antonioGastStandAufDiesemGeraet, antonioStammgastGruss } from '../utils/antonioGastStand'

/** Gäste bestellen Gerichte zum Mitnehmen. Pizza steht oben. */
export default function RistoranteAntonioAbholenPage() {
  const { inhalt } = useAntonioInhalt()
  const vonAlltag = useAntonioVonAlltag()
  useAntonioGastTitel('Zum Mitnehmen')
  const [jetzt, setJetzt] = useState(() => new Date())
  const karte = useMemo(() => antonioAbholKarte(inhalt.karte), [inhalt.karte])
  const startTag = useMemo(() => antonioNaechsterAbholtag(inhalt, jetzt), [inhalt, jetzt])
  const [korb, setKorb] = useState<AntonioBestellzeile[]>([])
  const [name, setName] = useState('')
  const [telefon, setTelefon] = useState('')
  const [tag, setTag] = useState(startTag)
  const zeiten = useMemo(() => antonioAbholzeiten(inhalt, tag, jetzt), [inhalt, tag, jetzt])
  const [uhrzeit, setUhrzeit] = useState('')
  const [notiz, setNotiz] = useState('')
  const [fehler, setFehler] = useState('')
  const [bestellung, setBestellung] = useState<AntonioBestellung | null>(() => loadAntonioGastBestellung())
  const [whatsappStand, setWhatsappStand] = useState('')
  const gewaehlteZeit = zeiten.includes(uhrzeit) ? uhrzeit : (zeiten[0] ?? '')
  const summe = antonioAbholSumme(korb)
  const handyZiele = useMemo(() => antonioHandyZiele(inhalt), [inhalt])
  const [gastStand, setGastStand] = useState(() => antonioGastStandAufDiesemGeraet())
  const stammgastGruss = antonioStammgastGruss(gastStand)

  useEffect(() => {
    const takt = window.setInterval(() => setJetzt(new Date()), 60_000)
    return () => window.clearInterval(takt)
  }, [])

  useEffect(() => {
    if (tag < antonioTagIso(jetzt)) setTag(startTag)
  }, [jetzt, tag, startTag])

  useEffect(() => {
    const laden = () => {
      setBestellung(loadAntonioGastBestellung())
      setGastStand(antonioGastStandAufDiesemGeraet())
    }
    window.addEventListener(ANTONIO_BESTELLUNG_EVENT, laden)
    window.addEventListener(ANTONIO_KUNDEN_EVENT, laden)
    window.addEventListener('storage', laden)
    return () => {
      window.removeEventListener(ANTONIO_BESTELLUNG_EVENT, laden)
      window.removeEventListener(ANTONIO_KUNDEN_EVENT, laden)
      window.removeEventListener('storage', laden)
    }
  }, [])

  useEffect(() => {
    if (name || telefon) return
    const kunde = gastStand.kunde
    if (!kunde) return
    setName(kunde.name)
    setTelefon(kunde.telefon)
  }, [gastStand.kunde, name, telefon])

  function anzahlVon(schluessel: string): number {
    return korb.find((z) => antonioGerichtSchluessel(z) === schluessel)?.anzahl ?? 0
  }

  function setzen(gericht: { nr: string; name: string; preis: string }, anzahl: number) {
    const schluessel = antonioGerichtSchluessel(gericht)
    setKorb((prev) => {
      const ohne = prev.filter((z) => antonioGerichtSchluessel(z) !== schluessel)
      if (anzahl < 1) return ohne
      return [...ohne, antonioZeileAusGericht({ ...gericht, note: '', menge: '' }, Math.min(20, anzahl))]
    })
    setFehler('')
  }

  function absenden(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const nameWert = (antonioFormularWert(form, 'name') || name).trim()
    const telefonWert = (antonioFormularWert(form, 'telefon') || telefon).trim()
    const tagWert = antonioFormularWert(form, 'tag') || tag
    const notizWert = (antonioFormularWert(form, 'notiz') || notiz).trim()
    setName(nameWert)
    setTelefon(telefonWert)
    setTag(tagWert)
    setNotiz(notizWert)
    const zumFormular = () => {
      document.getElementById('abholen-daten')?.scrollIntoView({ block: 'start' })
    }
    if (korb.length === 0) {
      setFehler('Bitte zuerst ein Gericht wählen.')
      return
    }
    if (!nameWert) {
      setFehler('Bitte den Namen eintragen.')
      zumFormular()
      return
    }
    if (!telefonWert) {
      setFehler('Bitte die Telefonnummer eintragen.')
      zumFormular()
      return
    }
    if (!tagWert || !gewaehlteZeit) {
      setFehler('Für diesen Tag ist keine Abholung möglich.')
      zumFormular()
      return
    }
    const gespeichert = saveAntonioBestellung({
      id: antonioNeueBestellungId(),
      erstellt: new Date().toISOString(),
      name: nameWert,
      telefon: telefonWert,
      tag: tagWert,
      uhrzeit: gewaehlteZeit,
      notiz: notizWert,
      zeilen: korb,
      summe,
      status: 'neu',
    })
    setKorb([])
    setBestellung(gespeichert)
    setFehler('')
    const ziel = handyZiele[0]?.telefon
    if (ziel) {
      void antonioWhatsAppSenden(ziel, antonioBestellungAnLokalText(gespeichert, inhalt.name)).then((ergebnis) => {
        if (ergebnis === 'kopiert') setWhatsappStand('Der WhatsApp-Text wurde kopiert. Am Handy öffnet sich WhatsApp.')
        else if (ergebnis === 'whatsapp') setWhatsappStand('WhatsApp ist geöffnet. Bitte die Nachricht dort senden.')
      })
    }
  }

  return (
    <div className="antonio-ab">
      <style>{`
        .antonio-ab { min-height: 100vh; background: #1a120e; color: #f6efe6; font-family: "Palatino Linotype", Palatino, Georgia, serif; padding-bottom: 5.4rem; }
        .antonio-ab-kopf { max-width: 42rem; margin: 0 auto; padding: 1.2rem 1.1rem 0.4rem; text-align: center; }
        .antonio-ab-kopf a { color: #f0dcc8; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-ab-kopf h1 { margin: 0.5rem 0 0.2rem; font-weight: 500; font-size: clamp(1.8rem, 5vw, 2.4rem); }
        .antonio-ab-kopf p { margin: 0.3rem 0 0; color: #f0dcc8; }
        .antonio-ab-shell { max-width: 42rem; margin: 0 auto; padding: 0.6rem 1.1rem 6.5rem; }
        .antonio-ab-karte { background: #fffaf4; color: #1c1a18; border-radius: 16px; padding: 1rem 1.05rem 1.15rem; margin-top: 0.9rem; }
        .antonio-ab-karte h2 { margin: 0 0 0.45rem; font-size: 1.25rem; font-weight: 500; }
        .antonio-ab-sprung { display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.35rem 0 0.2rem; }
        .antonio-ab-sprung a { font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.78rem; font-weight: 700; color: #1a120e; background: #efe6db; border-radius: 999px; padding: 0.28rem 0.6rem; text-decoration: none; }
        .antonio-ab-zeile { display: grid; grid-template-columns: 1fr auto; gap: 0.6rem; align-items: center; padding: 0.55rem 0; border-bottom: 1px solid #eadfd2; }
        .antonio-ab-zeile strong { display: block; font-size: 1.02rem; }
        .antonio-ab-zeile span { color: #5c5650; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.88rem; }
        .antonio-ab-menge { display: flex; align-items: center; gap: 0.35rem; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-ab-menge button { width: 2.1rem; height: 2.1rem; border: 0; border-radius: 999px; background: #c45c26; color: #fff; font-weight: 700; cursor: pointer; }
        .antonio-ab-menge button.leer { background: #efe6db; color: #1a120e; }
        .antonio-ab-form { display: grid; gap: 0.65rem; }
        .antonio-ab-form label { font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.85rem; font-weight: 700; }
        .antonio-ab-form input, .antonio-ab-form textarea, .antonio-ab-form select {
          width: 100%; box-sizing: border-box; margin-top: 0.2rem; padding: 0.65rem 0.7rem;
          border: 1px solid #d7c8b8; border-radius: 10px; font: 1rem ui-sans-serif, system-ui, sans-serif; background: #fff; color: #1c1a18;
        }
        .antonio-ab-form input:-webkit-autofill {
          -webkit-text-fill-color: #1c1a18;
          box-shadow: 0 0 0 1000px #fff inset;
        }
        .antonio-ab-ok { background: #e8f6ee; border-radius: 12px; padding: 0.9rem 1rem; }
        .antonio-ab-fuss {
          position: fixed;
          left: 0.7rem;
          right: 0.7rem;
          bottom: calc(0.7rem + env(safe-area-inset-bottom));
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.6rem;
          max-width: 42rem;
          margin: 0 auto;
          padding: 0.65rem 0.75rem;
          border-radius: 16px;
          background: #2a1812;
          color: #fff;
          box-shadow: 0 8px 24px rgba(0,0,0,0.28);
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .antonio-ab-senden { background: #c45c26; color: #fff; border: 0; border-radius: 999px; padding: 0.75rem 1.15rem; font-weight: 700; cursor: pointer; }
        .antonio-ab-meta { margin: 0.2rem 0; font-family: ui-sans-serif, system-ui, sans-serif; }
      `}</style>

      <AntonioAlltagZurueck />
      <div className="antonio-ab-kopf">
        <Link to={antonioGastPfad(RISTORANTE_ANTONIO_KUNDE, vonAlltag)}>← Zurück zum Lokal</Link>
        <h1>Zum Mitnehmen</h1>
        {stammgastGruss ? <p>{stammgastGruss}</p> : null}
        <p>Bitte Gerichte und Abholzeit wählen. Telefonisch erreichen Sie uns unter {inhalt.phoneDisplay}.</p>
      </div>

      <main className="antonio-ab-shell">
        {bestellung ? (
          <section className="antonio-ab-karte">
            <div className="antonio-ab-ok">
              <strong>{antonioBestellungStandText(bestellung.status)}</strong>
              <p className="antonio-ab-meta">
                {bestellung.name}, Abholung {bestellung.tag} um {bestellung.uhrzeit}. Summe {bestellung.summe}.
              </p>
              <p className="antonio-ab-meta">
                {bestellung.status === 'bestaetigt'
                  ? 'Die Bestellung wird zur angegebenen Zeit bereitgestellt.'
                  : 'Das Lokal bestätigt die Bestellung in Kürze.'}
                {handyZiele.length > 0
                  ? ' Bitte senden Sie die WhatsApp-Nachricht an das Lokal.'
                  : ` Bitte rufen Sie uns unter ${inhalt.phoneDisplay} an.`}
              </p>
              {whatsappStand ? <p className="antonio-ab-meta">{whatsappStand}</p> : null}
              {handyZiele.map((ziel) => (
                <AntonioWhatsAppKnopf
                  key={`${ziel.name}-${ziel.telefon}`}
                  telefon={ziel.telefon}
                  text={antonioBestellungAnLokalText(bestellung, inhalt.name)}
                  label={`Per WhatsApp an ${ziel.name}`}
                />
              ))}
              <button
                className="antonio-ab-senden"
                type="button"
                onClick={() => {
                  antonioGastBestellungZuruecksetzen()
                  setBestellung(null)
                  setWhatsappStand('')
                }}
              >
                Neue Bestellung
              </button>
            </div>
          </section>
        ) : null}

        <section className="antonio-ab-karte">
          <h2>Gerichte</h2>
          <nav className="antonio-ab-sprung" aria-label="Bereiche zum Bestellen">
            {karte.map((block, i) => (
              <a key={`${block.titel}-${i}`} href={`#abholen-${i}`}>{block.titel}</a>
            ))}
          </nav>
          {karte.map((block, i) => (
            <div key={`${block.titel}-${i}`} id={`abholen-${i}`}>
              <h3 style={{ margin: '0.9rem 0 0.2rem', fontWeight: 500 }}>{block.titel}</h3>
              {block.gerichte.filter((g) => g.name.trim()).map((g, gi) => {
                const schluessel = antonioGerichtSchluessel(g)
                const anzahl = anzahlVon(schluessel)
                return (
                  <div className="antonio-ab-zeile" key={`${schluessel}-${gi}`}>
                    <div>
                      <strong>{antonioGerichtZeile(g)}</strong>
                      {g.note ? <span>{g.note}</span> : null}
                    </div>
                    <div className="antonio-ab-menge">
                      <button type="button" className={anzahl ? '' : 'leer'} onClick={() => setzen(g, anzahl - 1)} aria-label={`${g.name} weniger`}>−</button>
                      <strong>{anzahl}</strong>
                      <button type="button" onClick={() => setzen(g, anzahl + 1)} aria-label={`${g.name} dazu`}>+</button>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </section>

        <section className="antonio-ab-karte" id="abholen-daten">
          <h2>Abholung</h2>
          {korb.length === 0 ? <p className="antonio-ab-meta">Noch keine Auswahl. Die Pizzen stehen oben.</p> : (
            <ul className="antonio-ab-meta">
              {korb.map((z) => (
                <li key={antonioGerichtSchluessel(z)}>{z.anzahl} × {z.nr ? `${z.nr} ` : ''}{z.name} · {z.preis}</li>
              ))}
            </ul>
          )}
          <p className="antonio-ab-meta"><strong>Summe {summe}</strong></p>
          <form id="antonio-abholen-form" className="antonio-ab-form" onSubmit={absenden}>
            <label>Name<input name="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
            <label>Telefon<input name="telefon" value={telefon} onChange={(e) => setTelefon(e.target.value)} autoComplete="tel" /></label>
            <label>Tag<input name="tag" type="date" min={antonioTagIso(jetzt)} value={tag} onChange={(e) => { setTag(e.target.value); setUhrzeit('') }} /></label>
            <label>
              Uhrzeit
              <select value={gewaehlteZeit} onChange={(e) => setUhrzeit(e.target.value)}>
                {zeiten.length === 0 ? <option value="">Für diesen Tag ist keine Abholung möglich</option> : null}
                {zeiten.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </label>
            <label>Notiz<textarea name="notiz" rows={2} value={notiz} onChange={(e) => setNotiz(e.target.value)} placeholder="Ohne Zwiebel, extra scharf oder weitere Hinweise" /></label>
            {fehler ? <p className="antonio-ab-meta" style={{ color: '#b54a1e' }}>{fehler}</p> : null}
            <button className="antonio-ab-senden" type="submit">Bestellung absenden</button>
          </form>
        </section>

        <section className="antonio-ab-karte">
          <h2>Aktionen, Spezialangebote, Empfehlungen</h2>
          <AntonioAngeboteListe angebote={inhalt.angebote} />
        </section>
      </main>

      <div style={{ paddingBottom: '6.5rem' }}>
        <AntonioCopyrightFuss />
      </div>

      {bestellung ? null : (
        <div className="antonio-ab-fuss">
          <span>{korb.length ? `${korb.reduce((n, z) => n + z.anzahl, 0)} gewählt · ${summe}` : 'Noch keine Auswahl'}</span>
          <button className="antonio-ab-senden" type="submit" form="antonio-abholen-form">Bestellung absenden</button>
        </div>
      )}
    </div>
  )
}
