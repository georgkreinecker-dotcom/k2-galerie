import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ANTONIO_FOTO_HINWEIS,
  ANTONIO_FOTO_SLOTS,
  ANTONIO_TEXT_ABHOLEN,
  ANTONIO_TEXT_VORBESTELLEN,
  antonioFotoHatBild,
  RISTORANTE_ANTONIO_ABHOLEN,
  RISTORANTE_ANTONIO_GALERIE,
  RISTORANTE_ANTONIO_SPEISEKARTE,
  RISTORANTE_ANTONIO_RUECKMELDUNG,
  antonioGastPfad,
  antonioHeute,
  antonioSondertageSichtbar,
  antonioSondertagText,
  antonioTagIso,
} from '../config/ristoranteAntonio'
import AntonioAlltagZurueck, { useAntonioVonAlltag } from '../components/AntonioAlltagZurueck'
import AntonioAngeboteListe from '../components/AntonioAngeboteListe'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import AntonioGastLeiste from '../components/AntonioGastLeiste'
import AntonioKarteOrt from '../components/AntonioKarteOrt'
import AntonioBestellKarte from '../components/AntonioBestellKarte'
import AntonioAufBildschirm from '../components/AntonioAufBildschirm'
import AntonioKundenseiteTeilen from '../components/AntonioKundenseiteTeilen'
import AntonioWhatsAppKnopf from '../components/AntonioWhatsAppKnopf'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'
import { antonioFotoPosition } from '../utils/antonioFotos'
import { antonioHandyZiele } from '../utils/antonioInhalt'
import { antonioSocialProfilOeffnen, antonioSocialUrlSauber } from '../utils/antonioSocial'
import {
  ANTONIO_ANFRAGE_EVENT,
  antonioAnfrageStandText,
  antonioAnfrageVorbestellHinweis,
  antonioGastAnfrageZuruecksetzen,
  antonioNeueAnfrageId,
  antonioTischAnfrageFehler,
  loadAntonioGastAnfrage,
  saveAntonioAnfrage,
  type AntonioAnfrage,
} from '../utils/antonioAnfrage'
import {
  ANTONIO_BESTELLUNG_EVENT,
  antonioGerichtSchluessel,
  antonioTischSumme,
  antonioTischVorbestellKarte,
  antonioZeileAusGericht,
  type AntonioBestellzeile,
} from '../utils/antonioBestellung'
import { antonioFormularWert } from '../utils/antonioFormular'
import { antonioReservierungAnLokalText, antonioWhatsAppSenden } from '../utils/antonioWhatsApp'
import { ANTONIO_KUNDEN_EVENT } from '../utils/antonioKunden'
import {
  antonioGastStandAufDiesemGeraet,
  antonioStammgastGruss,
  antonioWiederKnopf,
  antonioWiederSatz,
} from '../utils/antonioGastStand'

/**
 * Kundenseite für Gäste. Liest den Stand aus dem Admin.
 * Reservierung bleibt auf diesem Gerät – es geht noch nichts raus.
 */
export default function RistoranteAntonioPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const vonAlltag = useAntonioVonAlltag()
  const { inhalt, bilder, fotoFokus } = useAntonioInhalt()
  const facebookUrl = antonioSocialUrlSauber(inhalt.facebook)
  const instagramUrl = antonioSocialUrlSauber(inhalt.instagram)
  const [jetzt, setJetzt] = useState(() => new Date())
  const [socialStand, setSocialStand] = useState('')
  const heute = useMemo(() => antonioHeute(jetzt, inhalt), [jetzt, inhalt])
  const sondertage = useMemo(() => antonioSondertageSichtbar(inhalt.urlaube, jetzt), [inhalt, jetzt])
  const [name, setName] = useState('')
  const [telefon, setTelefon] = useState('')
  const [datum, setDatum] = useState(() => antonioTagIso())
  const [uhrzeit, setUhrzeit] = useState('18:30')
  const [personen, setPersonen] = useState('2')
  const [notiz, setNotiz] = useState('')
  const [anfrage, setAnfrage] = useState<AntonioAnfrage | null>(() => loadAntonioGastAnfrage())
  const [fehler, setFehler] = useState('')
  const [whatsappStand, setWhatsappStand] = useState('')
  const [vorbestellen, setVorbestellen] = useState(false)
  const [korb, setKorb] = useState<AntonioBestellzeile[]>([])
  const vorbestellKarte = useMemo(() => antonioTischVorbestellKarte(inhalt.karte), [inhalt.karte])
  const korbSumme = useMemo(() => antonioTischSumme(korb), [korb])
  const handyZiele = useMemo(() => antonioHandyZiele(inhalt), [inhalt])
  const [gastStand, setGastStand] = useState(() => antonioGastStandAufDiesemGeraet())
  const stammgastGruss = antonioStammgastGruss(gastStand)
  const wiederSatz = antonioWiederSatz(gastStand)
  const wiederKnopf = antonioWiederKnopf(gastStand)
  useAntonioGastTitel()

  useEffect(() => {
    const takt = window.setInterval(() => setJetzt(new Date()), 60_000)
    return () => window.clearInterval(takt)
  }, [])

  useEffect(() => {
    const heuteIso = antonioTagIso(jetzt)
    if (!datum || datum < heuteIso) setDatum(heuteIso)
  }, [jetzt, datum])

  useEffect(() => {
    const id = location.hash.replace('#', '')
    if (!id) return
    if (id === 'karte') {
      navigate(antonioGastPfad(RISTORANTE_ANTONIO_SPEISEKARTE, vonAlltag), { replace: true })
      return
    }
    if (id === 'vorbestellen') {
      setVorbestellen(true)
      const tisch = document.getElementById('tisch')
      if (tisch) tisch.scrollIntoView({ block: 'start' })
      navigate(`${location.pathname}${location.search}#tisch`, { replace: true })
      return
    }
    const ziel = document.getElementById(id)
    if (ziel) ziel.scrollIntoView({ block: 'start' })
  }, [location.hash, location.pathname, location.search, navigate, vonAlltag])

  useEffect(() => {
    const laden = () => {
      setAnfrage(loadAntonioGastAnfrage())
      setGastStand(antonioGastStandAufDiesemGeraet())
    }
    window.addEventListener(ANTONIO_ANFRAGE_EVENT, laden)
    window.addEventListener(ANTONIO_BESTELLUNG_EVENT, laden)
    window.addEventListener(ANTONIO_KUNDEN_EVENT, laden)
    window.addEventListener('storage', laden)
    return () => {
      window.removeEventListener(ANTONIO_ANFRAGE_EVENT, laden)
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

  function anfragen(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const nameWert = (antonioFormularWert(form, 'name') || name).trim()
    const telefonWert = (antonioFormularWert(form, 'telefon') || telefon).trim()
    const datumWert = antonioFormularWert(form, 'tag') || datum
    const uhrzeitWert = antonioFormularWert(form, 'uhrzeit') || uhrzeit
    const personenWert = antonioFormularWert(form, 'personen') || personen
    const notizWert = (antonioFormularWert(form, 'notiz') || notiz).trim()
    setName(nameWert)
    setTelefon(telefonWert)
    setDatum(datumWert)
    setUhrzeit(uhrzeitWert)
    setPersonen(personenWert)
    setNotiz(notizWert)
    if (!nameWert) {
      setFehler('Bitte den Namen eintragen.')
      return
    }
    if (!telefonWert) {
      setFehler('Bitte die Telefonnummer eintragen.')
      return
    }
    if (!datumWert) {
      setFehler('Bitte den gewünschten Tag wählen.')
      return
    }
    const zeitFehler = antonioTischAnfrageFehler(inhalt, datumWert, uhrzeitWert, jetzt)
    if (zeitFehler) {
      setFehler(zeitFehler)
      return
    }
    if (vorbestellen && korb.length === 0) {
      setFehler('Bitte eine Speise oder ein Getränk wählen oder die Vorbestellung abwählen.')
      return
    }
    const zeilen = vorbestellen ? korb : []
    const gespeichert = saveAntonioAnfrage({
      id: antonioNeueAnfrageId(),
      erstellt: new Date().toISOString(),
      name: nameWert,
      telefon: telefonWert,
      tag: datumWert,
      uhrzeit: uhrzeitWert,
      personen: personenWert,
      notiz: notizWert,
      status: 'neu',
      zeilen,
      summe: zeilen.length ? antonioTischSumme(zeilen).text : '',
    })
    setFehler('')
    setKorb([])
    setVorbestellen(false)
    setAnfrage(gespeichert)
    const ziel = handyZiele[0]?.telefon
    if (ziel) {
      void antonioWhatsAppSenden(ziel, antonioReservierungAnLokalText(gespeichert, inhalt.name)).then((ergebnis) => {
        if (ergebnis === 'kopiert') setWhatsappStand('Der WhatsApp-Text wurde kopiert. Am Handy öffnet sich WhatsApp.')
        else if (ergebnis === 'whatsapp') setWhatsappStand('WhatsApp ist geöffnet. Bitte die Nachricht dort senden.')
      })
    }
  }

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

  return (
    <div className={`antonio-page${vorbestellen ? ' vor-offen' : ''}`}>
      <style>{`
        .antonio-page {
          min-height: 100vh;
          background: #1a120e;
          color: #f6efe6;
          font-family: "Palatino Linotype", Palatino, Georgia, serif;
          padding-top: env(safe-area-inset-top, 0px);
        }
        .antonio-page.vor-offen { padding-bottom: 6.5rem; }
        .antonio-page.vor-offen .antonio-shell { padding-bottom: 6.5rem; }
        .antonio-hero {
          position: relative;
          min-height: min(78vh, 640px);
          display: flex;
          align-items: flex-end;
          margin: 0;
          background: #2a1812;
        }
        .antonio-hero-bild {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .antonio-hero-text {
          position: relative;
          width: 100%;
          padding: 5.2rem 1.2rem 1.5rem;
          background: linear-gradient(180deg, transparent, rgba(26,18,14,0.94));
          text-align: center;
        }
        .antonio-fotos {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.6rem;
          margin-top: 0.8rem;
        }
        .antonio-fotos img {
          width: 100%;
          height: 120px;
          object-fit: cover;
          border-radius: 12px;
        }
        .antonio-foto-hinweis {
          margin: 0.55rem 0 0;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.75rem;
          color: #7a6a5c;
        }
        .antonio-kicker {
          font-family: ui-sans-serif, system-ui, sans-serif;
          letter-spacing: 0.18em;
          font-size: 0.72rem;
          text-transform: uppercase;
          color: #e8c9a8;
          margin: 0 0 0.6rem;
        }
        .antonio-hero h1 {
          margin: 0;
          font-size: clamp(2.2rem, 6vw, 3.4rem);
          font-weight: 500;
          letter-spacing: 0.02em;
        }
        .antonio-hero p { margin: 0.45rem 0 0; color: #f0dcc8; font-size: 1.15rem; }
        .antonio-status {
          display: inline-block;
          margin-top: 1rem;
          padding: 0.35rem 0.8rem;
          border-radius: 999px;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
          font-size: 0.85rem;
          max-width: 100%;
          white-space: normal;
        }
        .antonio-status.offen { background: #1f6b3a; color: #fff; }
        .antonio-status.zu { background: #5c4033; color: #f6efe6; }
        .antonio-vor-hinweis {
          margin: 0.75rem 0 0;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.92rem;
        }
        .antonio-vor-hinweis a {
          color: #f3c7a4;
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 0.16em;
        }
        .antonio-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
          justify-content: center;
          margin-top: 1.2rem;
        }
        .antonio-actions a, .antonio-actions button, .antonio-mehr a, .antonio-neben a {
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
          font-size: 1rem;
          border: 0;
          border-radius: 999px;
          padding: 0.75rem 1.2rem;
          text-decoration: none;
          cursor: pointer;
        }
        .antonio-call { background: #f6efe6; color: #1a120e; }
        .antonio-book { background: #c45c26; color: #fff; }
        .antonio-shell { max-width: 42rem; margin: 0 auto; padding: 0 1.1rem 1.4rem; }
        .antonio-card {
          background: #fffaf4;
          color: #1c1a18;
          border-radius: 16px;
          padding: 1.15rem 1.2rem 1.25rem;
          margin-top: 1rem;
        }
        .antonio-card h2 {
          margin: 0 0 0.55rem;
          font-size: 1.35rem;
          font-weight: 500;
        }
        .antonio-meta { margin: 0.2rem 0; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-hours { list-style: none; padding: 0; margin: 0.4rem 0 0; }
        .antonio-hours li {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.35rem 0;
          border-bottom: 1px solid #eadfd2;
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .antonio-neben {
          display: flex;
          flex-wrap: wrap;
          gap: 0.7rem 1rem;
          justify-content: center;
          margin: 0.9rem 0 0;
        }
        .antonio-neben a {
          background: transparent;
          color: #1a120e;
          padding: 0.2rem 0;
          font-size: 0.95rem;
          text-decoration: underline;
          text-underline-offset: 0.18em;
        }
        .antonio-form { display: grid; gap: 0.65rem; min-width: 0; }
        .antonio-form > * { min-width: 0; }
        .antonio-form label { font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.85rem; font-weight: 700; }
        .antonio-form input, .antonio-form textarea, .antonio-form select {
          width: 100%;
          box-sizing: border-box;
          margin-top: 0.2rem;
          padding: 0.65rem 0.7rem;
          border: 1px solid #d7c8b8;
          border-radius: 10px;
          font: 1rem ui-sans-serif, system-ui, sans-serif;
          background: #fff;
          color: #1c1a18;
        }
        .antonio-form input:-webkit-autofill {
          -webkit-text-fill-color: #1c1a18;
          box-shadow: 0 0 0 1000px #fff inset;
        }
        .antonio-form input[type="date"],
        .antonio-form input[type="time"] {
          color: #1c1a18;
          color-scheme: light;
        }
        .antonio-ok { background: #e8f6ee; border-radius: 12px; padding: 0.9rem 1rem; }
        .antonio-vorwahl {
          padding: 0.8rem 0.85rem;
          border-radius: 12px;
          background: #f3e6d8;
        }
        .antonio-vorwahl strong { display: block; }
        .antonio-vorwahl p { margin: 0.4rem 0 0; color: #5c5650; font-weight: 500; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 0.88rem; }
        .antonio-vorwahl-wahl {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.45rem;
          margin-top: 0.55rem;
        }
        .antonio-vorwahl-wahl button {
          border: 0;
          border-radius: 10px;
          padding: 0.65rem 0.55rem;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
          font-size: 0.88rem;
          background: #fff;
          color: #1a120e;
          cursor: pointer;
        }
        .antonio-vorwahl-wahl button.aktiv { background: #c45c26; color: #fff; }
        .antonio-card [id^="vor-"] { scroll-margin-top: 3.4rem; }
        .antonio-card .antonio-karte-sprung-huelle {
          position: sticky;
          top: env(safe-area-inset-top, 0px);
          z-index: 6;
          background: #fffaf4;
        }
        @media (max-width: 520px) {
          .antonio-actions { display: grid; grid-template-columns: 1fr; }
          .antonio-actions a, .antonio-actions button { width: 100%; text-align: center; box-sizing: border-box; }
          .antonio-neben { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
          .antonio-neben a {
            background: #efe6db;
            color: #1a120e;
            text-decoration: none;
            border-radius: 12px;
            padding: 0.7rem 0.5rem;
            text-align: center;
            min-height: 44px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
          }
        }
        .antonio-vor-leiste {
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
        .antonio-vor-leiste span { font-size: 0.9rem; }
        .antonio-vor-leiste button {
          border: 0;
          border-radius: 999px;
          background: #c45c26;
          color: #fff;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
          padding: 0.75rem 1.15rem;
          cursor: pointer;
        }
        .antonio-foot {
          text-align: center;
          color: #cbb8a4;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.78rem;
          margin-top: 1.4rem;
        }
        .antonio-social-link {
          background: none;
          border: 0;
          color: #f3c7a4;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
          padding: 0;
        }
      `}</style>

      <AntonioAlltagZurueck />
      <div className="antonio-hero">
        <img className="antonio-hero-bild" src={bilder.hero} alt="Gastraum im Ristorante Antonio" style={{ objectPosition: antonioFotoPosition(fotoFokus.hero, 'hero') }} />
        <div className="antonio-hero-text">
          <p className="antonio-kicker">{inhalt.city}</p>
          <h1>{inhalt.name}</h1>
          <p>{inhalt.tagline}</p>
          <p>{inhalt.wirte}</p>
          {stammgastGruss ? <p>{stammgastGruss}</p> : null}
          <div className={`antonio-status ${heute.offen ? 'offen' : 'zu'}`}>
            {heute.offen ? '● ' : '○ '}
            {heute.hinweis}
          </div>
          <div className="antonio-actions">
            <a className="antonio-call" href={`tel:${inhalt.phoneTel}`}>Anrufen</a>
            <a className="antonio-book" href="#tisch">Tisch reservieren</a>
            <Link className="antonio-book" to={antonioGastPfad(RISTORANTE_ANTONIO_ABHOLEN, vonAlltag)}>{ANTONIO_TEXT_ABHOLEN}</Link>
          </div>
          <p className="antonio-vor-hinweis">
            <a href="#vorbestellen">{ANTONIO_TEXT_VORBESTELLEN}</a>
          </p>
          <AntonioAufBildschirm dunkel />
          <AntonioKundenseiteTeilen dunkel />
        </div>
      </div>

      <main className="antonio-shell">
        {wiederKnopf ? (
          <section className="antonio-card">
            {wiederSatz && wiederSatz !== wiederKnopf ? <p className="antonio-meta">{wiederSatz}</p> : null}
            {gastStand.letzteAktion?.art === 'bestellung' ? (
              <Link className="antonio-book" to={antonioGastPfad(RISTORANTE_ANTONIO_ABHOLEN, vonAlltag)} style={{ display: 'inline-block', background: '#c45c26', color: '#fff', textDecoration: 'none', borderRadius: 999, padding: '0.75rem 1.2rem', fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontWeight: 700 }}>
                {wiederKnopf}
              </Link>
            ) : (
              <a className="antonio-book" href="#tisch" style={{ display: 'inline-block', background: '#c45c26', color: '#fff', textDecoration: 'none', borderRadius: 999, padding: '0.75rem 1.2rem', fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontWeight: 700 }}>
                {wiederKnopf}
              </a>
            )}
          </section>
        ) : null}

        <section className="antonio-card">
          <h2>Heute</h2>
          <p className="antonio-meta">{heute.wochentag} · {inhalt.address}, {inhalt.city}</p>
          <p className="antonio-meta">Telefon {inhalt.phoneDisplay}</p>
          <ul className="antonio-hours">
            <li><span>{['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][inhalt.ruhetag]}</span><strong>Ruhetag</strong></li>
            {inhalt.slots.map((s) => (
              <li key={s.name}><span>{s.name}</span><strong>{s.von}–{s.bis}</strong></li>
            ))}
          </ul>
          {sondertage.length > 0 ? (
            <ul className="antonio-hours">
              {sondertage.map((eintrag, i) => (
                <li key={`${eintrag.von}-${eintrag.bis}-${i}`}><span>{antonioSondertagText(eintrag)}</span></li>
              ))}
            </ul>
          ) : null}
          <p className="antonio-meta">Garten, kinderfreundlich, Gerichte auch zum Mitnehmen.</p>
          <nav className="antonio-neben" aria-label="Weitere Seiten">
            <Link to={antonioGastPfad(RISTORANTE_ANTONIO_SPEISEKARTE, vonAlltag)}>Speisekarte</Link>
            <a href="#angebote">Angebote</a>
            <Link to={antonioGastPfad(RISTORANTE_ANTONIO_GALERIE, vonAlltag)}>Bildergalerie</Link>
            <Link to={antonioGastPfad(RISTORANTE_ANTONIO_RUECKMELDUNG, vonAlltag)}>Rückmeldung</Link>
          </nav>
          <div className="antonio-fotos">
            {ANTONIO_FOTO_SLOTS.filter((slot) => slot.id !== 'hero' && antonioFotoHatBild(bilder[slot.id])).map((slot) => (
              <img
                key={slot.id}
                src={bilder[slot.id]}
                alt={slot.label}
                loading="lazy"
                style={{ objectPosition: antonioFotoPosition(fotoFokus[slot.id], slot.id) }}
              />
            ))}
          </div>
          <p className="antonio-foto-hinweis">{ANTONIO_FOTO_HINWEIS}</p>
        </section>

        <section className="antonio-card" id="angebote">
          <h2>Aktionen, Spezialangebote, Empfehlungen</h2>
          <AntonioAngeboteListe angebote={inhalt.angebote} />
        </section>

        <section className="antonio-card">
          <h2>Speisekarte</h2>
          <p className="antonio-meta">Die vollständige Speisekarte finden Sie auf einer eigenen Seite.</p>
          <p className="antonio-mehr" style={{ margin: '0.7rem 0 0' }}>
            <Link className="antonio-book" to={antonioGastPfad(RISTORANTE_ANTONIO_SPEISEKARTE, vonAlltag)} style={{ display: 'inline-block', background: '#c45c26', color: '#fff', textDecoration: 'none', borderRadius: 999, padding: '0.55rem 1rem', fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontWeight: 700 }}>
              Speisekarte ansehen
            </Link>
          </p>
        </section>

        <section className="antonio-card" id="tisch">
          <h2>Tisch reservieren</h2>
          {anfrage ? (
            <div className="antonio-ok">
              <strong>{antonioAnfrageStandText(anfrage.status)}</strong>
              <p className="antonio-meta">
                {anfrage.name}, {anfrage.personen} Personen, {anfrage.tag} um {anfrage.uhrzeit}.
                {anfrage.notiz ? ` ${anfrage.notiz}` : ''}
                {anfrage.zeilen.length ? ` ${antonioAnfrageVorbestellHinweis(anfrage)}.` : ''}
                {anfrage.status === 'bestaetigt'
                  ? ' Wir freuen uns auf Ihren Besuch.'
                  : ' Das Lokal bestätigt die Reservierung in Kürze.'}
                {handyZiele.length > 0
                  ? ' Bitte senden Sie die WhatsApp-Nachricht an das Lokal.'
                  : ` Bitte rufen Sie uns unter ${inhalt.phoneDisplay} an.`}
              </p>
              {whatsappStand ? <p className="antonio-meta">{whatsappStand}</p> : null}
              {handyZiele.map((ziel) => (
                <AntonioWhatsAppKnopf
                  key={`${ziel.name}-${ziel.telefon}`}
                  telefon={ziel.telefon}
                  text={antonioReservierungAnLokalText(anfrage, inhalt.name)}
                  label={`Per WhatsApp an ${ziel.name}`}
                />
              ))}
              <button
                className="antonio-book"
                type="button"
                style={{ marginTop: '0.7rem' }}
                onClick={() => {
                  antonioGastAnfrageZuruecksetzen()
                  setAnfrage(null)
                  setWhatsappStand('')
                }}
              >
                Neue Reservierung
              </button>
            </div>
          ) : (
            <form id="antonio-tisch-form" className="antonio-form" onSubmit={anfragen}>
              <p className="antonio-meta">Bitte tragen Sie Ihre Angaben für die Tischreservierung ein.</p>
              <div className="antonio-vorwahl" id="vorbestellen">
                <strong>Speisen und Getränke vorbestellen</strong>
                <p>Die Küche kann die Gerichte vorbereiten. So verkürzt sich die Wartezeit am Tisch.</p>
                <div className="antonio-vorwahl-wahl" role="group" aria-label="Vorbestellung zum Tisch">
                  <button
                    type="button"
                    className={vorbestellen ? '' : 'aktiv'}
                    onClick={() => {
                      setVorbestellen(false)
                      setKorb([])
                      setFehler('')
                      if (location.hash === '#vorbestellen') {
                        navigate(`${location.pathname}${location.search}#tisch`, { replace: true })
                      }
                    }}
                  >
                    Nur Tisch
                  </button>
                  <button
                    type="button"
                    className={vorbestellen ? 'aktiv' : ''}
                    onClick={() => {
                      setVorbestellen(true)
                      setFehler('')
                    }}
                  >
                    Mit Vorbestellung
                  </button>
                </div>
              </div>
              <label>
                Name
                <input name="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
              <label>
                Telefon
                <input name="telefon" value={telefon} onChange={(e) => setTelefon(e.target.value)} autoComplete="tel" />
              </label>
              <label>
                Tag
                <input name="tag" type="date" min={antonioTagIso(jetzt)} value={datum} onChange={(e) => setDatum(e.target.value)} />
              </label>
              <label>
                Uhrzeit
                <input name="uhrzeit" type="time" value={uhrzeit} onChange={(e) => setUhrzeit(e.target.value)} />
              </label>
              <label>
                Personen
                <select name="personen" value={personen} onChange={(e) => setPersonen(e.target.value)}>
                  {['1', '2', '3', '4', '5', '6', '8', '10'].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Notiz
                <textarea name="notiz" rows={2} value={notiz} onChange={(e) => setNotiz(e.target.value)} placeholder="Kinderstuhl, Gartenplatz, Geburtstag oder Getränkegröße" />
              </label>
              {vorbestellen ? (
                <div>
                  <p className="antonio-meta">Bitte Speisen und Getränke wählen. Die Reservierung lässt sich in der Leiste absenden. Getränke mit zwei Größen bitte in der Notiz angeben.</p>
                  <AntonioBestellKarte
                    karte={vorbestellKarte}
                    anzahlVon={anzahlVon}
                    setzen={setzen}
                    sprungLabel="Vorbestellung"
                    ankerId="vor-gruppe"
                  />
                  {korb.length === 0 ? <p className="antonio-meta">Noch keine Auswahl. Bitte die gewünschten Gerichte hinzufügen.</p> : (
                    <ul className="antonio-meta">
                      {korb.map((z) => (
                        <li key={antonioGerichtSchluessel(z)}>{z.anzahl} × {z.nr ? `${z.nr} ` : ''}{z.name} · {z.preis}</li>
                      ))}
                    </ul>
                  )}
                  <p className="antonio-meta">
                    <strong>Summe {korbSumme.text}</strong>
                    {korbSumme.zweiGroessen ? ' · Getränke mit zwei Größen gesondert' : ''}
                  </p>
                </div>
              ) : null}
              {fehler ? <p className="antonio-meta" style={{ color: '#b54a1e' }}>{fehler}</p> : null}
              {vorbestellen ? null : <button className="antonio-book" type="submit">Tisch reservieren</button>}
            </form>
          )}
        </section>

        <div className="antonio-card">
          <AntonioKarteOrt address={inhalt.address} city={inhalt.city} />
        </div>

        {facebookUrl || instagramUrl ? (
          <p className="antonio-foot">
            {facebookUrl ? (
              <button type="button" className="antonio-social-link" onClick={() => {
                void antonioSocialProfilOeffnen(facebookUrl).then((stand) => {
                  setSocialStand(stand === 'kopiert' ? 'Facebook-Adresse kopiert.' : '')
                })
              }}>Facebook</button>
            ) : null}
            {facebookUrl && instagramUrl ? ' · ' : null}
            {instagramUrl ? (
              <button type="button" className="antonio-social-link" onClick={() => {
                void antonioSocialProfilOeffnen(instagramUrl).then((stand) => {
                  setSocialStand(stand === 'kopiert' ? 'Instagram-Adresse kopiert.' : '')
                })
              }}>Instagram</button>
            ) : null}
            {socialStand ? ` · ${socialStand}` : ''}
          </p>
        ) : null}
        <p className="antonio-foot">
          {inhalt.address} · {inhalt.city} · {ANTONIO_FOTO_HINWEIS}
        </p>
        <AntonioCopyrightFuss />
      </main>
      {vorbestellen && !anfrage ? (
        <div className="antonio-vor-leiste">
          <span>{korb.length ? `${korb.reduce((n, z) => n + z.anzahl, 0)} gewählt · ${korbSumme.text}` : 'Noch keine Auswahl'}</span>
          <button type="submit" form="antonio-tisch-form">Tisch reservieren</button>
        </div>
      ) : (
        <AntonioGastLeiste telefon={inhalt.phoneTel} />
      )}
    </div>
  )
}
