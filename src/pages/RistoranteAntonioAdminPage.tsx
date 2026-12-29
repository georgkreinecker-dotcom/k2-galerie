import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AntonioAnrufKnopf from '../components/AntonioAnrufKnopf'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import AntonioWhatsAppKnopf from '../components/AntonioWhatsAppKnopf'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import {
  ANTONIO_ANGEBOT_ARTEN,
  ANTONIO_DRUCK_KARTEN,
  ANTONIO_FOTO_SLOTS,
  ANTONIO_SONDERTAG_ARTEN,
  RISTORANTE_ANTONIO_KUNDE,
  RISTORANTE_ANTONIO_ROUTE,
  antonioDruckPfad,
  antonioNeuesAngebotId,
  type AntonioAngebotArt,
  type AntonioFotoSlot,
  type AntonioSondertagArt,
} from '../config/ristoranteAntonio'
import { compressImageForStorage } from '../utils/compressImageForStorage'
import {
  loadAntonioFotos,
  loadAntonioInhalt,
  saveAntonioFoto,
  antonioNeuesTeamId,
  saveAntonioInhalt,
  telefonZuTel,
  type AntonioInhalt,
} from '../utils/antonioInhalt'
import {
  ANTONIO_BESTELLUNG_EVENT,
  loadAntonioBestellungen,
  removeAntonioBestellung,
  setAntonioBestellungStatus,
  type AntonioBestellung,
} from '../utils/antonioBestellung'
import {
  ANTONIO_ANFRAGE_EVENT,
  loadAntonioAnfragen,
  removeAntonioAnfrage,
  setAntonioAnfrageStatus,
  type AntonioAnfrage,
} from '../utils/antonioAnfrage'
import {
  antonioBestellungBestaetigungText,
  antonioReservierungBestaetigungText,
  antonioWhatsAppSenden,
} from '../utils/antonioWhatsApp'
import {
  ANTONIO_KUNDEN_EVENT,
  antonioKundenSuche,
  loadAntonioKunden,
  removeAntonioKunde,
  setAntonioKundeNotiz,
  type AntonioKunde,
} from '../utils/antonioKunden'
import {
  ANTONIO_FEEDBACK_EVENT,
  antonioFeedbackAnalyse,
  antonioFeedbackSuche,
  antonioFeedbackZeilen,
  antonioSchnittText,
  loadAntonioFeedback,
  removeAntonioFeedback,
  setAntonioFeedbackStatus,
  type AntonioFeedback,
  type AntonioFeedbackSchnitt,
  type AntonioFeedbackStatus,
} from '../utils/antonioFeedback'
import {
  antonioAdminTitel,
  antonioEingangSchluessel,
  antonioHandyWecken,
  antonioNachrichtErlauben,
  antonioNachrichtStand,
  antonioNachrichtZeigen,
  antonioNeueEingaenge,
  antonioWartendeEingaenge,
  type AntonioEingang,
} from '../utils/antonioAdminEingang'
import {
  ANTONIO_PROTOKOLL_EVENT,
  antonioProtokollFuer,
  antonioProtokollZeile,
  loadAntonioAdminWer,
  loadAntonioProtokoll,
  saveAntonioAdminWer,
  type AntonioProtokollEintrag,
} from '../utils/antonioProtokoll'

const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']

type AntonioAdminBereich = 'heute' | 'gaeste' | 'lokal' | 'karte'

const ADMIN_BEREICHE: { id: AntonioAdminBereich; titel: string; text: string }[] = [
  { id: 'heute', titel: 'Heute', text: 'Reservierung und Abholung' },
  { id: 'gaeste', titel: 'Gäste', text: 'Kunden und Feedback' },
  { id: 'lokal', titel: 'Lokal', text: 'Team, Zeiten, Fotos' },
  { id: 'karte', titel: 'Karte', text: 'Speisekarte pflegen' },
]

function FeedbackBalken({ name, schnitt }: { name: string; schnitt: AntonioFeedbackSchnitt }) {
  const breite = schnitt.wert == null ? 0 : Math.round((schnitt.wert / 5) * 100)
  return (
    <div className="antonio-balken">
      <span>{name}</span>
      <div className="antonio-balken-spur" aria-hidden="true"><i style={{ width: `${breite}%` }} /></div>
      <strong>{antonioSchnittText(schnitt)}</strong>
    </div>
  )
}

function FeedbackAuswertung({ liste }: { liste: AntonioFeedback[] }) {
  const analyse = useMemo(() => antonioFeedbackAnalyse(liste), [liste])
  const wiederJa = analyse.wiederAnzahl ? Math.round((analyse.wiederJa / analyse.wiederAnzahl) * 100) : 0
  return (
    <div>
      <div className="antonio-analyse">
        <div className="antonio-analyse-zahl"><strong>{analyse.anzahl}</strong><span>Stimmen</span></div>
        <div className="antonio-analyse-zahl"><strong>{analyse.neu}</strong><span>noch neu</span></div>
        <div className="antonio-analyse-zahl"><strong>{antonioSchnittText(analyse.besuch)}</strong><span>Besuch</span></div>
        <div className="antonio-analyse-zahl"><strong>{analyse.wiederAnzahl ? `${wiederJa} %` : '–'}</strong><span>kommen wieder</span></div>
      </div>
      <FeedbackBalken name="Besuch" schnitt={analyse.besuch} />
      <FeedbackBalken name="Essen" schnitt={analyse.essen} />
      <FeedbackBalken name="Service" schnitt={analyse.service} />
      <FeedbackBalken name="Ambiente" schnitt={analyse.ambiente} />
      <p style={{ margin: '0.7rem 0 0' }}>
        Wiederkommen: {analyse.wiederJa} ja · {analyse.wiederVielleicht} vielleicht · {analyse.wiederNein} eher nicht
      </p>
      {analyse.schwachstelle ? (
        <p style={{ margin: '0.35rem 0 0' }}>Am schwächsten gerade: <strong>{analyse.schwachstelle}</strong></p>
      ) : null}
      {analyse.texte.length > 0 ? (
        <div style={{ marginTop: '0.7rem' }}>
          <strong>Was Gäste geschrieben haben</strong>
          {analyse.texte.slice(0, 5).map((t) => (
            <p key={`${t.erstellt}-${t.name}`} style={{ margin: '0.3rem 0 0' }}>{t.name}: {t.text}</p>
          ))}
        </div>
      ) : null}
    </div>
  )
}

/** Admin: Fotos, Speisekarte, Lokal-Daten, Anfragen, Bestellungen und Kunden. Nur auf diesem Gerät. */
export default function RistoranteAntonioAdminPage() {
  useAntonioGastTitel('Admin')
  const [inhalt, setInhalt] = useState<AntonioInhalt>(() => loadAntonioInhalt())
  const [bilder, setBilder] = useState<Record<AntonioFotoSlot, string> | null>(null)
  const [bestellungen, setBestellungen] = useState<AntonioBestellung[]>(() => loadAntonioBestellungen())
  const [anfragen, setAnfragen] = useState<AntonioAnfrage[]>(() => loadAntonioAnfragen())
  const [kunden, setKunden] = useState<AntonioKunde[]>(() => loadAntonioKunden())
  const [feedbacks, setFeedbacks] = useState<AntonioFeedback[]>(() => loadAntonioFeedback())
  const [kundenSuche, setKundenSuche] = useState('')
  const [feedbackSuche, setFeedbackSuche] = useState('')
  const [feedbackStand, setFeedbackStand] = useState<'alle' | AntonioFeedbackStatus>('alle')
  const [offenerKunde, setOffenerKunde] = useState('')
  const [status, setStatus] = useState('')
  const [fehler, setFehler] = useState('')
  const [suche, setSuche] = useState('')
  const [eingang, setEingang] = useState<AntonioEingang | null>(null)
  const [bereich, setBereich] = useState<AntonioAdminBereich>('heute')
  const [nachrichtStand, setNachrichtStand] = useState(() => antonioNachrichtStand())
  const [adminWer, setAdminWer] = useState(() => loadAntonioAdminWer())
  const [protokoll, setProtokoll] = useState<AntonioProtokollEintrag[]>(() => loadAntonioProtokoll())
  const bekanntEingang = useRef<Set<string>>(new Set())
  const ersterEingang = useRef(true)

  useEffect(() => {
    let aktiv = true
    const vorherTitel = document.title
    void loadAntonioFotos().then((fotos) => {
      if (aktiv) setBilder(fotos)
    })
    const ladenKontakt = () => {
      if (!aktiv) return
      const nextBestellungen = loadAntonioBestellungen()
      const nextAnfragen = loadAntonioAnfragen()
      setBestellungen(nextBestellungen)
      setAnfragen(nextAnfragen)
      setKunden(loadAntonioKunden())
      setFeedbacks(loadAntonioFeedback())
      setProtokoll(loadAntonioProtokoll())
      const wartend = antonioWartendeEingaenge(nextAnfragen, nextBestellungen)
      document.title = antonioAdminTitel(wartend.length)
      if (ersterEingang.current) {
        ersterEingang.current = false
        for (const e of wartend) bekanntEingang.current.add(e.schluessel)
        if (wartend[0]) setEingang(wartend[0])
        return
      }
      const neu = antonioNeueEingaenge(bekanntEingang.current, nextAnfragen, nextBestellungen)
      for (const e of neu) bekanntEingang.current.add(e.schluessel)
      if (neu[0]) {
        setEingang(neu[0])
        antonioHandyWecken()
        antonioNachrichtZeigen(neu[0].titel, neu[0].text)
        return
      }
      setEingang((aktuell) => {
        if (!aktuell) return aktuell
        return wartend.find((e) => e.schluessel === aktuell.schluessel) ?? null
      })
    }
    ladenKontakt()
    const takt = window.setInterval(ladenKontakt, 2000)
    window.addEventListener(ANTONIO_BESTELLUNG_EVENT, ladenKontakt)
    window.addEventListener(ANTONIO_ANFRAGE_EVENT, ladenKontakt)
    window.addEventListener(ANTONIO_KUNDEN_EVENT, ladenKontakt)
    window.addEventListener(ANTONIO_FEEDBACK_EVENT, ladenKontakt)
    window.addEventListener(ANTONIO_PROTOKOLL_EVENT, ladenKontakt)
    window.addEventListener('storage', ladenKontakt)
    return () => {
      aktiv = false
      window.clearInterval(takt)
      document.title = vorherTitel
      window.removeEventListener(ANTONIO_BESTELLUNG_EVENT, ladenKontakt)
      window.removeEventListener(ANTONIO_ANFRAGE_EVENT, ladenKontakt)
      window.removeEventListener(ANTONIO_KUNDEN_EVENT, ladenKontakt)
      window.removeEventListener(ANTONIO_FEEDBACK_EVENT, ladenKontakt)
      window.removeEventListener(ANTONIO_PROTOKOLL_EVENT, ladenKontakt)
      window.removeEventListener('storage', ladenKontakt)
    }
  }, [])

  function teamBereit(): boolean {
    if (adminWer.trim()) return true
    setFehler('Zuerst oben eintragen, wer gerade arbeitet.')
    setBereich('heute')
    return false
  }

  function eingangBestaetigen() {
    if (!eingang) return
    if (!teamBereit()) return
    if (eingang.art === 'anfrage') {
      setAntonioAnfrageStatus(eingang.id, 'bestaetigt')
      void antonioWhatsAppSenden(eingang.anfrage.telefon, antonioReservierungBestaetigungText(eingang.anfrage, inhalt.name)).then((ergebnis) => {
        if (ergebnis === 'kopiert') setStatus('Bestätigungstext ist kopiert. Am Handy öffnet sich WhatsApp.')
        else if (ergebnis === 'whatsapp') setStatus('WhatsApp ist offen. Bitte dort auf Senden tippen.')
      })
    } else {
      setAntonioBestellungStatus(eingang.id, 'bestaetigt')
      void antonioWhatsAppSenden(eingang.bestellung.telefon, antonioBestellungBestaetigungText(eingang.bestellung, inhalt.name)).then((ergebnis) => {
        if (ergebnis === 'kopiert') setStatus('Bestätigungstext ist kopiert. Am Handy öffnet sich WhatsApp.')
        else if (ergebnis === 'whatsapp') setStatus('WhatsApp ist offen. Bitte dort auf Senden tippen.')
      })
    }
    const nextAnfragen = loadAntonioAnfragen()
    const nextBestellungen = loadAntonioBestellungen()
    setAnfragen(nextAnfragen)
    setBestellungen(nextBestellungen)
    setProtokoll(loadAntonioProtokoll())
    const rest = antonioWartendeEingaenge(nextAnfragen, nextBestellungen)
    document.title = antonioAdminTitel(rest.length)
    setEingang(rest[0] ?? null)
  }

  async function nachrichtenAmHandy() {
    const stand = await antonioNachrichtErlauben()
    setNachrichtStand(stand)
    if (stand === 'an') setStatus('Hinweis ist an. Neue Reservierung oder Bestellung meldet sich am Handy.')
    else if (stand === 'blockiert') setFehler('Das Handy hat Hinweise gesperrt. In den Browser-Einstellungen wieder erlauben.')
    else if (stand === 'geht-nicht') setFehler('Dieses Gerät zeigt keinen Hinweis. Die Reservierung geht trotzdem im Admin auf.')
  }

  function speichern() {
    const next = { ...inhalt, phoneTel: telefonZuTel(inhalt.phoneDisplay) }
    saveAntonioInhalt(next)
    setInhalt(loadAntonioInhalt())
    setFehler('')
    setStatus('Gespeichert. Die Kundenseite zeigt den neuen Stand.')
  }

  async function fotoErsetzen(slot: AntonioFotoSlot, datei: File | undefined) {
    if (!datei) return
    setFehler('')
    setStatus('Foto wird vorbereitet …')
    try {
      const dataUrl = await compressImageForStorage(datei, { context: 'artwork' })
      await saveAntonioFoto(slot, dataUrl)
      setBilder((prev) => (prev ? { ...prev, [slot]: dataUrl } : prev))
      setStatus('Foto gespeichert. Die Kundenseite zeigt es sofort.')
    } catch {
      setStatus('')
      setFehler('Das Foto konnte nicht übernommen werden.')
    }
  }

  function gerichtAendern(
    blockIndex: number,
    gerichtIndex: number,
    feld: 'nr' | 'name' | 'note' | 'preis' | 'menge',
    wert: string,
  ) {
    setInhalt((prev) => ({
      ...prev,
      karte: prev.karte.map((block, bi) =>
        bi !== blockIndex
          ? block
          : {
              ...block,
              gerichte: block.gerichte.map((g, gi) => (gi === gerichtIndex ? { ...g, [feld]: wert } : g)),
            },
      ),
    }))
    setStatus('')
  }

  const wartend = useMemo(() => antonioWartendeEingaenge(anfragen, bestellungen), [anfragen, bestellungen])
  const sucheKlein = suche.trim().toLowerCase()
  function gerichtPasst(g: { nr: string; name: string; note: string; preis: string; menge: string }): boolean {
    if (!sucheKlein) return true
    return [g.nr, g.name, g.note, g.preis, g.menge].some((teil) => teil.toLowerCase().includes(sucheKlein))
  }

  return (
    <div className="antonio-admin">
      <style>{`
        .antonio-admin { min-height: 100vh; background: #f3efe8; color: #1c1a18; font-family: ui-sans-serif, system-ui, sans-serif; }
        .antonio-admin-bar {
          position: sticky; top: 0; z-index: 30;
          display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; justify-content: space-between;
          padding: 0.75rem 1rem; background: #1a120e; color: #f6efe6;
        }
        .antonio-admin-bar a { color: #f3c7a4; }
        .antonio-admin-bar button, .antonio-admin-speichern {
          background: #c45c26; color: #fff; border: 0; border-radius: 999px;
          padding: 0.6rem 1.1rem; font-weight: 700; cursor: pointer;
        }
        .antonio-admin-shell { max-width: 52rem; margin: 0 auto; padding: 1rem 1rem 2.5rem; }
        .antonio-admin-nav {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem; margin: 0.9rem 0 0.2rem;
        }
        .antonio-admin-nav button {
          text-align: left; border: 1px solid #e4d3c2; background: #fffefb; color: #1c1a18;
          border-radius: 14px; padding: 0.7rem 0.75rem; cursor: pointer;
        }
        .antonio-admin-nav button.an { background: #1a120e; color: #f6efe6; border-color: #1a120e; }
        .antonio-admin-nav strong { display: block; font-size: 1rem; }
        .antonio-admin-nav span { display: block; margin-top: 0.15rem; font-size: 0.75rem; color: #5c5650; }
        .antonio-admin-nav button.an span { color: #f3c7a4; }
        .antonio-admin-nav em {
          display: inline-block; margin-top: 0.35rem; font-style: normal; font-weight: 800;
          background: #b54a1e; color: #fff; border-radius: 999px; padding: 0.1rem 0.45rem; font-size: 0.75rem;
        }
        .antonio-admin-karte {
          background: #fffefb; border: 1px solid #e4d3c2; border-radius: 16px;
          padding: 1rem 1.05rem 1.15rem; margin-top: 0.9rem;
        }
        .antonio-admin-karte h2 { margin: 0 0 0.7rem; font-size: 1.2rem; }
        .antonio-admin-hinweis { margin: 0.55rem 0 0; color: #5c5650; }
        .antonio-admin label { display: block; font-size: 0.82rem; font-weight: 700; margin: 0.55rem 0 0.2rem; }
        .antonio-admin input, .antonio-admin select, .antonio-admin textarea {
          width: 100%; box-sizing: border-box; padding: 0.55rem 0.65rem;
          border: 1px solid #d7c8b8; border-radius: 10px; font: 1rem ui-sans-serif, system-ui, sans-serif;
          background: #fff; color: #1c1a18;
        }
        .antonio-admin-fotos { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0.7rem; }
        .antonio-admin-foto { border: 1px solid #e4d3c2; border-radius: 12px; overflow: hidden; background: #fff; }
        .antonio-admin-foto img { width: 100%; height: 110px; object-fit: cover; display: block; background: #efe6db; }
        .antonio-admin-foto div { padding: 0.55rem 0.6rem 0.7rem; }
        .antonio-admin-foto strong { display: block; font-size: 0.88rem; margin-bottom: 0.35rem; }
        .antonio-admin-foto input { font-size: 0.78rem; padding: 0.3rem; }
        .antonio-karte-sprung { display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.55rem 0 0.2rem; }
        .antonio-karte-sprung a {
          color: #1c1a18; background: #efe6db; border-radius: 999px; padding: 0.28rem 0.6rem;
          text-decoration: none; font-size: 0.78rem; font-weight: 700;
        }
        .antonio-gericht { display: grid; grid-template-columns: 3.4rem 1.3fr 1.5fr 5.4rem 5.6rem auto; gap: 0.35rem; margin-top: 0.4rem; }
        .antonio-gericht input { padding: 0.42rem 0.5rem; font-size: 0.92rem; }
        .antonio-urlaub { display: grid; grid-template-columns: 1fr 1fr 7.5rem 1.4fr auto; gap: 0.4rem; margin-top: 0.55rem; align-items: end; }
        .antonio-angebot-admin {
          border: 1px solid #e4d3c2; border-radius: 12px; padding: 0.7rem 0.75rem 0.85rem;
          margin-top: 0.65rem; background: #fff;
        }
        .antonio-angebot-admin-zeile { display: grid; grid-template-columns: 9.5rem 1.4fr 6.2rem; gap: 0.4rem; }
        .antonio-angebot-admin-daten { display: grid; grid-template-columns: 1fr 1fr auto auto; gap: 0.4rem; align-items: end; }
        .antonio-angebot-admin input[type="checkbox"] { width: auto; margin-right: 0.35rem; }
        .antonio-angebot-admin .aktiv-label { display: flex; align-items: center; margin: 0.7rem 0 0; }
        .antonio-bestellung { border: 1px solid #e4d3c2; border-radius: 12px; padding: 0.75rem 0.8rem; margin-top: 0.55rem; background: #fff; }
        .antonio-bestellung.neu { border-color: #c45c26; background: #fff7f1; }
        .antonio-bestellung p { margin: 0.2rem 0; }
        .antonio-bestellung-knoepfe { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.5rem; }
        .antonio-admin-neben, .antonio-anruf {
          background: #fff; color: #1c1a18; border: 1px solid #b54a1e; border-radius: 999px;
          padding: 0.55rem 0.9rem; font-weight: 700; cursor: pointer;
          min-height: 44px; box-sizing: border-box; text-decoration: none;
          display: inline-flex; align-items: center;
        }
        .antonio-admin-status { margin: 0.7rem 0 0; font-weight: 700; color: #1f6b3a; }
        .antonio-admin-fehler { margin: 0.7rem 0 0; font-weight: 700; color: #b54a1e; }
        .antonio-eingang {
          position: fixed; inset: 0; z-index: 40;
          background: rgba(26, 18, 14, 0.72);
          display: flex; align-items: flex-end; justify-content: center;
          padding: 1rem;
        }
        .antonio-eingang-karte {
          width: min(28rem, 100%);
          background: #fffaf4; color: #1c1a18;
          border-radius: 18px 18px 14px 14px;
          padding: 1.15rem 1.15rem 1.2rem;
          box-shadow: 0 12px 40px rgba(0,0,0,0.28);
        }
        .antonio-eingang-karte h2 { margin: 0 0 0.45rem; font-size: 1.35rem; }
        .antonio-eingang-karte p { margin: 0.25rem 0; }
        .antonio-eingang-knoepfe { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.9rem; }
        .antonio-eingang-knoepfe button {
          border: 0; border-radius: 999px; padding: 0.7rem 1rem;
          font-weight: 800; cursor: pointer; font-size: 1rem;
        }
        .antonio-eingang-ja { background: #b54a1e; color: #fff; }
        .antonio-eingang-spaeter { background: #efe6db; color: #1c1a18; }
        .antonio-nachricht-knopf {
          background: #fff; color: #1c1a18; border: 1px solid #b54a1e; border-radius: 999px;
          padding: 0.55rem 0.9rem; font-weight: 700; cursor: pointer; min-height: 44px;
        }
        .antonio-analyse { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 0.5rem; margin: 0.6rem 0 0.8rem; }
        .antonio-analyse-zahl {
          background: #fff7f1; border: 1px solid #e4d3c2; border-radius: 12px; padding: 0.65rem 0.7rem;
        }
        .antonio-analyse-zahl strong { display: block; font-size: 1.25rem; }
        .antonio-analyse-zahl span { color: #5c5650; font-size: 0.82rem; }
        .antonio-balken { display: grid; grid-template-columns: 5.4rem 1fr 2.4rem; gap: 0.4rem; align-items: center; margin-top: 0.35rem; }
        .antonio-balken-spur { height: 0.55rem; background: #efe6db; border-radius: 999px; overflow: hidden; }
        .antonio-balken-spur i { display: block; height: 100%; background: #c45c26; }
        .antonio-feedback-filter { display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.55rem 0 0.2rem; }
        .antonio-feedback-filter button {
          border: 1px solid #d7c8b8; background: #fff; color: #1c1a18; border-radius: 999px;
          padding: 0.35rem 0.7rem; font-weight: 700; cursor: pointer;
        }
        .antonio-feedback-filter button.an { background: #c45c26; color: #fff; border-color: #c45c26; }
        .antonio-admin-warten {
          position: sticky; top: 0; z-index: 25;
          display: flex; align-items: center; justify-content: space-between; gap: 0.7rem;
          margin: 0.7rem 0 0; padding: 0.75rem 0.85rem; border-radius: 14px;
          background: #b54a1e; color: #fff;
        }
        .antonio-admin-warten button {
          border: 0; border-radius: 999px; background: #fff; color: #1c1a18;
          font-weight: 800; padding: 0.7rem 1rem; cursor: pointer;
        }
        .antonio-team { border: 1px solid #e4d3c2; border-radius: 12px; padding: 0.75rem; margin-top: 0.6rem; background: #fff; }
        .antonio-team-wahl { display: flex; flex-wrap: wrap; gap: 0.8rem; margin-top: 0.45rem; }
        .antonio-team-wahl label { display: flex; align-items: center; gap: 0.35rem; margin: 0; }
        .antonio-team-wahl input { width: auto; }
        .antonio-protokoll-kurz { margin-top: 0.55rem; }
        .antonio-protokoll-kurz p { margin: 0.15rem 0; color: #5c5650; font-size: 0.82rem; }
        .antonio-druck-zeile { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.45rem 0 0.2rem; }
        .antonio-druck-zeile a {
          background: #fff; color: #1c1a18; border: 1px solid #b54a1e; border-radius: 999px;
          padding: 0.55rem 0.9rem; font-weight: 700; text-decoration: none;
          min-height: 44px; box-sizing: border-box; display: inline-flex; align-items: center;
        }
        @media (max-width: 720px) {
          .antonio-admin-nav { grid-template-columns: 1fr 1fr; }
          .antonio-gericht, .antonio-urlaub, .antonio-angebot-admin-zeile, .antonio-angebot-admin-daten { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="antonio-admin-bar">
        <Link to={RISTORANTE_ANTONIO_ROUTE}>← Marketing-Menü</Link>
        <strong>Admin · Ristorante Antonio</strong>
        <Link to={RISTORANTE_ANTONIO_KUNDE}>Kundenseite ansehen</Link>
        <button type="button" onClick={speichern}>Speichern</button>
      </div>

      {eingang ? (
        <div className="antonio-eingang" role="dialog" aria-modal="true" aria-labelledby="antonio-eingang-titel">
          <div className="antonio-eingang-karte">
            <h2 id="antonio-eingang-titel">{eingang.titel}</h2>
            <p><strong>{eingang.art === 'anfrage' ? eingang.anfrage.name : eingang.bestellung.name}</strong></p>
            <p>{eingang.text}</p>
            {eingang.art === 'anfrage' && eingang.anfrage.zeilen.length ? (
              <p>Vorbestellt: {eingang.anfrage.zeilen.map((z) => `${z.anzahl} × ${z.name}`).join(', ')} · {eingang.anfrage.summe}</p>
            ) : null}
            {eingang.art === 'anfrage' && eingang.anfrage.notiz ? <p>Notiz: {eingang.anfrage.notiz}</p> : null}
            {eingang.art === 'bestellung' ? (
              <p>{eingang.bestellung.zeilen.map((z) => `${z.anzahl} × ${z.name}`).join(', ')}</p>
            ) : null}
            {eingang.art === 'bestellung' && eingang.bestellung.notiz ? <p>Notiz: {eingang.bestellung.notiz}</p> : null}
            <p>Bestätigen antippen, sonst gilt es nicht. Danach WhatsApp an den Gast.</p>
            <div className="antonio-eingang-knoepfe">
              <button type="button" className="antonio-eingang-ja" onClick={eingangBestaetigen}>Bestätigen</button>
              <AntonioAnrufKnopf telefon={eingang.art === 'anfrage' ? eingang.anfrage.telefon : eingang.bestellung.telefon} />
              <button type="button" className="antonio-eingang-spaeter" onClick={() => setEingang(null)}>Später</button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="antonio-admin-shell">
        <p className="antonio-admin-hinweis">Arbeit am Handy. Telefonnummer ist der Gast. Anrufen oder WhatsApp.</p>
        {wartend.length > 0 ? (
          <div className="antonio-admin-warten">
            <strong>{wartend.length} {wartend.length === 1 ? 'wartet' : 'warten'} auf Bestätigung</strong>
            <button type="button" onClick={() => setEingang(wartend[0])}>Bestätigen</button>
          </div>
        ) : null}
        <nav className="antonio-admin-nav" aria-label="Admin-Bereiche">
          {ADMIN_BEREICHE.map((eintrag) => {
            const zahl = eintrag.id === 'heute' ? wartend.length : eintrag.id === 'gaeste' ? feedbacks.filter((f) => f.status === 'neu').length : 0
            return (
              <button
                key={eintrag.id}
                type="button"
                className={bereich === eintrag.id ? 'an' : ''}
                onClick={() => {
                  setBereich(eintrag.id)
                  window.scrollTo({ top: 0 })
                }}
              >
                <strong>{eintrag.titel}</strong>
                <span>{eintrag.text}</span>
                {zahl > 0 ? <em>{zahl}</em> : null}
              </button>
            )
          })}
        </nav>
        {nachrichtStand !== 'an' ? (
          <p style={{ margin: '0.55rem 0 0' }}>
            <button type="button" className="antonio-nachricht-knopf" onClick={() => { void nachrichtenAmHandy() }}>
              Hinweis bei neuer Reservierung
            </button>
          </p>
        ) : (
          <p className="antonio-admin-status">Hinweis bei neuer Reservierung ist an.</p>
        )}
        {status ? <p className="antonio-admin-status">{status}</p> : null}
        {fehler ? <p className="antonio-admin-fehler">{fehler}</p> : null}

        <section className="antonio-admin-karte">
          <h2>Wer arbeitet gerade?</h2>
          <p className="antonio-admin-hinweis">Ohne Namen kein Bestätigen und kein Löschen. So steht im Protokoll, wer was gemacht hat.</p>
          {inhalt.team.filter((p) => p.name.trim()).length > 0 ? (
            <label>
              Ich bin
              <select
                value={adminWer}
                onChange={(e) => {
                  const wert = e.target.value
                  setAdminWer(wert)
                  saveAntonioAdminWer(wert)
                  setFehler('')
                }}
              >
                <option value="">Bitte wählen</option>
                {inhalt.team.filter((p) => p.name.trim()).map((p) => (
                  <option key={p.id} value={p.name.trim()}>{p.name.trim()}</option>
                ))}
              </select>
            </label>
          ) : (
            <label>
              Dein Name
              <input
                value={adminWer}
                placeholder="z. B. Georg"
                onChange={(e) => {
                  const wert = e.target.value
                  setAdminWer(wert)
                  saveAntonioAdminWer(wert)
                  setFehler('')
                }}
              />
            </label>
          )}
        </section>

        {bereich === 'lokal' ? (
        <section className="antonio-admin-karte">
          <h2>Team</h2>
          <p style={{ margin: '0 0 0.4rem', color: '#5c5650' }}>
            Die Lokalnummer ist Festnetz und kann kein WhatsApp. Admins tragen hier ihre Handynummer ein. Diese Handys bekommen die WhatsApp von Reservierung und Bestellung. Admin darf bestätigen.
          </p>
          {inhalt.team.length === 0 ? <p style={{ margin: 0, color: '#5c5650' }}>Noch kein Admin mit Handy eingetragen. WhatsApp geht erst an diese Handys, nicht an die Festnetznummer.</p> : null}
          {inhalt.team.map((person, i) => (
            <div className="antonio-team" key={person.id}>
              <label>Name<input value={person.name} onChange={(e) => {
                const team = inhalt.team.map((p, n) => (n === i ? { ...p, name: e.target.value } : p))
                setInhalt({ ...inhalt, team })
                setStatus('')
              }} /></label>
              <label>Handy<input value={person.telefon} placeholder="0664 …" onChange={(e) => {
                const team = inhalt.team.map((p, n) => (n === i ? { ...p, telefon: e.target.value } : p))
                setInhalt({ ...inhalt, team })
                setStatus('')
              }} /></label>
              <div className="antonio-team-wahl">
                <label><input type="checkbox" checked={person.admin} onChange={(e) => {
                  const team = inhalt.team.map((p, n) => (n === i ? { ...p, admin: e.target.checked } : p))
                  setInhalt({ ...inhalt, team })
                  setStatus('')
                }} /> Admin</label>
                <label><input type="checkbox" checked={person.handy} onChange={(e) => {
                  const team = inhalt.team.map((p, n) => (n === i ? { ...p, handy: e.target.checked } : p))
                  setInhalt({ ...inhalt, team })
                  setStatus('')
                }} /> Handy</label>
                <button type="button" className="antonio-admin-neben" onClick={() => {
                  setInhalt({ ...inhalt, team: inhalt.team.filter((_, n) => n !== i) })
                  setStatus('')
                }}>Löschen</button>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="antonio-admin-neben"
            style={{ marginTop: '0.7rem' }}
            onClick={() => setInhalt({
              ...inhalt,
              team: [...inhalt.team, { id: antonioNeuesTeamId(), name: '', telefon: '', admin: true, handy: true }],
            })}
          >
            Person dazu
          </button>
        </section>
        ) : null}

        {bereich === 'heute' ? (
        <section className="antonio-admin-karte">
          <h2>Tischreservierungen</h2>
          <p className="antonio-admin-hinweis">
            Bestätigen antippen, sonst gilt der Tisch nicht. Danach WhatsApp an den Gast.
          </p>
          <p className="antonio-druck-zeile">
            <Link to={antonioDruckPfad('reservierungen', 'admin')}>Drucken / PDF</Link>
          </p>
          {anfragen.length === 0 ? <p style={{ margin: 0, color: '#5c5650' }}>Noch keine Reservierung.</p> : null}
          {anfragen.map((a) => (
            <div className={`antonio-bestellung ${a.status === 'neu' ? 'neu' : ''}`} key={a.id}>
              <p><strong>{a.status === 'neu' ? 'Wartet' : 'Bestätigt'} · {a.name}</strong> · {a.telefon}</p>
              <p>{a.tag} um {a.uhrzeit} · {a.personen} Personen</p>
              {a.zeilen.length ? <p>Vorbestellt: {a.zeilen.map((z) => `${z.anzahl} × ${z.name}`).join(', ')} · {a.summe}</p> : null}
              {a.notiz ? <p>Notiz: {a.notiz}</p> : null}
              <div className="antonio-bestellung-knoepfe">
                {a.status === 'neu' ? (
                  <button type="button" className="antonio-admin-neben" onClick={() => {
                    if (!teamBereit()) return
                    setAntonioAnfrageStatus(a.id, 'bestaetigt')
                    setAnfragen(loadAntonioAnfragen())
                    setProtokoll(loadAntonioProtokoll())
                    void antonioWhatsAppSenden(a.telefon, antonioReservierungBestaetigungText(a, inhalt.name)).then((ergebnis) => {
                      if (ergebnis === 'kopiert') setStatus('Bestätigungstext ist kopiert. Am Handy öffnet sich WhatsApp.')
                      else if (ergebnis === 'whatsapp') setStatus('WhatsApp ist offen. Bitte dort auf Senden tippen.')
                    })
                  }}>Bestätigen</button>
                ) : (
                  <button type="button" className="antonio-admin-neben" onClick={() => { if (!teamBereit()) return; setAntonioAnfrageStatus(a.id, 'neu'); bekanntEingang.current.delete(antonioEingangSchluessel('anfrage', a.id)); setAnfragen(loadAntonioAnfragen()); setProtokoll(loadAntonioProtokoll()) }}>Wieder warten</button>
                )}
                <AntonioAnrufKnopf telefon={a.telefon} />
                <button type="button" className="antonio-admin-neben" onClick={() => { if (!teamBereit()) return; removeAntonioAnfrage(a.id); setAnfragen(loadAntonioAnfragen()); setProtokoll(loadAntonioProtokoll()) }}>Löschen</button>
              </div>
              {antonioProtokollFuer(a.id).length > 0 ? (
                <div className="antonio-protokoll-kurz">
                  {antonioProtokollFuer(a.id).slice(0, 4).map((eintrag) => (
                    <p key={eintrag.id}>{antonioProtokollZeile(eintrag)}</p>
                  ))}
                </div>
              ) : null}
              {a.status === 'bestaetigt' ? (
                <AntonioWhatsAppKnopf
                  telefon={a.telefon}
                  text={antonioReservierungBestaetigungText(a, inhalt.name)}
                  label="WhatsApp an den Gast"
                />
              ) : null}
            </div>
          ))}
        </section>

        ) : null}

        {bereich === 'gaeste' ? (
        <>
        <section className="antonio-admin-karte">
          <h2>Kunden</h2>
          <p className="antonio-admin-hinweis">Dieselbe Telefonnummer bleibt ein Gast. Notiz merken, wenn ihr etwas behalten wollt.</p>
          <p className="antonio-druck-zeile">
            <Link to={antonioDruckPfad('kunden', 'admin')}>Drucken / PDF</Link>
          </p>
          <label>
            Suchen
            <input value={kundenSuche} placeholder="Name oder Telefon" onChange={(e) => setKundenSuche(e.target.value)} />
          </label>
          {antonioKundenSuche(kunden, kundenSuche).length === 0 ? <p style={{ margin: '0.5rem 0 0', color: '#5c5650' }}>Noch kein Gast.</p> : null}
          {antonioKundenSuche(kunden, kundenSuche).map((k) => (
            <div className="antonio-bestellung" key={k.id}>
              <p><strong>{k.name}</strong> · {k.telefon}</p>
              <p>{k.verlauf.length} Kontakte · zuletzt {k.zuletzt.slice(0, 10)}</p>
              <div className="antonio-bestellung-knoepfe">
                <AntonioAnrufKnopf telefon={k.telefon} />
                <button type="button" className="antonio-admin-neben" onClick={() => setOffenerKunde(offenerKunde === k.id ? '' : k.id)}>
                  {offenerKunde === k.id ? 'Zuklappen' : 'Verlauf'}
                </button>
                <button type="button" className="antonio-admin-neben" onClick={() => { removeAntonioKunde(k.id); setKunden(loadAntonioKunden()); if (offenerKunde === k.id) setOffenerKunde('') }}>Löschen</button>
              </div>
              <AntonioWhatsAppKnopf telefon={k.telefon} text="" label="WhatsApp an den Gast" />
              {offenerKunde === k.id ? (
                <div style={{ marginTop: '0.55rem' }}>
                  {k.verlauf.map((e, i) => (
                    <p key={`${k.id}-${i}`}>{e.zeit.slice(0, 16).replace('T', ' ')} · {e.art === 'bestellung' ? 'Bestellung' : e.art === 'notiz' ? 'Notiz' : e.art === 'feedback' ? 'Feedback' : e.art === 'kontakt' ? 'Daten' : 'Reservierung'} · {e.text}</p>
                  ))}
                  <label>
                    Notiz
                    <input
                      value={k.notiz}
                      placeholder="z. B. Stammgast, lieber Garten"
                      onChange={(ev) => {
                        const wert = ev.target.value
                        setKunden((prev) => prev.map((x) => (x.id === k.id ? { ...x, notiz: wert } : x)))
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className="antonio-admin-neben"
                    style={{ marginTop: '0.45rem' }}
                    onClick={() => { setAntonioKundeNotiz(k.id, k.notiz); setKunden(loadAntonioKunden()) }}
                  >
                    Notiz merken
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </section>

        <section className="antonio-admin-karte">
          <h2>Feedback</h2>
          <p className="antonio-admin-hinweis">Oben die Auswertung, darunter jede Stimme. Fertig antippen, wenn gelesen.</p>
          <p className="antonio-druck-zeile">
            <Link to={antonioDruckPfad('feedback', 'admin')}>Drucken / PDF</Link>
          </p>
          {feedbacks.length === 0 ? (
            <p style={{ margin: 0, color: '#5c5650' }}>Noch kein Feedback. Sobald Gäste am Tisch etwas hinterlassen, steht hier die Auswertung.</p>
          ) : (
            <FeedbackAuswertung liste={feedbacks} />
          )}
          {feedbacks.length > 0 ? (
            <>
              <label>
                Suchen
                <input value={feedbackSuche} placeholder="Name, Telefon oder Satz" onChange={(e) => setFeedbackSuche(e.target.value)} />
              </label>
              <div className="antonio-feedback-filter">
                {([
                  ['alle', 'Alle'],
                  ['neu', 'Neu'],
                  ['fertig', 'Fertig'],
                ] as const).map(([wert, label]) => (
                  <button
                    key={wert}
                    type="button"
                    className={feedbackStand === wert ? 'an' : ''}
                    onClick={() => setFeedbackStand(wert)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {antonioFeedbackSuche(feedbacks, feedbackSuche, feedbackStand).map((f) => (
            <div className={`antonio-bestellung ${f.status === 'neu' ? 'neu' : ''}`} key={f.id}>
              <p><strong>{f.status === 'neu' ? 'Neu' : 'Fertig'} · {f.name}</strong> · {f.telefon}{f.email ? ` · ${f.email}` : ''}</p>
              <p style={{ color: '#5c5650' }}>{f.erstellt.slice(0, 16).replace('T', ' ')}</p>
              {antonioFeedbackZeilen(f).map((zeile) => (
                <p key={`${f.id}-${zeile}`}>{zeile}</p>
              ))}
              <div className="antonio-bestellung-knoepfe">
                {f.status === 'neu' ? (
                  <button type="button" className="antonio-admin-neben" onClick={() => { setAntonioFeedbackStatus(f.id, 'fertig'); setFeedbacks(loadAntonioFeedback()) }}>Fertig</button>
                ) : (
                  <button type="button" className="antonio-admin-neben" onClick={() => { setAntonioFeedbackStatus(f.id, 'neu'); setFeedbacks(loadAntonioFeedback()) }}>Wieder neu</button>
                )}
                <button type="button" className="antonio-admin-neben" onClick={() => { removeAntonioFeedback(f.id); setFeedbacks(loadAntonioFeedback()) }}>Löschen</button>
              </div>
            </div>
          ))}
        </section>
        </>
        ) : null}

        {bereich === 'heute' ? (
        <>
        <section className="antonio-admin-karte">
          <h2>Abholbestellungen</h2>
          <p className="antonio-admin-hinweis">Bestätigen antippen, sonst gilt die Bestellung nicht. Danach WhatsApp an den Gast.</p>
          <p className="antonio-druck-zeile">
            <Link to={antonioDruckPfad('bestellungen', 'admin')}>Drucken / PDF</Link>
          </p>
          {bestellungen.length === 0 ? <p style={{ margin: 0, color: '#5c5650' }}>Noch keine Bestellung.</p> : null}
          {bestellungen.map((b) => (
            <div className={`antonio-bestellung ${b.status === 'neu' ? 'neu' : ''}`} key={b.id}>
              <p><strong>{b.status === 'neu' ? 'Wartet' : 'Bestätigt'} · {b.name}</strong> · {b.telefon}</p>
              <p>Abholung {b.tag} um {b.uhrzeit} · {b.summe}</p>
              <p>{b.zeilen.map((z) => `${z.anzahl} × ${z.nr ? `${z.nr} ` : ''}${z.name}`).join(', ')}</p>
              {b.notiz ? <p>Notiz: {b.notiz}</p> : null}
              <div className="antonio-bestellung-knoepfe">
                {b.status === 'neu' ? (
                  <button type="button" className="antonio-admin-neben" onClick={() => {
                    if (!teamBereit()) return
                    setAntonioBestellungStatus(b.id, 'bestaetigt')
                    setBestellungen(loadAntonioBestellungen())
                    setProtokoll(loadAntonioProtokoll())
                    void antonioWhatsAppSenden(b.telefon, antonioBestellungBestaetigungText(b, inhalt.name)).then((ergebnis) => {
                      if (ergebnis === 'kopiert') setStatus('Bestätigungstext ist kopiert. Am Handy öffnet sich WhatsApp.')
                      else if (ergebnis === 'whatsapp') setStatus('WhatsApp ist offen. Bitte dort auf Senden tippen.')
                    })
                  }}>Bestätigen</button>
                ) : (
                  <button type="button" className="antonio-admin-neben" onClick={() => { if (!teamBereit()) return; setAntonioBestellungStatus(b.id, 'neu'); bekanntEingang.current.delete(antonioEingangSchluessel('bestellung', b.id)); setBestellungen(loadAntonioBestellungen()); setProtokoll(loadAntonioProtokoll()) }}>Wieder warten</button>
                )}
                <AntonioAnrufKnopf telefon={b.telefon} />
                <button type="button" className="antonio-admin-neben" onClick={() => { if (!teamBereit()) return; removeAntonioBestellung(b.id); setBestellungen(loadAntonioBestellungen()); setProtokoll(loadAntonioProtokoll()) }}>Löschen</button>
              </div>
              {antonioProtokollFuer(b.id).length > 0 ? (
                <div className="antonio-protokoll-kurz">
                  {antonioProtokollFuer(b.id).slice(0, 4).map((eintrag) => (
                    <p key={eintrag.id}>{antonioProtokollZeile(eintrag)}</p>
                  ))}
                </div>
              ) : null}
              {b.status === 'bestaetigt' ? (
                <AntonioWhatsAppKnopf
                  telefon={b.telefon}
                  text={antonioBestellungBestaetigungText(b, inhalt.name)}
                  label="WhatsApp an den Gast"
                />
              ) : null}
            </div>
          ))}
        </section>

        <section className="antonio-admin-karte">
          <h2>Protokoll</h2>
          <p className="antonio-admin-hinweis">Zur Kontrolle: wer hat reserviert, bestätigt, zurückgesetzt oder gelöscht. Löschen der Reservierung löscht das Protokoll nicht.</p>
          <p className="antonio-druck-zeile">
            <Link to={antonioDruckPfad('protokoll', 'admin')}>Drucken / PDF</Link>
          </p>
          {protokoll.length === 0 ? <p style={{ margin: 0, color: '#5c5650' }}>Noch kein Eintrag.</p> : null}
          {protokoll.map((eintrag) => (
            <div className="antonio-bestellung" key={eintrag.id}>
              <p><strong>{eintrag.wer}</strong> · {eintrag.werArt === 'gast' ? 'Gast' : 'Team'}</p>
              <p>{antonioProtokollZeile(eintrag)}</p>
              {eintrag.gastTelefon ? <p>{eintrag.gastTelefon}</p> : null}
              {eintrag.text ? <p>{eintrag.text}</p> : null}
            </div>
          ))}
        </section>
        </>

        ) : null}

        {bereich === 'lokal' ? (
        <>
        <section className="antonio-admin-karte">
          <h2>Lokal</h2>
          <label>Name<input value={inhalt.name} onChange={(e) => setInhalt({ ...inhalt, name: e.target.value })} /></label>
          <label>Satz oben<input value={inhalt.tagline} onChange={(e) => setInhalt({ ...inhalt, tagline: e.target.value })} /></label>
          <label>Adresse<input value={inhalt.address} onChange={(e) => setInhalt({ ...inhalt, address: e.target.value })} /></label>
          <label>Ort<input value={inhalt.city} onChange={(e) => setInhalt({ ...inhalt, city: e.target.value })} /></label>
          <label>Telefon Festnetz<input value={inhalt.phoneDisplay} onChange={(e) => setInhalt({ ...inhalt, phoneDisplay: e.target.value })} /></label>
          <label>
            Ruhetag
            <select value={inhalt.ruhetag} onChange={(e) => setInhalt({ ...inhalt, ruhetag: Number(e.target.value) })}>
              {WOCHENTAGE.map((tag, i) => (
                <option key={tag} value={i}>{tag}</option>
              ))}
            </select>
          </label>
          {inhalt.slots.map((slot, i) => (
            <div key={slot.name + i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.4rem' }}>
              <label>Zeit<input value={slot.name} onChange={(e) => {
                const slots = inhalt.slots.map((s, n) => (n === i ? { ...s, name: e.target.value } : s))
                setInhalt({ ...inhalt, slots })
              }} /></label>
              <label>Von<input value={slot.von} onChange={(e) => {
                const slots = inhalt.slots.map((s, n) => (n === i ? { ...s, von: e.target.value } : s))
                setInhalt({ ...inhalt, slots })
              }} /></label>
              <label>Bis<input value={slot.bis} onChange={(e) => {
                const slots = inhalt.slots.map((s, n) => (n === i ? { ...s, bis: e.target.value } : s))
                setInhalt({ ...inhalt, slots })
              }} /></label>
            </div>
          ))}
        </section>

        <section className="antonio-admin-karte">
          <h2>Urlaub, Feiertage, Hinweise</h2>
          <p style={{ margin: '0 0 0.4rem', color: '#5c5650' }}>Urlaub und Feiertag schließen das Lokal. Ein Hinweis bleibt nur als Text stehen.</p>
          {inhalt.urlaube.length === 0 ? <p style={{ margin: 0, color: '#5c5650' }}>Noch kein Eintrag.</p> : null}
          {inhalt.urlaube.map((eintrag, i) => (
            <div className="antonio-urlaub" key={`urlaub-${i}`}>
              <label>Von<input type="date" value={eintrag.von} onChange={(e) => {
                const urlaube = inhalt.urlaube.map((u, n) => (n === i ? { ...u, von: e.target.value } : u))
                setInhalt({ ...inhalt, urlaube })
                setStatus('')
              }} /></label>
              <label>Bis<input type="date" value={eintrag.bis} onChange={(e) => {
                const urlaube = inhalt.urlaube.map((u, n) => (n === i ? { ...u, bis: e.target.value } : u))
                setInhalt({ ...inhalt, urlaube })
                setStatus('')
              }} /></label>
              <label>
                Art
                <select value={eintrag.art} onChange={(e) => {
                  const urlaube = inhalt.urlaube.map((u, n) => (n === i ? { ...u, art: e.target.value as AntonioSondertagArt } : u))
                  setInhalt({ ...inhalt, urlaube })
                  setStatus('')
                }}>
                  {ANTONIO_SONDERTAG_ARTEN.map((art) => (
                    <option key={art.id} value={art.id}>{art.label}</option>
                  ))}
                </select>
              </label>
              <label>Text<input value={eintrag.text} placeholder="z. B. Betriebsferien" onChange={(e) => {
                const urlaube = inhalt.urlaube.map((u, n) => (n === i ? { ...u, text: e.target.value } : u))
                setInhalt({ ...inhalt, urlaube })
                setStatus('')
              }} /></label>
              <button
                type="button"
                className="antonio-admin-neben"
                onClick={() => {
                  setInhalt({ ...inhalt, urlaube: inhalt.urlaube.filter((_, n) => n !== i) })
                  setStatus('')
                }}
              >
                Löschen
              </button>
            </div>
          ))}
          <button
            type="button"
            className="antonio-admin-neben"
            style={{ marginTop: '0.7rem' }}
            onClick={() => setInhalt({
              ...inhalt,
              urlaube: [...inhalt.urlaube, { von: '', bis: '', art: 'urlaub', text: '' }],
            })}
          >
            Eintrag dazu
          </button>
        </section>

        <section className="antonio-admin-karte" id="admin-angebote">
          <h2>Aktionen, Spezialangebote, Empfehlungen</h2>
          <p style={{ margin: '0 0 0.4rem', color: '#5c5650' }}>
            Der Gast sieht nur, was angehakt ist und heute gilt. Ohne Datum gilt es immer. Preis nur eintragen, wenn er stimmt.
          </p>
          {inhalt.angebote.length === 0 ? <p style={{ margin: 0, color: '#5c5650' }}>Noch kein Eintrag. Der Gast sieht dann: Derzeit keine aktuellen Angebote.</p> : null}
          {inhalt.angebote.map((eintrag, i) => (
            <div className="antonio-angebot-admin" key={eintrag.id}>
              <div className="antonio-angebot-admin-zeile">
                <label>
                  Art
                  <select
                    value={eintrag.art}
                    onChange={(e) => {
                      const angebote = inhalt.angebote.map((a, n) => (n === i ? { ...a, art: e.target.value as AntonioAngebotArt } : a))
                      setInhalt({ ...inhalt, angebote })
                      setStatus('')
                    }}
                  >
                    {ANTONIO_ANGEBOT_ARTEN.map((art) => (
                      <option key={art.id} value={art.id}>{art.label}</option>
                    ))}
                  </select>
                </label>
                <label>Titel<input value={eintrag.titel} placeholder="z. B. 110 Margherita" onChange={(e) => {
                  const angebote = inhalt.angebote.map((a, n) => (n === i ? { ...a, titel: e.target.value } : a))
                  setInhalt({ ...inhalt, angebote })
                  setStatus('')
                }} /></label>
                <label>Preis<input value={eintrag.preis} placeholder="7,50 €" onChange={(e) => {
                  const angebote = inhalt.angebote.map((a, n) => (n === i ? { ...a, preis: e.target.value } : a))
                  setInhalt({ ...inhalt, angebote })
                  setStatus('')
                }} /></label>
              </div>
              <label>Text<input value={eintrag.text} placeholder="Kurz, was der Gast wissen soll" onChange={(e) => {
                const angebote = inhalt.angebote.map((a, n) => (n === i ? { ...a, text: e.target.value } : a))
                setInhalt({ ...inhalt, angebote })
                setStatus('')
              }} /></label>
              <div className="antonio-angebot-admin-daten">
                <label>Von<input type="date" value={eintrag.von} onChange={(e) => {
                  const angebote = inhalt.angebote.map((a, n) => (n === i ? { ...a, von: e.target.value } : a))
                  setInhalt({ ...inhalt, angebote })
                  setStatus('')
                }} /></label>
                <label>Bis<input type="date" value={eintrag.bis} onChange={(e) => {
                  const angebote = inhalt.angebote.map((a, n) => (n === i ? { ...a, bis: e.target.value } : a))
                  setInhalt({ ...inhalt, angebote })
                  setStatus('')
                }} /></label>
                <label className="aktiv-label">
                  <input
                    type="checkbox"
                    checked={eintrag.aktiv}
                    onChange={(e) => {
                      const angebote = inhalt.angebote.map((a, n) => (n === i ? { ...a, aktiv: e.target.checked } : a))
                      setInhalt({ ...inhalt, angebote })
                      setStatus('')
                    }}
                  />
                  Sichtbar
                </label>
                <button
                  type="button"
                  className="antonio-admin-neben"
                  onClick={() => {
                    setInhalt({ ...inhalt, angebote: inhalt.angebote.filter((_, n) => n !== i) })
                    setStatus('')
                  }}
                >
                  Löschen
                </button>
              </div>
              {eintrag.von && eintrag.bis && eintrag.von > eintrag.bis ? (
                <p className="antonio-admin-fehler">Von liegt nach Bis. So sieht der Gast das Angebot nicht.</p>
              ) : null}
            </div>
          ))}
          <button
            type="button"
            className="antonio-admin-neben"
            style={{ marginTop: '0.7rem' }}
            onClick={() => setInhalt({
              ...inhalt,
              angebote: [...inhalt.angebote, {
                id: antonioNeuesAngebotId(),
                art: 'aktion',
                titel: '',
                text: '',
                preis: '',
                von: '',
                bis: '',
                aktiv: true,
              }],
            })}
          >
            Angebot dazu
          </button>
        </section>

        <section className="antonio-admin-karte">
          <h2>Fotos</h2>
          <div className="antonio-admin-fotos">
            {ANTONIO_FOTO_SLOTS.map((slot) => (
              <div className="antonio-admin-foto" key={slot.id}>
                {bilder ? <img src={bilder[slot.id]} alt={slot.label} /> : <img alt="" />}
                <div>
                  <strong>{slot.label}</strong>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const datei = e.target.files?.[0]
                      e.target.value = ''
                      void fotoErsetzen(slot.id, datei)
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        </>
        ) : null}

        {bereich === 'karte' ? (
        <section className="antonio-admin-karte" id="admin-karte">
          <h2>Speisekarte</h2>
          <p style={{ margin: '0 0 0.4rem', color: '#5c5650' }}>
            Nummer, Name, Text und Preis in einer Zeile. Suchen, Bereich antippen, ändern, Speichern. Was auf den Fotos unten abgeschnitten war, einfach mit Gericht dazu ergänzen.
          </p>
          <p className="antonio-druck-zeile">
            {ANTONIO_DRUCK_KARTEN.map((karte) => (
              <Link key={karte.art} to={antonioDruckPfad(karte.art, 'admin')}>{karte.titel} · Drucken / PDF</Link>
            ))}
          </p>
          <label>
            Suchen
            <input value={suche} placeholder="z. B. Pizza, 110, Tiramisu" onChange={(e) => setSuche(e.target.value)} />
          </label>
          <nav className="antonio-karte-sprung" aria-label="Bereiche der Speisekarte">
            {inhalt.karte.map((block, i) => (
              <a key={`${block.titel}-${i}`} href={`#admin-karte-${i}`}>{block.titel}</a>
            ))}
          </nav>
          {inhalt.karte.map((block, bi) => {
            const sichtbar = block.gerichte
              .map((g, gi) => ({ g, gi }))
              .filter(({ g }) => gerichtPasst(g) || block.titel.toLowerCase().includes(sucheKlein))
            if (sucheKlein && sichtbar.length === 0 && !block.titel.toLowerCase().includes(sucheKlein)) return null
            return (
              <div key={`${block.titel}-${bi}`} id={`admin-karte-${bi}`} style={{ marginTop: '0.9rem' }}>
                <label>
                  Bereich
                  <input
                    value={block.titel}
                    onChange={(e) => {
                      const karte = inhalt.karte.map((b, n) => (n === bi ? { ...b, titel: e.target.value } : b))
                      setInhalt({ ...inhalt, karte })
                      setStatus('')
                    }}
                  />
                </label>
                <label>
                  Hinweis zum Bereich
                  <input
                    value={block.hinweis ?? ''}
                    placeholder="z. B. Beilage nach Wahl"
                    onChange={(e) => {
                      const karte = inhalt.karte.map((b, n) => (n === bi ? { ...b, hinweis: e.target.value } : b))
                      setInhalt({ ...inhalt, karte })
                      setStatus('')
                    }}
                  />
                </label>
                {sichtbar.map(({ g, gi }) => (
                  <div className="antonio-gericht" key={`${bi}-${gi}`}>
                    <input value={g.nr} placeholder="Nr." onChange={(e) => gerichtAendern(bi, gi, 'nr', e.target.value)} />
                    <input value={g.name} placeholder="Gericht" onChange={(e) => gerichtAendern(bi, gi, 'name', e.target.value)} />
                    <input value={g.note} placeholder="Kurzbeschreibung" onChange={(e) => gerichtAendern(bi, gi, 'note', e.target.value)} />
                    <input value={g.menge} placeholder="Menge" onChange={(e) => gerichtAendern(bi, gi, 'menge', e.target.value)} />
                    <input value={g.preis} placeholder="Preis" onChange={(e) => gerichtAendern(bi, gi, 'preis', e.target.value)} />
                    <button
                      type="button"
                      className="antonio-admin-neben"
                      onClick={() => {
                        const karte = inhalt.karte.map((b, n) =>
                          n !== bi ? b : { ...b, gerichte: b.gerichte.filter((_, x) => x !== gi) },
                        )
                        setInhalt({ ...inhalt, karte })
                        setStatus('')
                      }}
                    >
                      Löschen
                    </button>
                  </div>
                ))}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    className="antonio-admin-neben"
                    onClick={() => {
                      const karte = inhalt.karte.map((b, n) =>
                        n !== bi ? b : { ...b, gerichte: [...b.gerichte, { nr: '', name: '', note: '', preis: '', menge: '' }] },
                      )
                      setInhalt({ ...inhalt, karte })
                    }}
                  >
                    Gericht dazu
                  </button>
                  <button
                    type="button"
                    className="antonio-admin-neben"
                    onClick={() => {
                      setInhalt({ ...inhalt, karte: inhalt.karte.filter((_, n) => n !== bi) })
                      setStatus('')
                    }}
                  >
                    Bereich löschen
                  </button>
                </div>
              </div>
            )
          })}
          <button
            type="button"
            className="antonio-admin-neben"
            style={{ marginTop: '0.9rem' }}
            onClick={() => setInhalt({ ...inhalt, karte: [...inhalt.karte, { titel: 'Neuer Bereich', hinweis: '', gerichte: [] }] })}
          >
            Bereich dazu
          </button>
        </section>
        ) : null}

        <p style={{ marginTop: '1.1rem' }}>
          <button type="button" className="antonio-admin-speichern" onClick={speichern}>Speichern</button>
        </p>
        <AntonioCopyrightFuss hell />
      </div>
    </div>
  )
}
