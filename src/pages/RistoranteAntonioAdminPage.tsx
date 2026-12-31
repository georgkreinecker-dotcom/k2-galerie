import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import AntonioAnrufKnopf from '../components/AntonioAnrufKnopf'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import AntonioWhatsAppKnopf from '../components/AntonioWhatsAppKnopf'
import AntonioDruckFotoPflege from '../components/AntonioDruckFotoPflege'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'
import {
  ANTONIO_ANGEBOT_ARTEN,
  ANTONIO_BILDER,
  ANTONIO_FOTO_SLOTS,
  ANTONIO_MARKETING,
  ANTONIO_SOCIAL_FOTO,
  ANTONIO_HANDY_SEITE,
  ANTONIO_SONDERTAG_ARTEN,
  RISTORANTE_ANTONIO_KUNDE,
  antonioGastPfad,
  antonioGeorgMitnehmenAdminQrUrl,
  antonioGeorgMitnehmenZeigenQrUrl,
  antonioOeffentlicheAppBereit,
  antonioPaechterQrUrl,
  antonioDatumKurz,
  antonioDruckPfad,
  antonioLizenzDruckPfad,
  antonioHeute,
  antonioNeuesAngebotId,
  antonioTagIso,
  type AntonioAngebotArt,
  type AntonioFotoSlot,
  type AntonioSondertagArt,
} from '../config/ristoranteAntonio'
import { compressImageForStorage } from '../utils/compressImageForStorage'
import {
  ANTONIO_INHALT_EVENT,
  loadAntonioInhalt,
  saveAntonioInhalt,
  telefonZuTel,
  type AntonioInhalt,
} from '../utils/antonioInhalt'
import { bringeAntonioStandHoch, sendeAntonioStand, zieheAntonioStand } from '../utils/antonioStand'
import { antonioStandBrauchtSchutz } from '../config/ristoranteAntonio'
import {
  antonioFotoPosition,
  antonioFotoStandardFokus,
  deleteAntonioFoto,
  loadAntonioFotoBibliothek,
  saveAntonioFoto,
  saveAntonioFotoFokus,
  type AntonioFotoFokus,
} from '../utils/antonioFotos'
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
  antonioDankeschoenText,
  antonioIstHandyNummer,
  antonioReservierungBestaetigungText,
  antonioWhatsAppSenden,
} from '../utils/antonioWhatsApp'
import { antonioKundeStand } from '../utils/antonioGastStand'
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
  antonioNeueEingaenge,
  antonioWartendeEingaenge,
  type AntonioEingang,
} from '../utils/antonioAdminEingang'
import {
  ANTONIO_PROTOKOLL_EVENT,
  antonioAdminDarfTeamTat,
  antonioAdminIstMac,
  antonioAlltagBegruessung,
  antonioProtokollFuer,
  antonioProtokollZeile,
  loadAntonioAdminHandy,
  loadAntonioAdminWer,
  loadAntonioProtokoll,
  saveAntonioAdminHandy,
  saveAntonioAdminHandyAusQr,
  type AntonioProtokollEintrag,
} from '../utils/antonioProtokoll'
import { antonioSocialBeitraege } from '../utils/antonioSocial'
import {
  ANTONIO_KALENDER_WOCHENTAGE,
  ANTONIO_MONATSNAMEN,
  antonioAnfragenAmTag,
  antonioFeedbackKurz,
  antonioKalenderMonat,
  antonioKundenStatistik,
  antonioSpeisenStatistik,
} from '../utils/antonioUeberblick'
import {
  antonioLizenzBetragText,
  antonioLizenzMonatIso,
  antonioLizenzMonatRechnung,
  antonioLizenzMonatTitel,
} from '../utils/antonioLizenz'

const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']

type AntonioAdminBereich = 'heute' | 'gaeste' | 'lokal' | 'karte' | 'zeigen'

const ADMIN_BEREICHE: { id: AntonioAdminBereich; titel: string; text: string }[] = [
  { id: 'heute', titel: 'Heute', text: 'Reservierung und Kalender' },
  { id: 'gaeste', titel: 'Gäste', text: 'Bestellungen, Kunden, Feedback' },
  { id: 'lokal', titel: 'Lokal', text: 'Stammdaten, Zeiten, Fotos' },
  { id: 'karte', titel: 'Speisekarte', text: 'Gerichte und Angebote' },
  { id: 'zeigen', titel: 'Drucksorten', text: 'Karten, Flyer, Social Media' },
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

/** Admin: Fotos, Speisekarte, Lokal-Daten, Anfragen, Bestellungen und Kunden. Pflege-Daten im gemeinsamen Stand. */
export default function RistoranteAntonioAdminPage() {
  useAntonioGastTitel('Admin')
  const [inhalt, setInhalt] = useState<AntonioInhalt>(() => loadAntonioInhalt())
  const inhaltDirty = useRef(false)
  const inhaltBereit = useRef(false)
  const ignoreInhaltDirty = useRef(false)
  const [bilder, setBilder] = useState<Record<AntonioFotoSlot, string> | null>(null)
  const [fotoFokus, setFotoFokus] = useState<Record<AntonioFotoSlot, AntonioFotoFokus>>(() => antonioFotoStandardFokus())
  const [fotoEigen, setFotoEigen] = useState<Partial<Record<AntonioFotoSlot, boolean>>>({})
  const [bestellungen, setBestellungen] = useState<AntonioBestellung[]>(() => loadAntonioBestellungen())
  const [anfragen, setAnfragen] = useState<AntonioAnfrage[]>(() => loadAntonioAnfragen())
  const [kunden, setKunden] = useState<AntonioKunde[]>(() => loadAntonioKunden())
  const [feedbacks, setFeedbacks] = useState<AntonioFeedback[]>(() => loadAntonioFeedback())
  const [kundenSuche, setKundenSuche] = useState('')
  const [lizenzMonat, setLizenzMonat] = useState(() => antonioLizenzMonatIso())
  const [feedbackSuche, setFeedbackSuche] = useState('')
  const [feedbackStand, setFeedbackStand] = useState<'alle' | AntonioFeedbackStatus>('alle')
  const [offenerKunde, setOffenerKunde] = useState('')
  const [status, setStatus] = useState('')
  const [fehler, setFehler] = useState('')
  const [suche, setSuche] = useState('')
  const [eingang, setEingang] = useState<AntonioEingang | null>(null)
  const [bereich, setBereich] = useState<AntonioAdminBereich>('heute')
  const [adminWer, setAdminWer] = useState(() => {
    if (typeof window !== 'undefined') {
      const ausQr = saveAntonioAdminHandyAusQr(window.location.search)
      if (ausQr) return ausQr
    }
    return loadAntonioAdminWer()
  })
  const [adminHandy, setAdminHandy] = useState(() => loadAntonioAdminHandy())
  const [handyEingabe, setHandyEingabe] = useState('')
  const [paechterQr, setPaechterQr] = useState<Record<string, string>>({})
  const [georgQr, setGeorgQr] = useState({ admin: '', zeigen: '', mitnehmenAdmin: '', mitnehmenZeigen: '' })
  const [mitnehmenBereit, setMitnehmenBereit] = useState(false)
  const [protokoll, setProtokoll] = useState<AntonioProtokollEintrag[]>(() => loadAntonioProtokoll())
  const [kalenderJahr, setKalenderJahr] = useState(() => new Date().getFullYear())
  const [kalenderMonat, setKalenderMonat] = useState(() => new Date().getMonth())
  const [kalenderTag, setKalenderTag] = useState(() => antonioTagIso())
  const bekanntEingang = useRef<Set<string>>(new Set())
  const ersterEingang = useRef(true)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (!params.has('handy')) return
    params.delete('handy')
    const rest = params.toString()
    const next = `${window.location.pathname}${rest ? `?${rest}` : ''}${window.location.hash}`
    window.history.replaceState(null, '', next)
  }, [])

  useEffect(() => {
    let aktiv = true
    const next: Record<string, string> = {}
    void Promise.all(
      inhalt.team.map(async (person) => {
        next[person.id] = await QRCode.toDataURL(antonioPaechterQrUrl(person.id), {
          width: 220,
          margin: 1,
          color: { dark: '#1a120e', light: '#fffaf4' },
        })
      }),
    ).then(() => {
      if (aktiv) setPaechterQr(next)
    }).catch(() => {
      if (aktiv) setPaechterQr({})
    })
    return () => {
      aktiv = false
    }
  }, [inhalt.team])

  useEffect(() => {
    let aktiv = true
    const qrOpt = { width: 220, margin: 1, color: { dark: '#1a120e', light: '#fffaf4' } }
    void antonioOeffentlicheAppBereit().then((bereit) => {
      if (aktiv) setMitnehmenBereit(bereit)
    })
    void Promise.all([
      QRCode.toDataURL(antonioGeorgMitnehmenAdminQrUrl(), qrOpt),
      QRCode.toDataURL(antonioGeorgMitnehmenZeigenQrUrl(), qrOpt),
    ]).then(([mitnehmenAdmin, mitnehmenZeigen]) => {
      if (aktiv) setGeorgQr({ admin: '', zeigen: '', mitnehmenAdmin, mitnehmenZeigen })
    }).catch(() => {
      if (aktiv) setGeorgQr({ admin: '', zeigen: '', mitnehmenAdmin: '', mitnehmenZeigen: '' })
    })
    return () => {
      aktiv = false
    }
  }, [])

  useEffect(() => {
    let aktiv = true
    const vorherTitel = document.title
    void loadAntonioFotoBibliothek().then((stand) => {
      if (!aktiv) return
      setBilder(stand.bilder)
      setFotoFokus(stand.fokus)
      setFotoEigen(stand.eigen)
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
    const ladenWer = () => {
      if (!aktiv) return
      setAdminHandy(loadAntonioAdminHandy())
      setAdminWer(loadAntonioAdminWer())
    }
    const ladenPflege = () => {
      if (!aktiv || inhaltDirty.current) return
      ignoreInhaltDirty.current = true
      setInhalt(loadAntonioInhalt())
      void loadAntonioFotoBibliothek().then((stand) => {
        if (!aktiv) return
        setBilder(stand.bilder)
        setFotoFokus(stand.fokus)
        setFotoEigen(stand.eigen)
      })
    }
    const vomServer = () => {
      void zieheAntonioStand().then(() => {
        if (aktiv) ladenPflege()
      })
    }
    vomServer()
    const standTakt = window.setInterval(vomServer, 4000)
    window.addEventListener(ANTONIO_INHALT_EVENT, ladenWer)
    window.addEventListener(ANTONIO_INHALT_EVENT, ladenPflege)
    window.addEventListener('storage', ladenWer)
    window.addEventListener('storage', ladenPflege)
    return () => {
      aktiv = false
      window.clearInterval(takt)
      window.clearInterval(standTakt)
      document.title = vorherTitel
      window.removeEventListener(ANTONIO_BESTELLUNG_EVENT, ladenKontakt)
      window.removeEventListener(ANTONIO_ANFRAGE_EVENT, ladenKontakt)
      window.removeEventListener(ANTONIO_KUNDEN_EVENT, ladenKontakt)
      window.removeEventListener(ANTONIO_FEEDBACK_EVENT, ladenKontakt)
      window.removeEventListener(ANTONIO_PROTOKOLL_EVENT, ladenKontakt)
      window.removeEventListener('storage', ladenKontakt)
      window.removeEventListener(ANTONIO_INHALT_EVENT, ladenWer)
      window.removeEventListener(ANTONIO_INHALT_EVENT, ladenPflege)
      window.removeEventListener('storage', ladenWer)
      window.removeEventListener('storage', ladenPflege)
    }
  }, [])

  useEffect(() => {
    if (!inhaltBereit.current) {
      inhaltBereit.current = true
      return
    }
    if (ignoreInhaltDirty.current) {
      ignoreInhaltDirty.current = false
      return
    }
    inhaltDirty.current = true
  }, [inhalt])

  function merkePaechterHandy(telefon: string): boolean {
    const name = saveAntonioAdminHandy(telefon)
    if (!name) {
      setFehler('Diese Nummer gehört nicht zu Duli oder Toni.')
      return false
    }
    setAdminHandy(loadAntonioAdminHandy())
    setAdminWer(name)
    setHandyEingabe('')
    setFehler('')
    setStatus(`Dieses Handy: ${name}`)
    return true
  }

  function teamBereit(): boolean {
    if (antonioAdminDarfTeamTat()) return true
    setFehler('Zuerst den eigenen QR scannen. Ohne erkanntes Handy geht Löschen nicht.')
    setBereich('heute')
    window.setTimeout(() => {
      document.getElementById('antonio-wer-arbeitet')?.scrollIntoView({ block: 'start' })
    }, 0)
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

  function speichern() {
    const next = { ...inhalt, phoneTel: telefonZuTel(inhalt.phoneDisplay) }
    saveAntonioInhalt(next)
    ignoreInhaltDirty.current = true
    setInhalt(loadAntonioInhalt())
    inhaltDirty.current = false
    setFehler('')
    setStatus('Gespeichert. Gemeinsamer Stand wird geschrieben …')
    void sendeAntonioStand().then((stand) => {
      setStatus(stand.hinweis || 'Gespeichert. Die Kundenseite zeigt den neuen Stand auf den verbundenen Geräten.')
      if (!stand.ok) setFehler(stand.hinweis)
    })
  }

  async function fotoErsetzen(slot: AntonioFotoSlot, datei: File | undefined) {
    if (!datei) return
    setFehler('')
    setStatus('Foto wird vorbereitet …')
    try {
      const dataUrl = await compressImageForStorage(datei, { context: 'pageHero' })
      await saveAntonioFoto(slot, dataUrl)
      const stand = await loadAntonioFotoBibliothek()
      setBilder(stand.bilder)
      setFotoFokus(stand.fokus)
      setFotoEigen(stand.eigen)
      setStatus('Foto gespeichert. Die Kundenseite zeigt es sofort.')
    } catch {
      setStatus('')
      setFehler('Das Foto konnte nicht übernommen werden.')
    }
  }

  async function fotosNeuLaden() {
    const stand = await loadAntonioFotoBibliothek()
    setBilder(stand.bilder)
    setFotoFokus(stand.fokus)
    setFotoEigen(stand.eigen)
  }

  async function fotoLoeschen(slot: AntonioFotoSlot) {
    setFehler('')
    try {
      await deleteAntonioFoto(slot)
      const stand = await loadAntonioFotoBibliothek()
      setBilder(stand.bilder)
      setFotoFokus(stand.fokus)
      setFotoEigen(stand.eigen)
      setStatus(stand.bilder[slot] ? 'Foto gelöscht. Wieder das bisherige Bild vom Lokal.' : 'Foto gelöscht. Bitte neu fotografieren oder ein Bild wählen.')
    } catch {
      setStatus('')
      setFehler('Das Foto konnte nicht gelöscht werden.')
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
  const wartendHeute = useMemo(() => anfragen.filter((a) => a.status === 'neu'), [anfragen])
  const wartendAbholung = useMemo(() => bestellungen.filter((b) => b.status === 'neu'), [bestellungen])
  const heuteStand = useMemo(() => antonioHeute(new Date(), inhalt), [inhalt])
  const begruessung = useMemo(
    () => antonioAlltagBegruessung({
      name: adminWer,
      ruhetag: heuteStand.ruhetag,
      wartend: wartend.length,
    }),
    [adminWer, heuteStand.ruhetag, wartend.length],
  )
  const kalenderTage = useMemo(
    () => antonioKalenderMonat(kalenderJahr, kalenderMonat, anfragen, inhalt.ruhetag),
    [kalenderJahr, kalenderMonat, anfragen, inhalt.ruhetag],
  )
  const kalenderListe = useMemo(() => antonioAnfragenAmTag(anfragen, kalenderTag), [anfragen, kalenderTag])
  const kundenZahlen = useMemo(() => antonioKundenStatistik(kunden), [kunden])
  const speisenZahlen = useMemo(() => antonioSpeisenStatistik(anfragen, bestellungen), [anfragen, bestellungen])
  const lizenzStand = useMemo(
    () => antonioLizenzMonatRechnung(lizenzMonat, anfragen, bestellungen),
    [lizenzMonat, anfragen, bestellungen],
  )
  const feedbackZahlen = useMemo(() => antonioFeedbackKurz(feedbacks), [feedbacks])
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
          display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.5rem; margin: 0.9rem 0 0.2rem;
        }
        .antonio-admin-nav button {
          text-align: left; border: 1px solid #e4d3c2; background: #fffefb; color: #1c1a18;
          border-radius: 14px; padding: 0.7rem 0.75rem; cursor: pointer;
        }
        .antonio-admin-nav button.an { background: #1a120e; color: #f6efe6; border-color: #1a120e; }
        .antonio-admin-nav button.wartet {
          border-color: #b54a1e;
          animation: antonio-heute-blink 1.1s ease-in-out infinite;
        }
        .antonio-admin-nav button.an.wartet { animation-name: antonio-heute-blink-an; }
        @keyframes antonio-heute-blink {
          0%, 100% { background: #fffefb; box-shadow: 0 0 0 0 rgba(181, 74, 30, 0); }
          50% { background: #f6d2c2; box-shadow: 0 0 0 4px rgba(181, 74, 30, 0.28); }
        }
        @keyframes antonio-heute-blink-an {
          0%, 100% { background: #1a120e; box-shadow: 0 0 0 0 rgba(243, 199, 164, 0); }
          50% { background: #b54a1e; box-shadow: 0 0 0 4px rgba(243, 199, 164, 0.45); }
        }
        @media (prefers-reduced-motion: reduce) {
          .antonio-admin-nav button.wartet { animation: none; background: #f6d2c2; }
          .antonio-admin-nav button.an.wartet { background: #b54a1e; }
        }
        .antonio-admin-nav strong { display: block; font-size: 1rem; }
        .antonio-admin-nav span { display: block; margin-top: 0.15rem; font-size: 0.75rem; color: #5c5650; }
        .antonio-admin-nav button.an span { color: #f3c7a4; }
        .antonio-admin-nav button.wartet span { color: #5c5650; }
        .antonio-admin-nav button.an.wartet span { color: #f3c7a4; }
        .antonio-admin-nav em {
          display: inline-block; margin-top: 0.35rem; font-style: normal; font-weight: 800;
          background: #b54a1e; color: #fff; border-radius: 999px; padding: 0.1rem 0.45rem; font-size: 0.75rem;
        }
        .antonio-admin-karte {
          background: #fffefb; border: 1px solid #e4d3c2; border-radius: 16px;
          padding: 1rem 1.05rem 1.15rem; margin-top: 0.9rem;
        }
        .antonio-admin-karte h2 { margin: 0 0 0.7rem; font-size: 1.2rem; }
        .antonio-admin-gruss { background: #fff7f1; border-color: #c45c26; }
        .antonio-admin-gruss h2 { margin: 0 0 0.35rem; font-size: 1.45rem; color: #1c1a18; }
        .antonio-admin-gruss p { margin: 0; color: #1c1a18; }
        .antonio-admin-hinweis { margin: 0.55rem 0 0; color: #5c5650; }
        .antonio-admin label { display: block; font-size: 0.82rem; font-weight: 700; margin: 0.55rem 0 0.2rem; }
        .antonio-admin input, .antonio-admin select, .antonio-admin textarea {
          width: 100%; box-sizing: border-box; padding: 0.55rem 0.65rem;
          border: 1px solid #d7c8b8; border-radius: 10px; font: 1rem ui-sans-serif, system-ui, sans-serif;
          background: #fff; color: #1c1a18;
        }
        .antonio-admin-fotos { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0.7rem; }
        .antonio-admin-foto { border: 1px solid #e4d3c2; border-radius: 12px; overflow: hidden; background: #fff; }
        .antonio-admin-foto-bild { position: relative; }
        .antonio-admin-foto img { width: 100%; height: 110px; object-fit: cover; display: block; background: #efe6db; cursor: pointer; }
        .antonio-admin-foto-leer {
          height: 110px; display: flex; align-items: center; justify-content: center;
          background: #efe6db; color: #5c5650; font-size: 0.82rem; text-align: center; padding: 0.6rem;
        }
        .antonio-foto-punkt {
          position: absolute; width: 12px; height: 12px; border-radius: 50%;
          background: #c45c26; border: 2px solid #fff; transform: translate(-50%, -50%);
          pointer-events: none;
        }
        .antonio-admin-foto div { padding: 0.55rem 0.6rem 0.7rem; }
        .antonio-admin-foto strong { display: block; font-size: 0.88rem; margin-bottom: 0.35rem; }
        .antonio-admin-foto input[type="file"] { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
        .antonio-admin-foto-knoepfe { display: flex; flex-wrap: wrap; gap: 0.35rem; }
        .antonio-admin-foto-knoepfe button { font-size: 0.78rem; padding: 0.4rem 0.65rem; min-height: 40px; }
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
        .antonio-paechter-qr { margin-top: 0.65rem; text-align: center; }
        .antonio-paechter-qr span { display: block; color: #5c5650; font-size: 0.82rem; }
        .antonio-paechter-qr img { width: min(100%, 180px); height: auto; margin-top: 0.45rem; }
        .antonio-georg-qr { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.7rem; margin-top: 0.75rem; }
        .antonio-georg-qr figure { margin: 0; text-align: center; background: #fff; border: 1px solid #e4d3c2; border-radius: 14px; padding: 0.7rem 0.6rem 0.85rem; }
        .antonio-georg-qr img { width: min(100%, 180px); height: auto; }
        .antonio-georg-qr figcaption { margin-top: 0.4rem; color: #5c5650; font-size: 0.82rem; line-height: 1.4; }
        .antonio-georg-qr strong { display: block; color: #1c1a18; font-size: 0.95rem; }
        .antonio-protokoll-kurz { margin-top: 0.55rem; }
        .antonio-protokoll-kurz p { margin: 0.15rem 0; color: #5c5650; font-size: 0.82rem; }
        .antonio-druck-zeile { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.45rem 0 0.2rem; }
        .antonio-druck-zeile a {
          background: #fff; color: #1c1a18; border: 1px solid #b54a1e; border-radius: 999px;
          padding: 0.55rem 0.9rem; font-weight: 700; text-decoration: none;
          min-height: 44px; box-sizing: border-box; display: inline-flex; align-items: center;
        }
        .antonio-druck-stueck {
          border: 1px solid #e4d3c2; border-radius: 14px; background: #fff;
          padding: 0.85rem 0.9rem 1rem; margin-top: 0.75rem;
        }
        .antonio-druck-stueck h3 { margin: 0 0 0.45rem; }
        .antonio-druck-foto { margin: 0.2rem 0 0.7rem; }
        .antonio-druck-foto .antonio-admin-foto-bild img { width: 100%; height: 140px; object-fit: cover; display: block; background: #efe6db; cursor: pointer; border-radius: 10px; }
        .antonio-druck-foto input[type="file"] { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
        .antonio-druck-foto label { margin-top: 0.55rem; }
        .antonio-druck-gruppe { margin-top: 1.15rem; }
        .antonio-druck-gruppe h3 { margin: 0 0 0.2rem; font-size: 1.05rem; }
        .antonio-druck-gruppe > p { margin: 0 0 0.55rem; color: #5c5650; }
        .antonio-zeigen-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.55rem; margin-top: 0.55rem; }
        .antonio-zeigen-karte {
          display: block; background: #fff; color: #1c1a18; border: 1px solid #e4d3c2;
          border-radius: 14px; padding: 0.8rem 0.85rem; text-decoration: none;
        }
        .antonio-zeigen-karte strong { display: block; font-size: 1rem; }
        .antonio-zeigen-karte span { display: block; margin-top: 0.2rem; color: #5c5650; font-size: 0.82rem; line-height: 1.35; }
        .antonio-zeigen-karte em {
          display: block; margin-top: 0.5rem; font-style: normal; font-weight: 800; color: #b54a1e; font-size: 0.86rem;
        }
        .antonio-kalender-kopf { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin: 0.2rem 0 0.55rem; }
        .antonio-kalender-kopf strong { font-size: 1.05rem; }
        .antonio-kalender-kopf button {
          border: 1px solid #b54a1e; background: #fff; color: #1c1a18; border-radius: 999px;
          min-width: 44px; min-height: 44px; font-weight: 800; cursor: pointer;
        }
        .antonio-kalender { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.28rem; }
        .antonio-kalender span { text-align: center; font-size: 0.72rem; font-weight: 700; color: #5c5650; }
        .antonio-kalender button {
          min-height: 44px; border: 1px solid #e4d3c2; background: #fff; color: #1c1a18;
          border-radius: 10px; padding: 0.2rem 0.1rem; cursor: pointer; font-weight: 700;
        }
        .antonio-kalender button.fremd { color: #9a9188; background: #f6f1ea; }
        .antonio-kalender button.ruhe { background: #efe6db; }
        .antonio-kalender button.heute { border-color: #c45c26; }
        .antonio-kalender button.an { background: #1a120e; color: #f6efe6; border-color: #1a120e; }
        .antonio-kalender button em {
          display: block; font-style: normal; font-size: 0.68rem; font-weight: 800; color: #b54a1e;
        }
        .antonio-kalender button.an em { color: #f3c7a4; }
        .antonio-zahlen { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.5rem; margin-top: 0.55rem; }
        .antonio-zahlen div { background: #fff7f1; border: 1px solid #e4d3c2; border-radius: 12px; padding: 0.65rem 0.7rem; }
        .antonio-zahlen strong { display: block; font-size: 1.2rem; }
        .antonio-zahlen span { color: #5c5650; font-size: 0.82rem; }
        @media (max-width: 720px) {
          .antonio-admin-nav { grid-template-columns: 1fr 1fr; }
          .antonio-gericht, .antonio-urlaub, .antonio-angebot-admin-zeile, .antonio-angebot-admin-daten { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="antonio-admin-bar">
        <strong>Alltag · Ristorante Antonio</strong>
        <Link to={antonioGastPfad(RISTORANTE_ANTONIO_KUNDE, true)}>Kundenseite ansehen</Link>
        <button type="button" onClick={speichern}>Speichern</button>
        {antonioStandBrauchtSchutz() ? (
          <button type="button" onClick={() => {
            setFehler('')
            setStatus('Stand wird hochgebracht …')
            void bringeAntonioStandHoch().then((stand) => {
              setStatus(stand.hinweis)
              if (!stand.ok) setFehler(stand.hinweis)
            })
          }}>Stand hochbringen</button>
        ) : null}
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
        {begruessung ? (
          <section className="antonio-admin-karte antonio-admin-gruss" aria-live="polite">
            <h2>{begruessung.titel}</h2>
            <p>{begruessung.satz}</p>
          </section>
        ) : null}
        <p className="antonio-admin-hinweis">Ein Einstieg für den Alltag. Entwurf, noch nicht öffentlich. Speisekarte, Fotos, Zeiten und Stammdaten liegen im gemeinsamen Stand. Reservierung und Bestellung bleiben auf diesem Gerät. Telefonnummer ist der Gast. Anrufen oder WhatsApp.</p>
        <section className="antonio-admin-karte">
          <h2>Für Georg: auf Handy und iPad legen</h2>
          <p className="antonio-admin-hinweis">Für unterwegs. Zwei QR: Alltag und Kundenseite zeigen. Gäste sehen weiter: Noch nicht geöffnet. Online zuerst den Alltag-Schlüssel.</p>
          <p className="antonio-admin-hinweis">{mitnehmenBereit
            ? 'Diese QR öffnen die öffentliche Antonio-App. Dann Teilen, Zum Home-Bildschirm.'
            : 'Noch nicht scannen. Die öffentliche Adresse öffnet gerade noch die K2-Seite. Die QR gelten erst, wenn Antonio online ist.'}</p>
          <div className="antonio-georg-qr">
            {mitnehmenBereit && georgQr.mitnehmenAdmin ? (
              <figure>
                <img src={georgQr.mitnehmenAdmin} alt="QR Mitnehmen Alltag" />
                <figcaption><strong>Mitnehmen Alltag</strong>Öffentliche Adresse. Admin öffnen, dann Zum Home-Bildschirm.</figcaption>
              </figure>
            ) : null}
            {mitnehmenBereit && georgQr.mitnehmenZeigen ? (
              <figure>
                <img src={georgQr.mitnehmenZeigen} alt="QR Mitnehmen Kundenseite zeigen" />
                <figcaption><strong>Mitnehmen zeigen</strong>Kundenseite unterwegs zeigen. Gäste sehen die Sperre.</figcaption>
              </figure>
            ) : null}
          </div>
          <p className="antonio-admin-hinweis">Safari oder Chrome: Teilen, Zum Home-Bildschirm, Hinzufügen. Auf dem iPad genauso.</p>
          <div className="antonio-zeigen-grid">
            <a className="antonio-zeigen-karte" href={ANTONIO_HANDY_SEITE}>
              <strong>Seite Aufs Handy</strong>
              <span>QR für Georg, Duli und Toni. Home-Bildschirm, dann zeigen.</span>
              <em>Öffnen</em>
            </a>
            <Link className="antonio-zeigen-karte" to={antonioDruckPfad('handbuch', 'admin')}>
              <strong>Anleitung Aufs Handy</strong>
              <span>Eigener QR, Home-Bildschirm, dann selbst eintragen. Kundenseite bleibt zu.</span>
              <em>Öffnen und drucken</em>
            </Link>
          </div>
        </section>
        <section className="antonio-admin-karte">
          <h2>Aufs Handy</h2>
          <p className="antonio-admin-hinweis">Duli und Toni holen die App aufs eigene Handy und scannen den eigenen QR. Die Kundenseite bleibt zu. Online ist der Alltag geschützt. Bis dahin: Mac an und gleiches WLAN.</p>
        </section>
        {wartend.length > 0 ? (
          <div className="antonio-admin-warten">
            <strong>{wartend.length} {wartend.length === 1 ? 'wartet' : 'warten'} auf Bestätigung</strong>
            <button type="button" onClick={() => setEingang(wartend[0])}>Bestätigen</button>
          </div>
        ) : null}
        <nav className="antonio-admin-nav" aria-label="Admin-Bereiche">
          {ADMIN_BEREICHE.map((eintrag) => {
            const zahl = eintrag.id === 'heute'
              ? wartendHeute.length
              : eintrag.id === 'gaeste'
                ? (wartendAbholung.length > 0 ? wartendAbholung.length : feedbacks.filter((f) => f.status === 'neu').length)
                : 0
            const blinkt = (eintrag.id === 'heute' && wartendHeute.length > 0) || (eintrag.id === 'gaeste' && wartendAbholung.length > 0)
            return (
              <button
                key={eintrag.id}
                type="button"
                className={[bereich === eintrag.id ? 'an' : '', blinkt ? 'wartet' : ''].filter(Boolean).join(' ')}
                aria-label={
                  eintrag.id === 'heute' && wartendHeute.length > 0
                    ? `Heute, ${wartendHeute.length} warten auf Bestätigung`
                    : eintrag.id === 'gaeste' && wartendAbholung.length > 0
                      ? `Gäste, ${wartendAbholung.length} Abholungen warten auf Bestätigung`
                      : undefined
                }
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
        {status ? <p className="antonio-admin-status">{status}</p> : null}
        {fehler ? <p className="antonio-admin-fehler">{fehler}</p> : null}

        <section className="antonio-admin-karte" id="antonio-wer-arbeitet">
          <h2>Wer arbeitet gerade?</h2>
          {antonioAdminIstMac() ? (
            <>
              <p className="antonio-admin-hinweis">Am Mac arbeitet Georg. Bestätigen und Löschen gehen hier. Im Protokoll steht Georg. Duli und Toni merken ihr Handy am eigenen Gerät.</p>
              <p className="antonio-admin-status" style={{ marginTop: 0 }}>Am Mac: Georg</p>
            </>
          ) : (
            <>
              <p className="antonio-admin-hinweis">Den eigenen QR unter Lokal scannen. Die App merkt sich dieses Handy. Das steht so im Protokoll. Ohne erkanntes Handy kein Bestätigen und kein Löschen.</p>
              {adminWer ? (
                <>
                  <p className="antonio-admin-status" style={{ marginTop: 0 }}>Dieses Handy: {adminWer}{adminHandy ? ` · ${adminHandy}` : ''}</p>
                  <button
                    type="button"
                    className="antonio-admin-neben"
                    onClick={() => {
                      saveAntonioAdminHandy('')
                      setAdminHandy('')
                      setAdminWer('')
                      setHandyEingabe('')
                      setStatus('')
                    }}
                  >
                    Anderes Handy
                  </button>
                </>
              ) : (
                <>
                  <label>
                    Nummer dieses Handys
                    <input
                      value={handyEingabe}
                      placeholder="0664 …"
                      inputMode="tel"
                      onChange={(e) => {
                        setHandyEingabe(e.target.value)
                        setFehler('')
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className="antonio-admin-speichern"
                    style={{ marginTop: '0.7rem' }}
                    onClick={() => { merkePaechterHandy(handyEingabe) }}
                  >
                    Dieses Handy merken
                  </button>
                </>
              )}
            </>
          )}
        </section>

        {bereich === 'lokal' ? (
        <section className="antonio-admin-karte">
          <h2>Stammdaten</h2>
          <p style={{ margin: '0 0 0.4rem', color: '#5c5650' }}>
            Name, Adresse und Telefon vom Lokal. Duli und Toni betreiben die App. WhatsApp geht an ihre Handys, nicht an die Festnetznummer.
          </p>
          <label>Name<input value={inhalt.name} onChange={(e) => setInhalt({ ...inhalt, name: e.target.value })} /></label>
          <label>Satz oben<input value={inhalt.tagline} onChange={(e) => setInhalt({ ...inhalt, tagline: e.target.value })} /></label>
          <label>Satz zu den Wirten<input value={inhalt.wirte} onChange={(e) => setInhalt({ ...inhalt, wirte: e.target.value })} /></label>
          <label>Adresse<input value={inhalt.address} onChange={(e) => setInhalt({ ...inhalt, address: e.target.value })} /></label>
          <label>Ort<input value={inhalt.city} onChange={(e) => setInhalt({ ...inhalt, city: e.target.value })} /></label>
          <label>Telefon Festnetz<input value={inhalt.phoneDisplay} onChange={(e) => setInhalt({ ...inhalt, phoneDisplay: e.target.value })} /></label>
          <label>Facebook<input value={inhalt.facebook} placeholder="https://…" onChange={(e) => setInhalt({ ...inhalt, facebook: e.target.value })} /></label>
          <label>Instagram<input value={inhalt.instagram} placeholder="https://…" onChange={(e) => setInhalt({ ...inhalt, instagram: e.target.value })} /></label>
          <p className="antonio-admin-hinweis">Nur eintragen, wenn die Seite wirklich besteht. Leer lassen, dann sieht der Gast keinen Link.</p>
          <p style={{ margin: '0.9rem 0 0.2rem', fontWeight: 700 }}>Konto für die Benützungsgebühr</p>
          <p className="antonio-admin-hinweis">Dieses Konto steht auf der Monatsrechnung von Georg Kreinecker. Der Gast sieht es nicht.</p>
          <label>Kontoinhaber<input value={inhalt.lizenzKontoinhaber} onChange={(e) => setInhalt({ ...inhalt, lizenzKontoinhaber: e.target.value })} /></label>
          <label>IBAN<input value={inhalt.lizenzIban} placeholder="AT00 0000 0000 0000 0000" onChange={(e) => setInhalt({ ...inhalt, lizenzIban: e.target.value })} /></label>
          <label>BIC<input value={inhalt.lizenzBic} placeholder="optional" onChange={(e) => setInhalt({ ...inhalt, lizenzBic: e.target.value })} /></label>
          <p style={{ margin: '0.9rem 0 0.2rem', fontWeight: 700 }}>Pächter</p>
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
              {paechterQr[person.id] ? (
                <div className="antonio-paechter-qr">
                  <span>QR für {person.name}: einmal scannen, dann kennt die App dieses Handy. Danach Zum Home-Bildschirm.</span>
                  <img src={paechterQr[person.id]} alt={`QR für ${person.name}`} />
                </div>
              ) : null}
            </div>
          ))}
        </section>
        ) : null}

        {bereich === 'heute' ? (
        <section className="antonio-admin-karte">
          <h2>Reservierungskalender</h2>
          <p className="antonio-admin-hinweis">Ein Tag antippen. Die Zahl zeigt, wie viele Tische an dem Tag kommen.</p>
          <div className="antonio-kalender-kopf">
            <button type="button" onClick={() => {
              const d = new Date(kalenderJahr, kalenderMonat - 1, 1)
              setKalenderJahr(d.getFullYear())
              setKalenderMonat(d.getMonth())
            }} aria-label="Voriger Monat">‹</button>
            <strong>{ANTONIO_MONATSNAMEN[kalenderMonat]} {kalenderJahr}</strong>
            <button type="button" onClick={() => {
              const d = new Date(kalenderJahr, kalenderMonat + 1, 1)
              setKalenderJahr(d.getFullYear())
              setKalenderMonat(d.getMonth())
            }} aria-label="Nächster Monat">›</button>
          </div>
          <div className="antonio-kalender" role="grid" aria-label="Reservierungskalender">
            {ANTONIO_KALENDER_WOCHENTAGE.map((tag) => <span key={tag}>{tag}</span>)}
            {kalenderTage.map((tag) => (
              <button
                key={tag.iso}
                type="button"
                className={`${tag.imMonat ? '' : 'fremd'} ${tag.ruhetag ? 'ruhe' : ''} ${tag.heute ? 'heute' : ''} ${kalenderTag === tag.iso ? 'an' : ''}`.trim()}
                onClick={() => setKalenderTag(tag.iso)}
              >
                {tag.tag}
                {tag.anzahl > 0 ? <em>{tag.anzahl}</em> : tag.ruhetag && tag.imMonat ? <em>zu</em> : null}
              </button>
            ))}
          </div>
          <p className="antonio-admin-hinweis">
            {antonioDatumKurz(kalenderTag)}
            {kalenderListe.length === 0
              ? ' · keine Reservierung'
              : ` · ${kalenderListe.length} ${kalenderListe.length === 1 ? 'Tisch' : 'Tische'} · ${kalenderListe.reduce((n, a) => n + (Number(a.personen) || 1), 0)} Personen`}
          </p>
          {kalenderListe.map((a) => (
            <p key={`kal-${a.id}`} style={{ margin: '0.25rem 0 0' }}>
              {a.uhrzeit} · {a.name} · {a.personen} Personen · {a.status === 'neu' ? 'wartet' : 'bestätigt'}
            </p>
          ))}
        </section>
        ) : null}

        {bereich === 'heute' ? (
        <>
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
              {!antonioAdminDarfTeamTat() ? <p className="antonio-admin-fehler">Ohne erkanntes Handy geht Löschen nicht. Der Eintrag bleibt sonst stehen.</p> : null}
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
              {a.status === 'bestaetigt' && antonioIstHandyNummer(a.telefon, inhalt.phoneTel) ? (
                <AntonioWhatsAppKnopf
                  telefon={a.telefon}
                  text={antonioDankeschoenText(a.name, inhalt.name)}
                  label="Dankeschön an den Gast"
                />
              ) : null}
            </div>
          ))}
        </section>
        {wartendAbholung.length > 0 ? (
        <section className="antonio-admin-karte">
          <h2>Abholung wartet</h2>
          <p className="antonio-admin-hinweis">
            {wartendAbholung.length} {wartendAbholung.length === 1 ? 'Abholbestellung wartet' : 'Abholbestellungen warten'} unter Gäste. Bestätigen antippen, sonst gilt die Bestellung nicht.
          </p>
          <button
            type="button"
            className="antonio-admin-speichern"
            onClick={() => {
              setBereich('gaeste')
              window.scrollTo({ top: 0 })
            }}
          >
            Zu Gäste
          </button>
        </section>
        ) : null}
        </>
        ) : null}

        {bereich === 'gaeste' ? (
        <>
        <section className="antonio-admin-karte">
          <h2>Zahlen</h2>
          <p className="antonio-admin-hinweis">Einfacher Überblick: Gäste, Speisen und Feedback. Reservierung und Bestellung gelten für das Gerät, auf dem sie eingegangen sind.</p>
          <div className="antonio-zahlen">
            <div><strong>{kundenZahlen.gaeste}</strong><span>Gäste</span></div>
            <div><strong>{kundenZahlen.stamm}</strong><span>Stammgäste</span></div>
            <div><strong>{kundenZahlen.neu30}</strong><span>neu in 30 Tagen</span></div>
            <div><strong>{speisenZahlen.portionen}</strong><span>bestellte Speisen</span></div>
            <div><strong>{feedbackZahlen.anzahl}</strong><span>Feedback</span></div>
            <div><strong>{antonioSchnittText(feedbackZahlen.besuch)}</strong><span>Schnitt Besuch</span></div>
          </div>
          {speisenZahlen.beliebt.length === 0 ? (
            <p className="antonio-admin-hinweis">Noch keine Speise bestellt oder vorbestellt.</p>
          ) : (
            <div style={{ marginTop: '0.7rem' }}>
              <strong>Oft bestellt</strong>
              {speisenZahlen.beliebt.map((s) => (
                <p key={s.name} style={{ margin: '0.25rem 0 0' }}>{s.anzahl} × {s.name}</p>
              ))}
            </div>
          )}
          {feedbackZahlen.schwachstelle ? (
            <p className="antonio-admin-hinweis">Beim Feedback am schwächsten: {feedbackZahlen.schwachstelle}.</p>
          ) : null}
        </section>
        <section className="antonio-admin-karte">
          <h2>Benützungsgebühr</h2>
          <p className="antonio-admin-hinweis">Nur bestätigte Vorgänge. 5 % auf Bestellung, 1 € pro Platz wenn keine Bestellung. Die Rechnung ist für die Buchhaltung.</p>
          <label>Monat<input type="month" value={lizenzMonat} onChange={(e) => setLizenzMonat(e.target.value || antonioLizenzMonatIso())} /></label>
          <div className="antonio-zahlen">
            <div><strong>{antonioLizenzBetragText(lizenzStand.bestellGebuehrEuro)}</strong><span>5 % aus {antonioLizenzBetragText(lizenzStand.bestellSummeEuro)}</span></div>
            <div><strong>{antonioLizenzBetragText(lizenzStand.platzGebuehrEuro)}</strong><span>{lizenzStand.plaetze} {lizenzStand.plaetze === 1 ? 'Platz' : 'Plätze'} ohne Bestellung</span></div>
            <div><strong>{antonioLizenzBetragText(lizenzStand.gesamtEuro)}</strong><span>{antonioLizenzMonatTitel(lizenzMonat)}</span></div>
          </div>
          {!inhalt.lizenzIban.trim() ? (
            <p className="antonio-admin-hinweis">Konto noch leer. Unter Lokal eintragen, dann steht es auf der Rechnung.</p>
          ) : null}
          <p className="antonio-druck-zeile">
            <Link to={antonioLizenzDruckPfad(lizenzMonat)}>Rechnung drucken / PDF</Link>
          </p>
        </section>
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
              {!antonioAdminDarfTeamTat() ? <p className="antonio-admin-fehler">Ohne erkanntes Handy geht Löschen nicht. Der Eintrag bleibt sonst stehen.</p> : null}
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
              {b.status === 'bestaetigt' && antonioIstHandyNummer(b.telefon, inhalt.phoneTel) ? (
                <AntonioWhatsAppKnopf
                  telefon={b.telefon}
                  text={antonioDankeschoenText(b.name, inhalt.name)}
                  label="Dankeschön an den Gast"
                />
              ) : null}
            </div>
          ))}
        </section>
        <section className="antonio-admin-karte">
          <h2>Kunden</h2>
          <p className="antonio-admin-hinweis">Dieselbe Telefonnummer bleibt ein Gast. Ab dem zweiten Besuch steht Stammgast ja. Notiz merken, wenn ihr etwas behalten wollt. Dankeschön geht nur per Klick, und nur an eine Handy-Nummer.</p>
          <p className="antonio-druck-zeile">
            <Link to={antonioDruckPfad('kunden', 'admin')}>Drucken / PDF</Link>
          </p>
          <label>
            Suchen
            <input value={kundenSuche} placeholder="Name oder Telefon" onChange={(e) => setKundenSuche(e.target.value)} />
          </label>
          {antonioKundenSuche(kunden, kundenSuche).length === 0 ? <p style={{ margin: '0.5rem 0 0', color: '#5c5650' }}>Noch kein Gast.</p> : null}
          {antonioKundenSuche(kunden, kundenSuche).map((k) => {
            const stand = antonioKundeStand(k)
            return (
            <div className="antonio-bestellung" key={k.id}>
              <p><strong>{k.name}</strong> · {k.telefon}</p>
              <p>
                {stand.besuche} {stand.besuche === 1 ? 'Besuch' : 'Besuche'}
                {' · '}letzter Besuch {stand.letzterBesuch || '–'}
                {' · '}Stammgast {stand.stammgast ? 'ja' : 'nein'}
              </p>
              <div className="antonio-bestellung-knoepfe">
                <AntonioAnrufKnopf telefon={k.telefon} />
                <button type="button" className="antonio-admin-neben" onClick={() => setOffenerKunde(offenerKunde === k.id ? '' : k.id)}>
                  {offenerKunde === k.id ? 'Zuklappen' : 'Verlauf'}
                </button>
                <button type="button" className="antonio-admin-neben" onClick={() => { removeAntonioKunde(k.id); setKunden(loadAntonioKunden()); if (offenerKunde === k.id) setOffenerKunde('') }}>Löschen</button>
              </div>
              {antonioIstHandyNummer(k.telefon, inhalt.phoneTel) ? (
                <>
                  <AntonioWhatsAppKnopf telefon={k.telefon} text="" label="WhatsApp an den Gast" />
                  <AntonioWhatsAppKnopf
                    telefon={k.telefon}
                    text={antonioDankeschoenText(k.name, inhalt.name)}
                    label="Dankeschön an den Gast"
                  />
                </>
              ) : (
                <p className="antonio-admin-hinweis">Festnetz: anrufen. WhatsApp geht an eine Handy-Nummer.</p>
              )}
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
            )
          })}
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
          <h2>Zeiten</h2>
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

        <section className="antonio-admin-karte">
          <h2>Fotos</h2>
          <p className="antonio-admin-hinweis">Foto antippen, damit der wichtige Teil im Ausschnitt bleibt. Am Handy direkt fotografieren oder ein Bild wählen. Löschen nimmt das eigene Foto wieder weg. Gastgarten, Gewölbe und Extrazimmer bitte fotografieren. Ohne Foto sieht der Gast diese Räume noch nicht.</p>
          <div className="antonio-admin-fotos">
            {ANTONIO_FOTO_SLOTS.map((slot) => (
              <div className="antonio-admin-foto" key={slot.id}>
                <div className="antonio-admin-foto-bild">
                  {bilder && bilder[slot.id] ? (
                    <img
                      src={bilder[slot.id]}
                      alt={slot.label}
                      style={{ objectPosition: antonioFotoPosition(fotoFokus[slot.id], slot.id) }}
                      onClick={(e) => {
                        const feld = e.currentTarget.getBoundingClientRect()
                        const x = ((e.clientX - feld.left) / feld.width) * 100
                        const y = ((e.clientY - feld.top) / feld.height) * 100
                        void saveAntonioFotoFokus(slot.id, x, y).then(async () => {
                          const stand = await loadAntonioFotoBibliothek()
                          setFotoFokus(stand.fokus)
                          setFotoEigen(stand.eigen)
                          setStatus('Ausschnitt gespeichert. Die Kundenseite zeigt ihn sofort.')
                        })
                      }}
                    />
                  ) : (
                    <div className="antonio-admin-foto-leer">Noch kein Foto</div>
                  )}
                  {bilder && bilder[slot.id] ? (
                    <span
                      className="antonio-foto-punkt"
                      style={{ left: `${fotoFokus[slot.id].x}%`, top: `${fotoFokus[slot.id].y}%` }}
                    />
                  ) : null}
                </div>
                <div>
                  <strong>{slot.label}</strong>
                  <div className="antonio-admin-foto-knoepfe">
                    <button
                      type="button"
                      className="antonio-admin-neben"
                      onClick={() => document.getElementById(`antonio-foto-kamera-${slot.id}`)?.click()}
                    >
                      Fotografieren
                    </button>
                    <button
                      type="button"
                      className="antonio-admin-neben"
                      onClick={() => document.getElementById(`antonio-foto-wahl-${slot.id}`)?.click()}
                    >
                      Bild wählen
                    </button>
                    {fotoEigen[slot.id] ? (
                      <button
                        type="button"
                        className="antonio-admin-neben"
                        onClick={() => { void fotoLoeschen(slot.id) }}
                      >
                        Löschen
                      </button>
                    ) : null}
                  </div>
                  <input
                    id={`antonio-foto-kamera-${slot.id}`}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => {
                      const datei = e.target.files?.[0]
                      e.target.value = ''
                      void fotoErsetzen(slot.id, datei)
                    }}
                  />
                  <input
                    id={`antonio-foto-wahl-${slot.id}`}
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
        <>
        <section className="antonio-admin-karte" id="admin-karte">
          <h2>Speisekarte</h2>
          <p style={{ margin: '0 0 0.4rem', color: '#5c5650' }}>
            Nummer, Name, Text und Preis in einer Zeile. Suchen, Bereich antippen, ändern, Speichern. Was auf den Fotos unten abgeschnitten war, einfach mit Gericht dazu ergänzen. Aktionen und Angebote stehen darunter. Drucken unter Drucksorten.
          </p>
          <label>
            Suchen
            <input value={suche} placeholder="z. B. Pizza, 110, Tiramisu" onChange={(e) => setSuche(e.target.value)} />
          </label>
          <nav className="antonio-karte-sprung" aria-label="Bereiche der Speisekarte">
            {inhalt.karte.map((block, i) => (
              <a key={`${block.titel}-${i}`} href={`#admin-karte-${i}`}>{block.titel}</a>
            ))}
            <a href="#admin-angebote">Aktionen und Angebote</a>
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
        </>
        ) : null}

        {bereich === 'zeigen' ? (
        <section className="antonio-admin-karte">
          <h2>Drucksorten</h2>
          <p style={{ margin: '0 0 0.4rem', color: '#5c5650' }}>
            Jede Drucksorte hier pflegen: Foto, Text, dann öffnen und drucken. Name und Zeiten unter Lokal. Gerichte und Angebote unter Speisekarte. Der Gast sieht diese Übersicht nicht. Auf jeder Drucksorte steht der Kunden-QR.
          </p>

          <div className="antonio-druck-stueck">
            <h3>Speisekarte</h3>
            <AntonioDruckFotoPflege
              slot="druckSpeisekarte"
              titel="Foto Speisekarte"
              bilder={bilder || { ...ANTONIO_BILDER }}
              fokus={fotoFokus}
              eigen={Boolean(fotoEigen.druckSpeisekarte)}
              onStand={setStatus}
              onFehler={setFehler}
              onNeuLaden={fotosNeuLaden}
            />
            <p style={{ margin: '0 0 0.55rem', color: '#5c5650' }}>Die Gerichte ändern Sie unter Speisekarte.</p>
            <p className="antonio-druck-zeile">
              <button type="button" className="antonio-admin-neben" onClick={() => setBereich('karte')}>Gerichte ändern</button>
              <Link to={antonioDruckPfad('speisekarte', 'admin')}>Öffnen und drucken</Link>
            </p>
          </div>

          <div className="antonio-druck-stueck">
            <h3>Einladungskarte</h3>
            <AntonioDruckFotoPflege
              slot="druckEinladung"
              titel="Foto Einladung"
              bilder={bilder || { ...ANTONIO_BILDER }}
              fokus={fotoFokus}
              eigen={Boolean(fotoEigen.druckEinladung)}
              onStand={setStatus}
              onFehler={setFehler}
              onNeuLaden={fotosNeuLaden}
            />
            <label>
              Satz auf der Einladung
              <textarea
                value={inhalt.einladungText}
                rows={2}
                onChange={(e) => {
                  setInhalt({ ...inhalt, einladungText: e.target.value })
                  setStatus('')
                }}
              />
            </label>
            <p className="antonio-druck-zeile">
              <Link to={antonioDruckPfad('einladung', 'admin')}>Öffnen und drucken</Link>
            </p>
          </div>

          <div className="antonio-druck-stueck">
            <h3>Flyer</h3>
            <AntonioDruckFotoPflege
              slot="druckFlyer"
              titel="Foto Flyer"
              bilder={bilder || { ...ANTONIO_BILDER }}
              fokus={fotoFokus}
              eigen={Boolean(fotoEigen.druckFlyer)}
              onStand={setStatus}
              onFehler={setFehler}
              onNeuLaden={fotosNeuLaden}
            />
            <label>
              Satz auf dem Flyer
              <textarea
                value={inhalt.flyerText}
                rows={3}
                onChange={(e) => {
                  setInhalt({ ...inhalt, flyerText: e.target.value })
                  setStatus('')
                }}
              />
            </label>
            <p className="antonio-druck-zeile">
              <Link to={antonioDruckPfad('flyer', 'admin')}>Öffnen und drucken</Link>
            </p>
          </div>

          <div className="antonio-druck-stueck">
            <h3>Tischkarte</h3>
            <AntonioDruckFotoPflege
              slot="druckTischkarte"
              titel="Foto Tischkarte"
              bilder={bilder || { ...ANTONIO_BILDER }}
              fokus={fotoFokus}
              eigen={Boolean(fotoEigen.druckTischkarte)}
              onStand={setStatus}
              onFehler={setFehler}
              onNeuLaden={fotosNeuLaden}
            />
            <label>
              Satz oben
              <input
                value={inhalt.tischkarteTitel}
                onChange={(e) => {
                  setInhalt({ ...inhalt, tischkarteTitel: e.target.value })
                  setStatus('')
                }}
              />
            </label>
            <label>
              Satz auf der Tischkarte
              <textarea
                value={inhalt.tischkarteText}
                rows={3}
                onChange={(e) => {
                  setInhalt({ ...inhalt, tischkarteText: e.target.value })
                  setStatus('')
                }}
              />
            </label>
            <p className="antonio-druck-zeile">
              <Link to={antonioDruckPfad('tischkarte', 'admin')}>Öffnen und drucken</Link>
            </p>
          </div>

          <div className="antonio-druck-stueck">
            <h3>Social Media</h3>
            <p style={{ margin: '0 0 0.55rem', color: '#5c5650' }}>Fertige Beiträge aus dem aktuellen Stand. Hier das Foto je Beitrag. Text kopieren und Bild speichern auf der Beitragsseite. Die App postet nicht selbst.</p>
            {antonioSocialBeitraege(inhalt).map((beitrag) => (
              <div key={beitrag.id} style={{ marginTop: '0.7rem' }}>
                <strong>{beitrag.titel}</strong>
                <AntonioDruckFotoPflege
                  slot={ANTONIO_SOCIAL_FOTO[beitrag.id] || beitrag.slot}
                  titel={`Foto ${beitrag.titel}`}
                  bilder={bilder || { ...ANTONIO_BILDER }}
                  fokus={fotoFokus}
                  eigen={Boolean(fotoEigen[ANTONIO_SOCIAL_FOTO[beitrag.id] || beitrag.slot])}
                  onStand={setStatus}
                  onFehler={setFehler}
                  onNeuLaden={fotosNeuLaden}
                />
              </div>
            ))}
            <p className="antonio-druck-zeile">
              <Link to={antonioDruckPfad('social', 'admin')}>Beiträge öffnen</Link>
            </p>
          </div>

          <p style={{ marginTop: '0.8rem' }}>
            <button type="button" className="antonio-admin-speichern" onClick={speichern}>Speichern</button>
          </p>

          <div className="antonio-druck-gruppe">
            <h3>Ansehen</h3>
            <p>So sieht der Gast das Lokal. Oben steht dann Zurück zu Admin, damit Sie zurückkommen.</p>
            <div className="antonio-zeigen-grid">
              {ANTONIO_MARKETING.filter((item) => ['homepage', 'galerie', 'abholen', 'angebote', 'tisch'].includes(item.id)).map((item) => (
                <Link className="antonio-zeigen-karte" key={item.id} to={antonioGastPfad(item.to, true)}>
                  <strong>{item.titel}</strong>
                  <span>{item.text}</span>
                  <em>Ansehen</em>
                </Link>
              ))}
            </div>
          </div>

          <div className="antonio-druck-gruppe">
            <h3>Handbuch</h3>
            <p>Kurze Anleitung für Duli und Toni, auch zum Ausdrucken. Zuerst das Kapitel Aufs Handy.</p>
            <div className="antonio-zeigen-grid">
              <Link className="antonio-zeigen-karte" to={antonioDruckPfad('handbuch', 'admin')}>
                <strong>Bedienerhandbuch</strong>
                <span>Aufs Handy, Alltag, Muster der Drucksorten, Speisekarte und Angebote.</span>
                <em>Öffnen und drucken</em>
              </Link>
            </div>
          </div>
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
