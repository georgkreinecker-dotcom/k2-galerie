import { beforeEach, describe, expect, it } from 'vitest'
import { ANTONIO, ANTONIO_ANGEBOTE_START, ANTONIO_BILDER, ANTONIO_FOTO_HINWEIS, ANTONIO_KARTE, ANTONIO_MARKETING, antonioAngeboteSichtbar, antonioDruckArt, antonioDruckPfad, antonioGerichtZeile, antonioHeute } from '../config/ristoranteAntonio'
import { PROJECT_ROUTES } from '../config/navigation'
import { ANTONIO_INHALT_KEY, antonioHandyZiele, loadAntonioInhalt, saveAntonioInhalt, antonioStandardInhalt } from '../utils/antonioInhalt'
import {
  ANTONIO_BESTELLUNG_KEY,
  antonioAbholKarte,
  antonioAbholSumme,
  antonioAbholzeiten,
  antonioTischSumme,
  antonioTischVorbestellKarte,
  ANTONIO_GAST_BESTELLUNG_KEY,
  loadAntonioBestellungen,
  loadAntonioGastBestellung,
  saveAntonioBestellung,
  setAntonioBestellungStatus,
} from '../utils/antonioBestellung'
import {
  ANTONIO_ANFRAGE_KEY,
  ANTONIO_GAST_ANFRAGE_KEY,
  antonioAnfrageVorbestellHinweis,
  antonioTischAnfrageFehler,
  loadAntonioAnfragen,
  loadAntonioGastAnfrage,
  removeAntonioAnfrage,
  saveAntonioAnfrage,
  setAntonioAnfrageStatus,
} from '../utils/antonioAnfrage'
import { ANTONIO_KUNDEN_KEY, loadAntonioKunden, setAntonioKundeNotiz } from '../utils/antonioKunden'
import {
  ANTONIO_FEEDBACK_KEY,
  antonioFeedbackAnalyse,
  antonioFeedbackSuche,
  antonioFeedbackZeilen,
  antonioSchnittText,
  loadAntonioFeedback,
  saveAntonioTischGast,
  setAntonioFeedbackStatus,
} from '../utils/antonioFeedback'
import {
  antonioAdminTitel,
  antonioNeueEingaenge,
  antonioWartendeEingaenge,
} from '../utils/antonioAdminEingang'
import { RISTORANTE_ANTONIO_TISCH } from '../config/ristoranteAntonio'
import {
  antonioBestellungAnLokalText,
  antonioBestellungBestaetigungText,
  antonioReservierungAnLokalText,
  antonioReservierungBestaetigungText,
  antonioWhatsAppBleibtAmMac,
  antonioWhatsAppUrl,
  antonioWhatsAppZiffern,
} from '../utils/antonioWhatsApp'
import { antonioFormularWert } from '../utils/antonioFormular'
import {
  ANTONIO_ADMIN_WER_KEY,
  ANTONIO_PROTOKOLL_KEY,
  loadAntonioProtokoll,
  saveAntonioAdminWer,
} from '../utils/antonioProtokoll'
import * as fs from 'fs'
import * as path from 'path'

describe('Ristorante Antonio Entwurf', () => {
  beforeEach(() => {
    localStorage.removeItem(ANTONIO_INHALT_KEY)
    localStorage.removeItem(ANTONIO_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
    localStorage.removeItem(ANTONIO_FEEDBACK_KEY)
    localStorage.removeItem(ANTONIO_GAST_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_GAST_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_PROTOKOLL_KEY)
    localStorage.removeItem(ANTONIO_ADMIN_WER_KEY)
  })

  it('heißt Ristorante Antonio und liegt in der Schlossergasse', () => {
    expect(ANTONIO.name).toBe('Ristorante Antonio')
    expect(ANTONIO.address).toBe('Schlossergasse 1a')
    expect(ANTONIO.phoneDisplay).toBe('07272 20656')
  })

  it('Mittwoch ist Ruhetag, Dienstagabend ist offen', () => {
    const mittwoch = antonioHeute(new Date(2026, 11, 30, 19, 0))
    expect(mittwoch.ruhetag).toBe(true)
    expect(mittwoch.offen).toBe(false)
    const dienstag = antonioHeute(new Date(2026, 11, 29, 18, 0))
    expect(dienstag.offen).toBe(true)
    expect(dienstag.hinweis).toBe('Jetzt geöffnet')
  })

  it('hat eine eigene Route in App.tsx, vor dem Projekt-Catch-all', () => {
    expect(PROJECT_ROUTES['ristorante-antonio'].home).toBe('/projects/ristorante-antonio')
    expect(PROJECT_ROUTES['ristorante-antonio'].homepage).toBe('/projects/ristorante-antonio/homepage')
    expect(PROJECT_ROUTES['ristorante-antonio'].kunde).toBe('/projects/ristorante-antonio/kunde')
    expect(PROJECT_ROUTES['ristorante-antonio'].admin).toBe('/projects/ristorante-antonio/admin')
    expect(PROJECT_ROUTES['ristorante-antonio'].galerie).toBe('/projects/ristorante-antonio/galerie')
    expect(PROJECT_ROUTES['ristorante-antonio'].abholen).toBe('/projects/ristorante-antonio/abholen')
    expect(PROJECT_ROUTES['ristorante-antonio'].tisch).toBe('/projects/ristorante-antonio/tisch')
    expect(PROJECT_ROUTES['ristorante-antonio'].speisekarte).toBe('/projects/ristorante-antonio/speisekarte')
    expect(RISTORANTE_ANTONIO_TISCH).toBe('/projects/ristorante-antonio/tisch')
    const app = fs.readFileSync(path.join(process.cwd(), 'src', 'App.tsx'), 'utf8')
    const route = app.indexOf("PROJECT_ROUTES['ristorante-antonio'].home")
    const catchAll = app.indexOf('path="/projects/:projectId"')
    expect(route).toBeGreaterThan(-1)
    expect(catchAll).toBeGreaterThan(route)
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].homepage")
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].kunde")
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].admin")
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].druck")
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].galerie")
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].abholen")
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].tisch")
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].speisekarte")
    expect(route).toBeLessThan(app.indexOf("PROJECT_ROUTES['ristorante-antonio'].admin"))
  })

  it('bringt den Gastauftritt auf den heutigen Stand', () => {
    const kunde = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioPage.tsx'), 'utf8')
    expect(kunde).toContain('antonio-hero-bild')
    expect(kunde).toContain('AntonioGastLeiste')
    expect(kunde).toContain('AntonioKarteOrt')
    expect(kunde).toContain('RISTORANTE_ANTONIO_SPEISEKARTE')
    expect(kunde).toContain('Tisch reservieren')
    expect(kunde).not.toContain('Tisch anfragen')
    expect(kunde).toContain('Tisch reservieren')
    expect(kunde).toContain('AntonioWhatsAppKnopf')
    expect(kunde).toContain('Per WhatsApp an')
    expect(kunde).toContain('useState(() => antonioTagIso())')
    expect(kunde).toContain('antonioFormularWert')
    expect(kunde).not.toContain('Name, Telefon und Tag fehlen noch.')
    expect(kunde).toContain('RISTORANTE_ANTONIO_GALERIE')
    expect(kunde).toContain('Bildergalerie')
    const karte = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioSpeisekartePage.tsx'), 'utf8')
    expect(karte).toContain('AntonioSpeisekarteListe')
    expect(karte).toContain('AntonioGastLeiste')
    const ort = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioKarteOrt.tsx'), 'utf8')
    expect(ort).toContain('maps.google.com/maps')
    expect(ort).toContain('output=embed')
    const abholen = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAbholenPage.tsx'), 'utf8')
    expect(abholen.indexOf('Gerichte')).toBeLessThan(abholen.indexOf('Aktionen, Spezialangebote, Empfehlungen'))
    const marketing = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioMarketingPage.tsx'), 'utf8')
    expect(marketing).toContain("item.id !== 'homepage'")
  })

  it('zeigt unten dasselbe Copyright wie bei K2', () => {
    const fuss = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioCopyrightFuss.tsx'), 'utf8')
    expect(fuss).toContain('PRODUCT_COPYRIGHT_BRAND_ONLY')
    expect(fuss).toContain('PRODUCT_URHEBER_ANWENDUNG')
    const seiten = [
      'RistoranteAntonioPage.tsx',
      'RistoranteAntonioGaleriePage.tsx',
      'RistoranteAntonioTischPage.tsx',
      'RistoranteAntonioAbholenPage.tsx',
      'RistoranteAntonioMarketingPage.tsx',
      'RistoranteAntonioAdminPage.tsx',
      'RistoranteAntonioDruckPage.tsx',
      'RistoranteAntonioSpeisekartePage.tsx',
    ]
    for (const datei of seiten) {
      const inhalt = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', datei), 'utf8')
      expect(inhalt).toContain('AntonioCopyrightFuss')
    }
  })

  it('hat ein Marketing-Menü mit Kundenseite, Bildergalerie, Einladung, Flyer, Tischkarte und Social Media', () => {
    expect(ANTONIO_MARKETING.map((i) => i.id)).toEqual([
      'homepage',
      'galerie',
      'abholen',
      'angebote',
      'speisekarte',
      'einladung',
      'flyer',
      'tisch',
      'tischkarte',
      'social',
    ])
    expect(ANTONIO_MARKETING.find((i) => i.id === 'galerie')?.titel).toBe('Bildergalerie')
    expect(ANTONIO_MARKETING[0].titel).toBe('Kundenseite')
    expect(antonioDruckArt('flyer')).toBe('flyer')
    expect(antonioDruckArt('unbekannt')).toBe('einladung')
    expect(antonioDruckArt('protokoll')).toBe('protokoll')
    expect(antonioDruckPfad('kunden', 'admin')).toContain('art=kunden')
    expect(antonioDruckPfad('kunden', 'admin')).toContain('von=admin')
    const marketing = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioMarketingPage.tsx'), 'utf8')
    expect(marketing).toContain('qr-handy-gast.png')
    expect(marketing).toContain('qr-handy-admin.png')
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'handy.html'))).toBe(true)
  })

  it('nutzt echte Lokal-Fotos als eine Quelle', () => {
    expect(ANTONIO_FOTO_HINWEIS).toContain('Aufnahmen vom Lokal')
    expect(ANTONIO_FOTO_HINWEIS).not.toContain('Entwurf')
    const dateien = Object.values(ANTONIO_BILDER)
    expect(dateien.length).toBeGreaterThanOrEqual(4)
    for (const src of dateien) {
      expect(src.startsWith('/ristorante-antonio/img/')).toBe(true)
      const datei = path.join(process.cwd(), 'public', src.replace(/^\//, ''))
      expect(fs.existsSync(datei)).toBe(true)
      expect(fs.statSync(datei).size).toBeGreaterThan(40_000)
    }
    expect(ANTONIO_MARKETING.every((item) => dateien.includes(item.bild))).toBe(true)
  })

  it('Urlaub schließt das Lokal, Hinweis lässt die Zeiten stehen', () => {
    const dienstag = new Date(2026, 11, 29, 18, 0)
    const urlaub = antonioHeute(dienstag, {
      ruhetag: 3,
      slots: ANTONIO.slots,
      urlaube: [{ von: '2026-12-28', bis: '2026-12-31', art: 'urlaub', text: 'Betriebsferien' }],
    })
    expect(urlaub.offen).toBe(false)
    expect(urlaub.hinweis).toBe('Betriebsferien')
    const hinweis = antonioHeute(dienstag, {
      ruhetag: 3,
      slots: ANTONIO.slots,
      urlaube: [{ von: '2026-12-29', bis: '2026-12-29', art: 'hinweis', text: 'Heute nur Abend' }],
    })
    expect(hinweis.offen).toBe(true)
  })

  it('Admin speichert Speisekarte, Kundenseite liest denselben Stand', () => {
    localStorage.removeItem(ANTONIO_INHALT_KEY)
    expect(loadAntonioInhalt().name).toBe('Ristorante Antonio')
    const next = antonioStandardInhalt()
    next.karte[0].gerichte[0] = { nr: '1', name: 'Pizza Probe', note: 'Aus dem Admin', preis: '12,50 €', menge: '' }
    saveAntonioInhalt(next)
    const gelesen = loadAntonioInhalt()
    expect(gelesen.karte[0].gerichte[0].name).toBe('Pizza Probe')
    expect(gelesen.karte[0].gerichte[0].preis).toBe('12,50 €')
    next.urlaube = [{ von: '2026-08-01', bis: '2026-08-14', art: 'urlaub', text: 'Sommerpause' }]
    saveAntonioInhalt(next)
    expect(loadAntonioInhalt().urlaube[0].text).toBe('Sommerpause')
    expect(ANTONIO_INHALT_KEY.startsWith('k2-')).toBe(false)
    localStorage.removeItem(ANTONIO_INHALT_KEY)
  })

  it('zeigt nur gültige Aktionen, Spezialangebote und Empfehlungen', () => {
    expect(ANTONIO_ANGEBOTE_START.some((a) => a.titel.includes('Margherita') && a.preis === '7,50 €')).toBe(true)
    expect(loadAntonioInhalt().angebote.some((a) => a.art === 'empfehlung')).toBe(true)
    const heute = new Date(2026, 11, 29, 12, 0)
    const sichtbar = antonioAngeboteSichtbar([
      { id: 'a1', art: 'aktion', titel: 'Heute Pizza', text: '', preis: '', von: '2026-12-29', bis: '2026-12-29', aktiv: true },
      { id: 'a2', art: 'spezial', titel: 'Abgelaufen', text: '', preis: '', von: '2026-12-01', bis: '2026-12-10', aktiv: true },
      { id: 'a3', art: 'empfehlung', titel: 'Aus', text: '', preis: '', von: '', bis: '', aktiv: false },
      { id: 'a4', art: 'empfehlung', titel: 'Immer', text: '', preis: '7,50 €', von: '', bis: '', aktiv: true },
    ], heute)
    expect(sichtbar.map((a) => a.id)).toEqual(['a1', 'a4'])
    expect(antonioAngeboteSichtbar([
      { id: 'a5', art: 'aktion', titel: 'Falsches Datum', text: '', preis: '', von: '2026-12-31', bis: '2026-12-01', aktiv: true },
    ], heute)).toEqual([])
    const next = antonioStandardInhalt()
    next.angebote = [{ id: 'probe', art: 'aktion', titel: 'Probe-Aktion', text: 'Nur Test', preis: '', von: '', bis: '', aktiv: true }]
    saveAntonioInhalt(next)
    expect(loadAntonioInhalt().angebote[0].titel).toBe('Probe-Aktion')
    localStorage.removeItem(ANTONIO_INHALT_KEY)
  })

  it('nimmt die gedruckte Speisekarte mit Nummern und Preisen', () => {
    expect(ANTONIO_KARTE.length).toBeGreaterThan(15)
    const pizza = ANTONIO_KARTE.find((b) => b.titel === 'Pizze')
    expect(pizza?.gerichte.find((g) => g.nr === '110')?.name).toBe('Margherita')
    expect(pizza?.gerichte.find((g) => g.nr === '110')?.preis).toBe('7,50 €')
    expect(ANTONIO_KARTE.some((b) => b.gerichte.some((g) => g.name === 'Pizza des Hauses'))).toBe(false)
    expect(antonioGerichtZeile({ nr: '110', name: 'Margherita', note: '', preis: '7,50 €', menge: '' })).toContain('110')
    localStorage.setItem(ANTONIO_INHALT_KEY, JSON.stringify({
      name: 'Ristorante Antonio',
      karte: [
        { titel: 'Pizza', gerichte: [{ name: 'Pizza des Hauses', note: 'Platzhalter', preis: '' }] },
        { titel: 'Pasta', gerichte: [{ name: 'Pasta des Tages', note: '', preis: '' }] },
      ],
    }))
    expect(loadAntonioInhalt().karte.find((b) => b.titel === 'Pizze')?.gerichte[0].name).toBe('Margherita')
    localStorage.removeItem(ANTONIO_INHALT_KEY)
  })

  it('nimmt Pizza zuerst zum Mitnehmen und merkt die Bestellung', () => {
    const karte = antonioAbholKarte(ANTONIO_KARTE)
    expect(karte[0].titel).toBe('Pizze')
    expect(karte.some((b) => b.titel.toLowerCase().includes('birra'))).toBe(false)
    expect(karte[0].gerichte.find((g) => g.nr === '110')?.name).toBe('Margherita')
    expect(antonioAbholSumme([{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 2 }])).toBe('15,00 €')
    const dienstag = new Date(2026, 11, 29, 18, 0)
    expect(antonioAbholzeiten({ ruhetag: 3, slots: ANTONIO.slots }, '2026-12-29', dienstag).includes('18:30')).toBe(true)
    expect(antonioAbholzeiten({ ruhetag: 3, slots: ANTONIO.slots }, '2026-12-30', dienstag)).toEqual([])
    expect(antonioAbholzeiten({ ruhetag: 3, slots: ANTONIO.slots }, '2026-12-28', dienstag)).toEqual([])
    saveAntonioBestellung({
      id: 'ab-test',
      erstellt: '2026-12-29T17:00:00.000Z',
      name: 'Probe',
      telefon: '0664 000',
      tag: '2026-12-29',
      uhrzeit: '18:30',
      notiz: '',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 1 }],
      summe: '7,50 €',
      status: 'neu',
    })
    expect(loadAntonioBestellungen()[0].name).toBe('Probe')
    expect(loadAntonioBestellungen()[0].status).toBe('neu')
    expect(ANTONIO_BESTELLUNG_KEY.startsWith('k2-')).toBe(false)
    localStorage.removeItem(ANTONIO_BESTELLUNG_KEY)
  })

  it('Tisch und Bestellung gelten erst nach Bestätigung', () => {
    saveAntonioAnfrage({
      id: 'an-wartet',
      erstellt: '2026-12-29T17:00:00.000Z',
      name: 'Probe Gast',
      telefon: '0664 111222',
      tag: '2026-12-29',
      uhrzeit: '19:00',
      personen: '2',
      notiz: '',
      status: 'neu',
    })
    saveAntonioBestellung({
      id: 'ab-wartet',
      erstellt: '2026-12-29T18:00:00.000Z',
      name: 'Probe Gast',
      telefon: '0664 111222',
      tag: '2026-12-29',
      uhrzeit: '18:30',
      notiz: '',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 1 }],
      summe: '7,50 €',
      status: 'neu',
    })
    expect(loadAntonioGastAnfrage()?.status).toBe('neu')
    expect(loadAntonioGastBestellung()?.status).toBe('neu')
    setAntonioAnfrageStatus('an-wartet', 'bestaetigt')
    setAntonioBestellungStatus('ab-wartet', 'bestaetigt')
    expect(loadAntonioAnfragen()[0].status).toBe('bestaetigt')
    expect(loadAntonioBestellungen()[0].status).toBe('bestaetigt')
    expect(loadAntonioGastAnfrage()?.status).toBe('bestaetigt')
    expect(loadAntonioGastBestellung()?.status).toBe('bestaetigt')
    localStorage.setItem(ANTONIO_ANFRAGE_KEY, JSON.stringify([{
      id: 'an-alt',
      erstellt: '2026-12-29T17:00:00.000Z',
      name: 'Alt',
      telefon: '0664 000',
      tag: '2026-12-29',
      status: 'fertig',
    }]))
    expect(loadAntonioAnfragen()[0].status).toBe('bestaetigt')
    localStorage.setItem(ANTONIO_BESTELLUNG_KEY, JSON.stringify([{
      id: 'ab-alt',
      erstellt: '2026-12-29T17:00:00.000Z',
      name: 'Alt',
      telefon: '0664 000',
      tag: '2026-12-29',
      uhrzeit: '18:30',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 1 }],
      summe: '7,50 €',
      status: 'fertig',
    }]))
    expect(loadAntonioBestellungen()[0].status).toBe('bestaetigt')
    expect(ANTONIO_GAST_ANFRAGE_KEY.startsWith('k2-')).toBe(false)
    expect(ANTONIO_GAST_BESTELLUNG_KEY.startsWith('k2-')).toBe(false)
    localStorage.removeItem(ANTONIO_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
    localStorage.removeItem(ANTONIO_GAST_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_GAST_BESTELLUNG_KEY)
  })

  it('merkt Gäste aus Anfrage und Bestellung in einer Kundenliste', () => {
    saveAntonioAnfrage({
      id: 'an-test',
      erstellt: '2026-12-29T17:00:00.000Z',
      name: 'Probe Gast',
      telefon: '0664 111222',
      tag: '2026-12-29',
      uhrzeit: '19:00',
      personen: '2',
      notiz: 'Garten',
      status: 'neu',
    })
    saveAntonioBestellung({
      id: 'ab-test-kunde',
      erstellt: '2026-12-29T18:00:00.000Z',
      name: 'Probe Gast',
      telefon: '0664 111222',
      tag: '2026-12-29',
      uhrzeit: '18:30',
      notiz: '',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 1 }],
      summe: '7,50 €',
      status: 'neu',
    })
    expect(loadAntonioAnfragen()[0].name).toBe('Probe Gast')
    const kunden = loadAntonioKunden()
    expect(kunden).toHaveLength(1)
    expect(kunden[0].name).toBe('Probe Gast')
    expect(kunden[0].verlauf.length).toBe(2)
    setAntonioKundeNotiz(kunden[0].id, 'Stammgast')
    expect(loadAntonioKunden()[0].notiz).toBe('Stammgast')
    expect(ANTONIO_KUNDEN_KEY.startsWith('k2-')).toBe(false)
    expect(ANTONIO_ANFRAGE_KEY.startsWith('k2-')).toBe(false)
    localStorage.removeItem(ANTONIO_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
  })

  it('nimmt Daten und Feedback vom Tisch in die Kundenliste', () => {
    saveAntonioTischGast({
      name: 'Probe Gast',
      telefon: '0664 111222',
      email: 'probe@example.com',
      sterne: 5,
      essen: 5,
      service: 4,
      ambiente: 5,
      wiederkommen: 'ja',
      text: 'Pizza sehr gut',
    })
    expect(loadAntonioFeedback()[0].sterne).toBe(5)
    expect(loadAntonioFeedback()[0].essen).toBe(5)
    expect(loadAntonioFeedback()[0].service).toBe(4)
    expect(loadAntonioFeedback()[0].ambiente).toBe(5)
    expect(loadAntonioFeedback()[0].wiederkommen).toBe('ja')
    expect(loadAntonioFeedback()[0].text).toBe('Pizza sehr gut')
    expect(antonioFeedbackZeilen(loadAntonioFeedback()[0])).toContain('Kommt wieder')
    const kunden = loadAntonioKunden()
    expect(kunden).toHaveLength(1)
    expect(kunden[0].email).toBe('probe@example.com')
    expect(kunden[0].verlauf[0].art).toBe('feedback')
    expect(ANTONIO_FEEDBACK_KEY.startsWith('k2-')).toBe(false)
    localStorage.removeItem(ANTONIO_FEEDBACK_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
  })

  it('wertet die Feedbackdatenbank aus', () => {
    saveAntonioTischGast({
      name: 'Probe Gast',
      telefon: '0664 111222',
      sterne: 5,
      essen: 5,
      service: 4,
      ambiente: 5,
      wiederkommen: 'ja',
      text: 'Pizza sehr gut',
    })
    saveAntonioTischGast({
      name: 'Zweiter Gast',
      telefon: '0664 333444',
      sterne: 3,
      essen: 4,
      service: 2,
      ambiente: 3,
      wiederkommen: 'vielleicht',
      text: 'Service langsam',
    })
    const analyse = antonioFeedbackAnalyse(loadAntonioFeedback())
    expect(analyse.anzahl).toBe(2)
    expect(analyse.neu).toBe(2)
    expect(antonioSchnittText(analyse.besuch)).toBe('4,0')
    expect(antonioSchnittText(analyse.essen)).toBe('4,5')
    expect(antonioSchnittText(analyse.service)).toBe('3,0')
    expect(analyse.schwachstelle).toBe('Service')
    expect(analyse.wiederJa).toBe(1)
    expect(analyse.wiederVielleicht).toBe(1)
    expect(analyse.texte).toHaveLength(2)
    setAntonioFeedbackStatus(loadAntonioFeedback()[0].id, 'fertig')
    expect(antonioFeedbackSuche(loadAntonioFeedback(), 'Pizza', 'alle')).toHaveLength(1)
    expect(antonioFeedbackSuche(loadAntonioFeedback(), '', 'fertig')).toHaveLength(1)
    expect(antonioFeedbackAnalyse(loadAntonioFeedback()).fertig).toBe(1)
    localStorage.removeItem(ANTONIO_FEEDBACK_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
  })

  it('öffnet neue Reservierung und Bestellung für den Admin', () => {
    saveAntonioAnfrage({
      id: 'an-eingang',
      erstellt: '2026-12-29T18:10:00.000Z',
      name: 'Probe Tisch',
      telefon: '0664 111222',
      tag: '2026-12-30',
      uhrzeit: '19:00',
      personen: '2',
      notiz: '',
      status: 'neu',
    })
    saveAntonioBestellung({
      id: 'ab-eingang',
      erstellt: '2026-12-29T18:20:00.000Z',
      name: 'Probe Abholung',
      telefon: '0664 333444',
      tag: '2026-12-29',
      uhrzeit: '18:45',
      notiz: '',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 1 }],
      summe: '7,50 €',
      status: 'neu',
    })
    const wartend = antonioWartendeEingaenge(loadAntonioAnfragen(), loadAntonioBestellungen())
    expect(wartend).toHaveLength(2)
    expect(wartend[0].titel).toBe('Neue Bestellung')
    expect(wartend[1].titel).toBe('Neue Reservierung')
    expect(antonioAdminTitel(2)).toBe('(2) Admin · Ristorante Antonio')
    const bekannt = new Set(wartend.map((e) => e.schluessel))
    expect(antonioNeueEingaenge(bekannt, loadAntonioAnfragen(), loadAntonioBestellungen())).toHaveLength(0)
    setAntonioAnfrageStatus('an-eingang', 'bestaetigt')
    expect(antonioWartendeEingaenge(loadAntonioAnfragen(), loadAntonioBestellungen())).toHaveLength(1)
    localStorage.removeItem(ANTONIO_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
    localStorage.removeItem(ANTONIO_GAST_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_GAST_BESTELLUNG_KEY)
  })

  it('nimmt keinen Tisch am Ruhetag, außerhalb der Zeiten oder in der Vergangenheit', () => {
    const dienstag = new Date(2026, 11, 29, 18, 0)
    const lokal = { ruhetag: 3, slots: ANTONIO.slots }
    expect(antonioTischAnfrageFehler(lokal, '2026-12-29', '19:00', dienstag)).toBe('')
    expect(antonioTischAnfrageFehler(lokal, '2026-12-30', '19:00', dienstag)).toBe('An diesem Tag ist Ruhetag. Bitte wählen Sie einen anderen Tag.')
    expect(antonioTischAnfrageFehler(lokal, '2026-12-29', '15:00', dienstag)).toBe('Bitte eine Uhrzeit innerhalb der Öffnungszeiten wählen.')
    expect(antonioTischAnfrageFehler(lokal, '2026-12-28', '19:00', dienstag)).toBe('Bitte einen Tag ab heute wählen.')
    expect(antonioTischAnfrageFehler(lokal, '2026-12-29', '17:30', dienstag)).toBe('Diese Uhrzeit ist bereits vergangen. Bitte eine spätere Uhrzeit wählen.')
    expect(antonioTischAnfrageFehler({
      ...lokal,
      urlaube: [{ von: '2026-12-31', bis: '2026-12-31', art: 'urlaub', text: 'Betriebsferien' }],
    }, '2026-12-31', '19:00', dienstag)).toBe('Betriebsferien')
  })

  it('nimmt Speisen und Getränke zur Tischreservierung, alte Anfragen bleiben ohne Vorbestellung', () => {
    const karte = antonioTischVorbestellKarte(ANTONIO_KARTE)
    expect(karte[0].titel).toBe('Pizze')
    expect(karte.some((b) => b.titel.toLowerCase().includes('birra'))).toBe(true)
    expect(karte.some((b) => b.titel.toLowerCase().includes('bevande'))).toBe(true)
    expect(antonioTischSumme([
      { nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 2 },
      { nr: '174', name: 'Birra Grande – großes Bier', preis: '3,90 €', anzahl: 1 },
    ])).toEqual({ text: '18,90 €', zweiGroessen: false })
    expect(antonioTischSumme([
      { nr: '144', name: 'Coca Cola', preis: '3,10 / 3,90 €', anzahl: 1 },
    ]).zweiGroessen).toBe(true)
    saveAntonioAnfrage({
      id: 'an-vor',
      erstellt: '2026-12-29T17:00:00.000Z',
      name: 'Probe Gast',
      telefon: '0664 111222',
      tag: '2026-12-29',
      uhrzeit: '19:00',
      personen: '2',
      notiz: 'großes Bier',
      status: 'neu',
      zeilen: [
        { nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 2 },
        { nr: '174', name: 'Birra Grande – großes Bier', preis: '3,90 €', anzahl: 1 },
      ],
      summe: '18,90 €',
    })
    expect(loadAntonioAnfragen()[0].zeilen).toHaveLength(2)
    expect(loadAntonioAnfragen()[0].summe).toBe('18,90 €')
    expect(antonioAnfrageVorbestellHinweis(loadAntonioAnfragen()[0])).toContain('Margherita')
    expect(loadAntonioKunden()[0].verlauf[0].text).toContain('Vorbestellt')
    localStorage.setItem(ANTONIO_ANFRAGE_KEY, JSON.stringify([{
      id: 'an-ohne',
      erstellt: '2026-12-29T17:00:00.000Z',
      name: 'Alt',
      telefon: '0664 000',
      tag: '2026-12-29',
      uhrzeit: '19:00',
      status: 'neu',
    }]))
    expect(loadAntonioAnfragen()[0].zeilen).toEqual([])
    expect(loadAntonioAnfragen()[0].summe).toBe('')
    localStorage.removeItem(ANTONIO_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
    localStorage.removeItem(ANTONIO_GAST_ANFRAGE_KEY)
  })

  it('schickt Reservierung und Bestätigung per WhatsApp mit fertigem Text', () => {
    expect(antonioWhatsAppZiffern('07272 20656')).toBe('43727220656')
    expect(antonioWhatsAppZiffern('0664 111222')).toBe('43664111222')
    expect(antonioWhatsAppUrl('07272 20656', 'Hallo')).toBe('https://wa.me/43727220656?text=Hallo')
    expect(antonioWhatsAppUrl('0664 111222', '')).toBe('https://wa.me/43664111222')
    expect(antonioWhatsAppBleibtAmMac('localhost')).toBe(true)
    expect(antonioWhatsAppBleibtAmMac('k2-galerie.vercel.app')).toBe(false)
    const reservierung = {
      id: 'an-wa',
      erstellt: '2026-12-29T17:00:00.000Z',
      name: 'Probe Gast',
      telefon: '0664 111222',
      tag: '2026-12-29',
      uhrzeit: '19:00',
      personen: '2',
      notiz: 'Garten',
      status: 'neu' as const,
      zeilen: [],
      summe: '',
    }
    expect(antonioReservierungAnLokalText(reservierung, 'Ristorante Antonio')).toContain('Reservierung Ristorante Antonio')
    expect(antonioReservierungAnLokalText(reservierung, 'Ristorante Antonio')).toContain('Bitte um kurze Bestätigung. Vielen Dank.')
    expect(antonioReservierungBestaetigungText(reservierung, 'Ristorante Antonio')).toContain('Tisch bestätigt')
    const bestellung = {
      id: 'be-wa',
      erstellt: '2026-12-29T17:00:00.000Z',
      name: 'Probe Gast',
      telefon: '0664 111222',
      tag: '2026-12-29',
      uhrzeit: '18:30',
      notiz: '',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 1 }],
      summe: '7,50 €',
      status: 'neu' as const,
    }
    expect(antonioBestellungAnLokalText(bestellung, 'Ristorante Antonio')).toContain('Margherita')
    expect(antonioBestellungBestaetigungText(bestellung, 'Ristorante Antonio')).toContain('Bestellung bestätigt')
    const abholen = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAbholenPage.tsx'), 'utf8')
    expect(abholen).toContain('AntonioWhatsAppKnopf')
    const admin = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(admin).toContain('WhatsApp an den Gast')
    expect(admin).toContain('Hinweis bei neuer Reservierung')
    expect(admin).toContain('AntonioAnrufKnopf')
    expect(admin).toContain('Löschen')
    expect(admin).not.toContain('>Weg<')
    expect(admin).not.toContain('Nachrichten am Handy erlauben')
  })

  it('nimmt beim Abschicken den sichtbaren Formularwert, auch nach Autofill', () => {
    const form = document.createElement('form')
    const nameFeld = document.createElement('input')
    nameFeld.name = 'name'
    nameFeld.value = 'georg'
    const telefonFeld = document.createElement('input')
    telefonFeld.name = 'telefon'
    telefonFeld.value = '06641046337'
    const tagFeld = document.createElement('input')
    tagFeld.name = 'tag'
    tagFeld.value = '2026-12-29'
    form.append(nameFeld, telefonFeld, tagFeld)
    expect(antonioFormularWert(form, 'name')).toBe('georg')
    expect(antonioFormularWert(form, 'telefon')).toBe('06641046337')
    expect(antonioFormularWert(form, 'tag')).toBe('2026-12-29')
    expect(antonioFormularWert(form, 'fehlt')).toBe('')
    const standard = antonioStandardInhalt()
    expect(antonioHandyZiele(standard)).toEqual([])
    standard.team = [
      { id: 't1', name: 'Anna', telefon: '0664 100', admin: true, handy: false },
      { id: 't2', name: 'Luca', telefon: '0664 200', admin: true, handy: true },
      { id: 't3', name: 'Festnetz', telefon: standard.phoneDisplay, admin: true, handy: true },
    ]
    expect(antonioHandyZiele(standard).map((z) => z.name)).toEqual(['Anna', 'Luca'])
    expect(antonioHandyZiele(standard).some((z) => z.telefon === standard.phoneTel || z.telefon === standard.phoneDisplay)).toBe(false)
    saveAntonioInhalt(standard)
    expect(loadAntonioInhalt().team[1].telefon).toBe('0664 200')
    localStorage.removeItem(ANTONIO_INHALT_KEY)
    const kunde = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioPage.tsx'), 'utf8')
    expect(kunde).toContain('Bitte den gewünschten Tag wählen.')
    expect(kunde).toContain('Bitte tragen Sie Ihre Angaben für die Tischreservierung ein.')
    expect(kunde).not.toContain('Was darf')
    expect(kunde).not.toContain('Schön, dass du')
    expect(kunde).toContain('antonio-vor-leiste')
    const admin = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(admin).toContain('>Team<')
    expect(admin).toContain('antonio-admin-warten')
    expect(admin).toContain('antonio-admin-nav')
    expect(admin).toContain("titel: 'Heute'")
    expect(admin).toContain("titel: 'Gäste'")
    expect(admin).toContain("titel: 'Lokal'")
    expect(admin).toContain("titel: 'Karte'")
    const abholen = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAbholenPage.tsx'), 'utf8')
    expect(abholen).toContain('antonioFormularWert')
    expect(abholen).toContain('antonio-ab-fuss')
    expect(abholen).toContain('position: fixed')
    expect(abholen).toContain('form="antonio-abholen-form"')
    expect(abholen).toContain('Bestellung absenden')
    expect(abholen).not.toContain('Zur Abholung')
    const tisch = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioTischPage.tsx'), 'utf8')
    expect(tisch).toContain('antonioFormularWert')
  })

  it('führt Protokoll, wer reserviert, bestätigt und gelöscht hat', () => {
    saveAntonioAnfrage({
      id: 'an-protokoll',
      erstellt: '2026-12-29T18:00:00.000Z',
      name: 'Georg',
      telefon: '06641046337',
      tag: '2026-12-31',
      uhrzeit: '12:30',
      personen: '2',
      notiz: '',
      status: 'neu',
    })
    expect(loadAntonioProtokoll()[0]?.aktion).toBe('eingegangen')
    expect(loadAntonioProtokoll()[0]?.wer).toBe('Georg')
    expect(loadAntonioProtokoll()[0]?.werArt).toBe('gast')
    saveAntonioAdminWer('Georg')
    setAntonioAnfrageStatus('an-protokoll', 'bestaetigt')
    expect(loadAntonioProtokoll()[0]?.aktion).toBe('bestaetigt')
    expect(loadAntonioProtokoll()[0]?.wer).toBe('Georg')
    expect(loadAntonioProtokoll()[0]?.werArt).toBe('team')
    removeAntonioAnfrage('an-protokoll')
    expect(loadAntonioAnfragen()).toHaveLength(0)
    expect(loadAntonioProtokoll().some((e) => e.aktion === 'geloescht' && e.gastName === 'Georg')).toBe(true)
    saveAntonioBestellung({
      id: 'ab-protokoll',
      erstellt: '2026-12-29T18:10:00.000Z',
      name: 'Georg',
      telefon: '06641046337',
      tag: '2026-12-29',
      uhrzeit: '18:30',
      notiz: '',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 1 }],
      summe: '7,50 €',
      status: 'neu',
    })
    expect(loadAntonioProtokoll()[0]?.art).toBe('bestellung')
    expect(loadAntonioProtokoll()[0]?.aktion).toBe('eingegangen')
    setAntonioBestellungStatus('ab-protokoll', 'bestaetigt')
    expect(loadAntonioProtokoll()[0]?.aktion).toBe('bestaetigt')
    expect(loadAntonioProtokoll()[0]?.werArt).toBe('team')
    const vorherLaden = localStorage.getItem(ANTONIO_PROTOKOLL_KEY)
    loadAntonioProtokoll()
    expect(localStorage.getItem(ANTONIO_PROTOKOLL_KEY)).toBe(vorherLaden)
    const admin = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(admin).toContain('Wer arbeitet gerade?')
    expect(admin).toContain('>Protokoll<')
    expect(admin).toContain('Drucken / PDF')
    expect(admin).toContain("antonioDruckPfad('reservierungen', 'admin')")
    expect(admin).toContain("antonioDruckPfad('bestellungen', 'admin')")
    expect(admin).toContain("antonioDruckPfad('kunden', 'admin')")
    expect(admin).toContain("antonioDruckPfad('feedback', 'admin')")
    expect(admin).toContain("antonioDruckPfad('protokoll', 'admin')")
    expect(admin).toContain('ANTONIO_DRUCK_KARTEN')
    const druck = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioDruckPage.tsx'), 'utf8')
    expect(druck).toContain('Drucken / PDF')
    expect(druck).toContain("art === 'reservierungen'")
    expect(druck).toContain("art === 'bestellungen'")
    expect(druck).toContain("art === 'kunden'")
    expect(druck).toContain("art === 'feedback'")
    expect(druck).toContain("art === 'protokoll'")
    expect(druck).toContain("art === 'speisekarte'")
    expect(druck).toContain("art === 'einladung'")
    expect(druck).toContain("art === 'tischkarte'")
    const speisekarte = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioSpeisekartePage.tsx'), 'utf8')
    expect(speisekarte).toContain("antonioDruckPfad('speisekarte', 'gast')")
    expect(speisekarte).not.toContain('Marketing-Menü')
    localStorage.removeItem(ANTONIO_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_PROTOKOLL_KEY)
    localStorage.removeItem(ANTONIO_ADMIN_WER_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
    localStorage.removeItem(ANTONIO_GAST_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_GAST_BESTELLUNG_KEY)
  })
})
