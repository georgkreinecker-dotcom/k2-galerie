import { beforeEach, describe, expect, it } from 'vitest'
import { ANTONIO, ANTONIO_ANGEBOTE_START, ANTONIO_BILDER, ANTONIO_FOTO_FOKUS, ANTONIO_FOTO_HINWEIS, ANTONIO_FOTO_SLOTS, ANTONIO_HANDY_SEITE, ANTONIO_KARTE, ANTONIO_MARKETING, ANTONIO_OEFFENTLICHE_BASIS, ANTONIO_SPEISEKARTE_PDF, ANTONIO_TEXT_ABHOLEN, ANTONIO_TEXT_VORBESTELLEN, antonioAngeboteSichtbar, antonioDruckArt, antonioDruckPfad, antonioFotoHatBild, antonioGastPfad, antonioGastQrDarfZeigen, antonioGeorgAdminQrUrl, antonioGeorgMitnehmenAdminQrUrl, antonioGeorgMitnehmenZeigenQrUrl, antonioGeorgZeigenQrUrl, antonioGerichtZeile, antonioHandyQrBasis, antonioHeute, antonioIstAlteOeffnungszeiten, antonioKundenseiteDarfZeigen, antonioLizenzDruckPfad, antonioNutztAdminManifest, antonioOeffentlicheAppBereit, antonioPaechterQrUrl, antonioStandBrauchtSchutz, antonioVonAlltag, isAntonioAdminPwaPath, isAntonioPwaPath } from '../config/ristoranteAntonio'
import {
  antonioStandDarfErstesSchreiben,
  antonioStandPaketOhneKonto,
  antonioStandSchutzOk,
} from '../../api/_lib/antonioStandShared.js'
import { ANTONIO_KUNDEN_QR_TEXT } from '../utils/antonioQr'
import { antonioKundenseiteTeilUrl } from '../utils/antonioTeilen'
import {
  ANTONIO_BILDSCHIRM_ANDROID,
  ANTONIO_BILDSCHIRM_IPHONE,
  ANTONIO_BILDSCHIRM_IPHONE_SAFARI,
  ANTONIO_BILDSCHIRM_KNOPF,
  antonioBildschirmArt,
  antonioBildschirmHinweis,
  antonioBildschirmSchonDa,
  antonioIstIPhoneOhneSafari,
} from '../utils/antonioBildschirm'
import { PROJECT_ROUTES } from '../config/navigation'
import { ANTONIO_INHALT_KEY, antonioHandyZiele, antonioPaechterVonHandy, applyAntonioInhaltLokal, loadAntonioInhalt, saveAntonioInhalt, antonioStandardInhalt, ANTONIO_PAECHTER } from '../utils/antonioInhalt'
import { antonioFotoPosition, deleteAntonioFoto, loadAntonioFotoBibliothek, saveAntonioFoto, saveAntonioFotoFokus } from '../utils/antonioFotos'
import { antonioKarteGruppeKlemmen, antonioKarteSprungName } from '../utils/antonioKarteSprung'
import { baueAntonioStandPaket, wendeAntonioStandPaketAn } from '../utils/antonioStand'
import { antonioSocialBeitraege, antonioSocialUrlSauber } from '../utils/antonioSocial'
import {
  ANTONIO_LIZENZ_AUSSTELLER_NAME,
  ANTONIO_LIZENZ_BESTELL_SATZ,
  ANTONIO_LIZENZ_PLATZ_EURO,
  antonioLizenzBestellSatzText,
  antonioLizenzMonatRechnung,
  antonioLizenzPlatzSatzText,
  antonioLizenzRechnungDatum,
  antonioLizenzRechnungNr,
  antonioSummeEuro,
} from '../utils/antonioLizenz'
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
  antonioGastBestellungZuruecksetzen,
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
  antonioGastAnfrageZuruecksetzen,
} from '../utils/antonioAnfrage'
import { ANTONIO_GAST_TELEFON_KEY, ANTONIO_KUNDEN_KEY, loadAntonioKunden, setAntonioKundeNotiz } from '../utils/antonioKunden'
import {
  antonioGastStandAufDiesemGeraet,
  antonioGastTelefonAufDiesemGeraet,
  antonioIstStammgast,
  antonioKundeBesuche,
  antonioKundeStand,
  antonioStammgastGruss,
  antonioWiederKnopf,
  antonioWiederSatz,
} from '../utils/antonioGastStand'
import { ANTONIO_HANDBUCH_KAPITEL, ANTONIO_VERTRAG_DATEI, antonioHandbuchHtml } from '../utils/antonioHandbuch'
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
import { RISTORANTE_ANTONIO_RUECKMELDUNG, RISTORANTE_ANTONIO_TISCH } from '../config/ristoranteAntonio'
import {
  antonioBestellungAnLokalText,
  antonioBestellungBestaetigungText,
  antonioDankeschoenText,
  antonioIstHandyNummer,
  antonioReservierungAnLokalText,
  antonioReservierungBestaetigungText,
  antonioWhatsAppBleibtAmMac,
  antonioWhatsAppUrl,
  antonioWhatsAppZiffern,
} from '../utils/antonioWhatsApp'
import { antonioFormularWert } from '../utils/antonioFormular'
import {
  ANTONIO_ADMIN_HANDY_KEY,
  ANTONIO_ADMIN_WER_KEY,
  ANTONIO_PROTOKOLL_KEY,
  antonioAdminDarfTeamTat,
  antonioAdminIstMac,
  antonioAlltagBegruessung,
  antonioTagesgruss,
  loadAntonioAdminWer,
  loadAntonioAdminWerFuerTat,
  loadAntonioProtokoll,
  saveAntonioAdminHandy,
  saveAntonioAdminHandyAusQr,
} from '../utils/antonioProtokoll'
import {
  antonioAnfragenAmTag,
  antonioKalenderMonat,
  antonioKundenStatistik,
  antonioSpeisenStatistik,
} from '../utils/antonioUeberblick'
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
    localStorage.removeItem(ANTONIO_GAST_TELEFON_KEY)
    localStorage.removeItem(ANTONIO_PROTOKOLL_KEY)
    localStorage.removeItem(ANTONIO_ADMIN_WER_KEY)
    localStorage.removeItem(ANTONIO_ADMIN_HANDY_KEY)
    localStorage.removeItem('ristorante-antonio-foto-geloescht')
    localStorage.removeItem('ristorante-antonio-stand-zeit')
  })

  it('heißt Ristorante Antonio und liegt in der Schlossergasse', () => {
    expect(ANTONIO.name).toBe('Ristorante Antonio')
    expect(ANTONIO.address).toBe('Schlossergasse 1a')
    expect(ANTONIO.phoneDisplay).toBe('07272 20656')
    expect(ANTONIO.wirte).toBe('Duli und Toni führen den Betrieb seit 22 Jahren.')
    expect(antonioStandardInhalt().wirte).toBe(ANTONIO.wirte)
    expect(antonioStandardInhalt().einladungText).toBe(ANTONIO.einladungText)
    expect(antonioStandardInhalt().flyerText).toBe(ANTONIO.flyerText)
    expect(antonioStandardInhalt().tischkarteTitel).toBe(ANTONIO.tischkarteTitel)
    expect(ANTONIO_BILDER.druckFlyer).toBe(ANTONIO_BILDER.fassade)
  })

  it('Mittwoch ist Ruhetag, Dienstagabend ist offen', () => {
    const mittwoch = antonioHeute(new Date(2026, 11, 30, 19, 0))
    expect(mittwoch.ruhetag).toBe(true)
    expect(mittwoch.offen).toBe(false)
    const dienstag = antonioHeute(new Date(2026, 11, 29, 18, 0))
    expect(dienstag.offen).toBe(true)
    expect(dienstag.hinweis).toBe('Jetzt geöffnet')
    expect(ANTONIO.slots).toEqual([
      { von: '11:30', bis: '14:00', name: 'Mittag' },
      { von: '17:30', bis: '22:00', name: 'Abend' },
    ])
    expect(antonioHeute(new Date(2026, 11, 29, 13, 45)).offen).toBe(true)
    expect(antonioHeute(new Date(2026, 11, 29, 14, 0)).offen).toBe(false)
    expect(antonioHeute(new Date(2026, 11, 29, 22, 0)).offen).toBe(false)
    expect(antonioIstAlteOeffnungszeiten([
      { von: '11:30', bis: '13:30' },
      { von: '17:30', bis: '23:00' },
    ])).toBe(true)
    localStorage.setItem(ANTONIO_INHALT_KEY, JSON.stringify({
      ...antonioStandardInhalt(),
      slots: [
        { von: '11:30', bis: '13:30', name: 'Mittag' },
        { von: '17:30', bis: '23:00', name: 'Abend' },
      ],
    }))
    expect(loadAntonioInhalt().slots).toEqual(antonioStandardInhalt().slots)
    localStorage.removeItem(ANTONIO_INHALT_KEY)
  })

  it('hat eine eigene Route in App.tsx, vor dem Projekt-Catch-all', () => {
    expect(PROJECT_ROUTES['ristorante-antonio'].home).toBe('/projects/ristorante-antonio')
    expect(PROJECT_ROUTES['ristorante-antonio'].homepage).toBe('/projects/ristorante-antonio/homepage')
    expect(PROJECT_ROUTES['ristorante-antonio'].kunde).toBe('/projects/ristorante-antonio/kunde')
    expect(PROJECT_ROUTES['ristorante-antonio'].admin).toBe('/projects/ristorante-antonio/admin')
    expect(PROJECT_ROUTES['ristorante-antonio'].galerie).toBe('/projects/ristorante-antonio/galerie')
    expect(PROJECT_ROUTES['ristorante-antonio'].abholen).toBe('/projects/ristorante-antonio/abholen')
    expect(PROJECT_ROUTES['ristorante-antonio'].tisch).toBe('/projects/ristorante-antonio/tisch')
    expect(PROJECT_ROUTES['ristorante-antonio'].rueckmeldung).toBe('/projects/ristorante-antonio/rueckmeldung')
    expect(PROJECT_ROUTES['ristorante-antonio'].speisekarte).toBe('/projects/ristorante-antonio/speisekarte')
    expect(PROJECT_ROUTES['ristorante-antonio'].marketing).toBe('/projects/ristorante-antonio/marketing')
    expect(RISTORANTE_ANTONIO_TISCH).toBe('/projects/ristorante-antonio/tisch')
    expect(RISTORANTE_ANTONIO_RUECKMELDUNG).toBe('/projects/ristorante-antonio/rueckmeldung')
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
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].rueckmeldung")
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].speisekarte")
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].marketing")
    expect(route).toBeLessThan(app.indexOf("PROJECT_ROUTES['ristorante-antonio'].admin"))
  })

  it('bringt den Gastauftritt auf den heutigen Stand', () => {
    const kunde = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioPage.tsx'), 'utf8')
    expect(kunde).toContain('antonio-hero-bild')
    expect(kunde).toContain('inhalt.wirte')
    expect(kunde).toContain('AntonioGastLeiste')
    expect(kunde).toContain('AntonioKarteOrt')
    expect(kunde).toContain('RISTORANTE_ANTONIO_SPEISEKARTE')
    expect(kunde).toContain('Tisch reservieren')
    expect(kunde).not.toContain('Tisch anfragen')
    expect(kunde).toContain('Tisch reservieren')
    expect(ANTONIO_TEXT_VORBESTELLEN).toBe('Bei Tischreservierung kannst du auch Speisen und Getränke vorbestellen')
    expect(ANTONIO_TEXT_ABHOLEN).toBe('Speisen bestellen zum Abholen')
    expect(kunde).toContain('ANTONIO_TEXT_VORBESTELLEN')
    expect(kunde).toContain('ANTONIO_TEXT_ABHOLEN')
    expect(kunde).not.toContain('Zum Tisch Speisen vorbestellen möglich!')
    expect(kunde).not.toContain('Zum Mitnehmen')
    expect(kunde).toContain('href="#vorbestellen"')
    expect(kunde).toContain('Mit Vorbestellung')
    expect(kunde).toContain('Nur Tisch')
    expect(kunde.indexOf('id="vorbestellen"')).toBeLessThan(kunde.indexOf('name="name"'))
    expect(kunde.indexOf('className="antonio-actions"')).toBeLessThan(kunde.indexOf('{ANTONIO_TEXT_VORBESTELLEN}'))
    expect(kunde).toContain("navigate(`${location.pathname}${location.search}#tisch`, { replace: true })")
    expect(kunde).toContain('AntonioWhatsAppKnopf')
    expect(kunde).toContain('Per WhatsApp an')
    expect(kunde).toContain('useState(() => antonioTagIso())')
    expect(kunde).toContain('antonioFormularWert')
    expect(kunde).not.toContain('Name, Telefon und Tag fehlen noch.')
    expect(kunde).toContain('RISTORANTE_ANTONIO_GALERIE')
    expect(kunde).toContain('Bildergalerie')
    expect(kunde).toContain('RISTORANTE_ANTONIO_RUECKMELDUNG')
    expect(kunde).toContain('Rückmeldung')
    expect(kunde).not.toContain('RISTORANTE_ANTONIO_TISCH')
    expect(kunde).toContain('AntonioAlltagZurueck')
    expect(kunde).toContain('antonioGastPfad')
    expect(kunde).toContain('AntonioKundenseiteTeilen')
    expect(kunde).toContain('AntonioAufBildschirm')
    expect(kunde.indexOf('className="antonio-hero"')).toBeLessThan(kunde.indexOf('<AntonioAufBildschirm dunkel'))
    expect(kunde.indexOf('<AntonioAufBildschirm dunkel')).toBeLessThan(kunde.indexOf('<AntonioKundenseiteTeilen dunkel'))
    expect(kunde).toContain('<AntonioKundenseiteTeilen dunkel')
    const teilen = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioKundenseiteTeilen.tsx'), 'utf8')
    expect(teilen).toContain('Wir würden uns freuen, wenn Sie unsere App mit Ihren Freunden teilen.')
    expect(teilen).not.toContain('Link teilen oder kopieren. Danach lässt sich die Kundenseite aufs Handy legen.')
    const bildschirm = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioAufBildschirm.tsx'), 'utf8')
    expect(bildschirm).toContain('ANTONIO_BILDSCHIRM_KNOPF')
    expect(bildschirm).toContain('beforeinstallprompt')
    expect(bildschirm).toContain('appinstalled')
    expect(bildschirm).toContain('if (schonDa) return null')
    expect(bildschirm).not.toContain('PWA')
    expect(bildschirm).not.toContain('Auf den Bildschirm legen')
    expect(ANTONIO_BILDSCHIRM_KNOPF).toBe('App auf Bildschirm legen')
    expect(ANTONIO_BILDSCHIRM_IPHONE).toContain('Zum Home-Bildschirm')
    expect(ANTONIO_BILDSCHIRM_ANDROID).toContain('Menü')
    expect(antonioBildschirmArt({ navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' } })).toBe('iphone')
    expect(antonioBildschirmArt({ navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14)' } })).toBe('android')
    expect(antonioBildschirmArt({ navigator: { userAgent: 'Mozilla/5.0', standalone: true } })).toBe('schon-da')
    expect(antonioBildschirmSchonDa({ navigator: { standalone: true } })).toBe(true)
    expect(antonioBildschirmSchonDa({ matchMedia: (q) => ({ matches: q.includes('standalone') }) })).toBe(true)
    expect(antonioBildschirmSchonDa({ navigator: { userAgent: 'Mozilla/5.0' }, matchMedia: () => ({ matches: false }) })).toBe(false)
    expect(antonioIstIPhoneOhneSafari({ navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) WhatsApp' } })).toBe(true)
    expect(antonioBildschirmHinweis('iphone')).toBe(ANTONIO_BILDSCHIRM_IPHONE)
    expect(antonioBildschirmHinweis('iphone', true)).toBe(ANTONIO_BILDSCHIRM_IPHONE_SAFARI)
    expect(antonioBildschirmHinweis('android')).toBe(ANTONIO_BILDSCHIRM_ANDROID)
    const alltagBildschirm = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(alltagBildschirm).not.toContain('AntonioAufBildschirm')
    const karte = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioSpeisekartePage.tsx'), 'utf8')
    expect(karte).toContain('AntonioSpeisekarteListe')
    expect(karte).toContain('AntonioGastLeiste')
    const ort = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioKarteOrt.tsx'), 'utf8')
    expect(ort).toContain('maps.google.com/maps')
    expect(ort).toContain('output=embed')
    const abholen = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAbholenPage.tsx'), 'utf8')
    expect(abholen.indexOf('Gerichte')).toBeLessThan(abholen.indexOf('Aktionen, Spezialangebote, Empfehlungen'))
    const alltag = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(alltag).toContain("['homepage', 'galerie', 'abholen', 'angebote', 'tisch']")
    expect(alltag).toContain('Alltag · Ristorante Antonio')
    expect(alltag).toContain('antonioGastPfad(RISTORANTE_ANTONIO_KUNDE, true)')
    expect(alltag).not.toContain('AntonioKundenseiteTeilen')
    expect(alltag).not.toContain('Handy · Gast')
    expect(alltag).not.toContain('Marketing-Menü')
  })

  it('zeigt unten dasselbe Copyright wie bei K2', () => {
    const fuss = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioCopyrightFuss.tsx'), 'utf8')
    expect(fuss).toContain('PRODUCT_COPYRIGHT_BRAND_ONLY')
    expect(fuss).toContain('PRODUCT_URHEBER_ANWENDUNG')
    const seiten = [
      'RistoranteAntonioPage.tsx',
      'RistoranteAntonioGaleriePage.tsx',
      'RistoranteAntonioTischPage.tsx',
      'RistoranteAntonioRueckmeldungPage.tsx',
      'RistoranteAntonioAbholenPage.tsx',
      'RistoranteAntonioAdminPage.tsx',
      'RistoranteAntonioDruckPage.tsx',
      'RistoranteAntonioSpeisekartePage.tsx',
    ]
    for (const datei of seiten) {
      const inhalt = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', datei), 'utf8')
      expect(inhalt).toContain('AntonioCopyrightFuss')
    }
  })

  it('hat einen Alltag-Einstieg mit Kundenseite, Bildergalerie, Einladung, Flyer, Tischkarte und Social Media', () => {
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
    expect(ANTONIO_MARKETING.find((i) => i.id === 'abholen')?.titel).toBe(ANTONIO_TEXT_ABHOLEN)
    expect(ANTONIO_MARKETING[0].titel).toBe('Kundenseite')
    expect(antonioDruckArt('flyer')).toBe('flyer')
    expect(antonioDruckArt('unbekannt')).toBe('einladung')
    expect(antonioDruckArt('protokoll')).toBe('protokoll')
    expect(antonioDruckArt('handbuch')).toBe('handbuch')
    expect(antonioDruckArt('lizenz')).toBe('lizenz')
    expect(antonioDruckArt('vertrag')).toBe('vertrag')
    expect(antonioDruckPfad('vertrag', 'admin')).toContain('art=vertrag')
    expect(antonioDruckPfad('vertrag', 'admin')).toContain('von=admin')
    expect(antonioLizenzDruckPfad('2026-12')).toContain('art=lizenz')
    expect(antonioLizenzDruckPfad('2026-12')).toContain('monat=2026-12')
    expect(antonioLizenzDruckPfad('2026-12')).toContain('von=admin')
    expect(antonioDruckPfad('handbuch', 'admin')).toContain('art=handbuch')
    expect(antonioDruckPfad('kunden', 'admin')).toContain('art=kunden')
    expect(antonioDruckPfad('kunden', 'admin')).toContain('von=admin')
    expect(antonioVonAlltag('?von=admin')).toBe(true)
    expect(antonioVonAlltag('')).toBe(false)
    expect(antonioGastPfad('/projects/ristorante-antonio/kunde', true)).toBe('/projects/ristorante-antonio/kunde?von=admin')
    expect(antonioGastPfad('/projects/ristorante-antonio/kunde#angebote', true)).toBe('/projects/ristorante-antonio/kunde?von=admin#angebote')
    expect(antonioGastPfad('/projects/ristorante-antonio/druck?art=speisekarte', true)).toBe('/projects/ristorante-antonio/druck?art=speisekarte&von=admin')
    const alltag = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(alltag).not.toContain('qr-handy-gast.png')
    expect(alltag).not.toContain('antonioKundenQrBild')
    expect(alltag).toContain('Jede Drucksorte hier pflegen')
    expect(alltag).toContain('Öffnen und drucken')
    expect(alltag).toContain('AntonioDruckFotoPflege')
    expect(alltag).toContain('druckSpeisekarte')
    expect(alltag).toContain('druckFlyer')
    expect(alltag).toContain('tischkarteText')
    expect(alltag).toContain('einladungText')
    expect(alltag).toContain('flyerText')
    expect(alltag).toContain('antonioPaechterQrUrl')
    expect(alltag).toContain('QR für')
    expect(antonioPaechterQrUrl('paechter-duli', 'http://192.168.0.31:5177')).toBe(
      'http://192.168.0.31:5177/projects/ristorante-antonio/admin?handy=paechter-duli',
    )
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'qr-handy-duli.png'))).toBe(true)
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'qr-handy-toni.png'))).toBe(true)
    expect(alltag).toContain("titel: 'Drucksorten'")
    expect(alltag).not.toContain("titel: 'Zeigen'")
    expect(alltag).toContain('<h2>Drucksorten</h2>')
    expect(alltag).toContain('<h3>Speisekarte</h3>')
    expect(alltag).toContain('<h3>Ansehen</h3>')
    expect(alltag).toContain('ANTONIO_MARKETING')
    const app = fs.readFileSync(path.join(process.cwd(), 'src', 'App.tsx'), 'utf8')
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].home} element={<AntonioAdminTor><RistoranteAntonioAdminPage /></AntonioAdminTor>}")
    expect(app).toContain('path="/antonio"')
    expect(app).toContain('AntonioGastTor')
    expect(app).toContain('RistoranteAntonioMarketingPage')
    expect(app).toContain("PROJECT_ROUTES['ristorante-antonio'].marketing} element={<AntonioAdminTor><RistoranteAntonioMarketingPage /></AntonioAdminTor>}")
    const marketingSeite = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioMarketingPage.tsx'), 'utf8')
    expect(marketingSeite).toContain('Ristorante Marketing')
    expect(marketingSeite).toContain('49–79 €')
    expect(marketingSeite).toContain('AntonioCopyrightFuss')
    const panel = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'SmartPanel.tsx'), 'utf8')
    expect(panel).toContain('Ristorante Marketing')
    expect(panel).toContain('ristorante-antonio-marketing')
    expect(panel).toContain('Vertrag Benützung und Inhaberschaft')
    expect(panel).toContain('ristorante-antonio-vertrag')
    expect(panel).toContain('art=vertrag&von=admin')
    expect(panel).toContain('Projekthandbuch')
    expect(panel).toContain('ristorante-antonio-handbuch')
    expect(panel).toContain('art=handbuch&von=admin')
    const druckSeite = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioDruckPage.tsx'), 'utf8')
    expect(druckSeite).toContain('ANTONIO_VERTRAG_DATEI')
    expect(druckSeite).toContain("art === 'vertrag'")
    expect(druckSeite).toContain("art === 'handbuch'")
    const apf = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'DevViewPage.tsx'), 'utf8')
    expect(apf).toContain('ristorante-antonio-vertrag')
    expect(apf).toContain('art=vertrag')
    expect(apf).toContain('ristorante-antonio-handbuch')
    expect(apf).toContain('art=handbuch')
    expect(isAntonioPwaPath('/antonio')).toBe(true)
    expect(isAntonioPwaPath('/projects/ristorante-antonio/kunde')).toBe(true)
    expect(isAntonioPwaPath('/galerie')).toBe(false)
    expect(isAntonioAdminPwaPath('/projects/ristorante-antonio/admin')).toBe(true)
    expect(isAntonioAdminPwaPath('/projects/ristorante-antonio')).toBe(true)
    expect(isAntonioAdminPwaPath('/projects/ristorante-antonio/marketing')).toBe(true)
    expect(isAntonioAdminPwaPath('/antonio')).toBe(false)
    expect(antonioNutztAdminManifest('/antonio', '?von=admin')).toBe(true)
    expect(antonioNutztAdminManifest('/antonio', '')).toBe(false)
    expect(antonioNutztAdminManifest('/projects/ristorante-antonio/admin', '')).toBe(true)
    expect(ANTONIO_HANDY_SEITE).toBe('/ristorante-antonio/handy.html')
    expect(ANTONIO_SPEISEKARTE_PDF).toBe('/ristorante-antonio/speisekarte.pdf')
    expect(ANTONIO_KARTE.flatMap((b) => b.gerichte).find((g) => g.nr === '110')?.preis).toBe('11,50 €')
    expect(ANTONIO_KARTE.flatMap((b) => b.gerichte).find((g) => g.name === 'Kir Royal')?.preis).toBe('7,50 €')
    expect(antonioKundenseiteTeilUrl('http://192.168.0.31:5177')).toBe('http://192.168.0.31:5177/antonio')
    const manifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'manifest-ristorante-antonio.json'), 'utf8')) as {
      id?: string
      start_url?: string
      short_name?: string
    }
    expect(manifest.id).toBe('ristorante-antonio-pwa')
    expect(manifest.start_url).toBe('/antonio')
    expect(manifest.short_name).toBe('Antonio')
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'icon-192.png'))).toBe(true)
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'icon-512.png'))).toBe(true)
    const boot = fs.readFileSync(path.join(process.cwd(), 'public', 'boot', 'boot-manifest.js'), 'utf8')
    expect(boot).toContain('manifest-ristorante-antonio.json')
    expect(boot).toContain('manifest-ristorante-antonio-admin.json')
    expect(boot).toContain('/antonio')
    expect(boot).toContain('vonAlltag')
    const adminManifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'manifest-ristorante-antonio-admin.json'), 'utf8')) as {
      id?: string
      start_url?: string
      short_name?: string
    }
    expect(adminManifest.id).toBe('ristorante-antonio-admin-pwa')
    expect(adminManifest.start_url).toBe('/projects/ristorante-antonio/admin')
    expect(adminManifest.short_name).toBe('Antonio')
    expect(adminManifest.id).not.toBe(manifest.id)
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'handy.html'))).toBe(true)
    const speisekartePdf = path.join(process.cwd(), 'public', 'ristorante-antonio', 'speisekarte.pdf')
    expect(fs.existsSync(speisekartePdf)).toBe(true)
    expect(fs.readFileSync(speisekartePdf).subarray(0, 5).toString('utf8')).toBe('%PDF-')
    expect(fs.existsSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioMarketingPage.tsx'))).toBe(true)
  })

  it('nutzt echte Lokal-Fotos als eine Quelle', () => {
    expect(ANTONIO_FOTO_HINWEIS).toContain('Aufnahmen vom Lokal')
    expect(ANTONIO_FOTO_HINWEIS).not.toContain('Entwurf')
    const dateien = Object.values(ANTONIO_BILDER).filter((src) => antonioFotoHatBild(src))
    expect(dateien.length).toBeGreaterThanOrEqual(4)
    for (const src of dateien) {
      expect(src.startsWith('/ristorante-antonio/img/')).toBe(true)
      const datei = path.join(process.cwd(), 'public', src.replace(/^\//, ''))
      expect(fs.existsSync(datei)).toBe(true)
      expect(fs.statSync(datei).size).toBeGreaterThan(40_000)
    }
    expect(ANTONIO_FOTO_SLOTS.map((slot) => slot.label)).toEqual(expect.arrayContaining(['Gastgarten', 'Gewölbe', 'Extrazimmer']))
    expect(antonioFotoHatBild(ANTONIO_BILDER.gastgarten)).toBe(false)
    expect(antonioFotoHatBild(ANTONIO_BILDER.gewolbe)).toBe(false)
    expect(antonioFotoHatBild(ANTONIO_BILDER.extrazimmer)).toBe(false)
    expect(ANTONIO_MARKETING.every((item) => dateien.includes(item.bild))).toBe(true)
    expect(ANTONIO_FOTO_FOKUS.pizza.y).toBeGreaterThan(50)
    expect(antonioFotoPosition(ANTONIO_FOTO_FOKUS.pizza, 'pizza')).toBe('50% 64%')
  })

  it('speichert Fotos als Datei und merkt den Ausschnitt', async () => {
    const probe = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA='
    await saveAntonioFoto('pizza', probe)
    await saveAntonioFotoFokus('pizza', 40, 70)
    const stand = await loadAntonioFotoBibliothek()
    expect(stand.bilder.pizza.startsWith('blob:') || stand.bilder.pizza.startsWith('data:image/')).toBe(true)
    expect(stand.fokus.pizza).toEqual({ x: 40, y: 70 })
    expect(stand.eigen.pizza).toBe(true)
    expect(stand.bilder.hero).toBe(ANTONIO_BILDER.hero)
    await deleteAntonioFoto('pizza')
    const nachher = await loadAntonioFotoBibliothek()
    expect(nachher.bilder.pizza).toBe(ANTONIO_BILDER.pizza)
    expect(nachher.fokus.pizza).toEqual(ANTONIO_FOTO_FOKUS.pizza)
    expect(nachher.eigen.pizza).toBe(false)
    const admin = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(admin).toContain('Foto antippen')
    expect(admin).toContain('saveAntonioFotoFokus')
    expect(admin).toContain('antonioFotoPosition')
    expect(admin).toContain('Fotografieren')
    expect(admin).toContain('Bild wählen')
    expect(admin).toContain('capture="environment"')
    expect(admin).toContain('deleteAntonioFoto')
    expect(admin).toContain('fotoLoeschen')
    expect(admin).toContain('Gastgarten, Gewölbe und Extrazimmer')
    expect(admin).toContain('Noch kein Foto')
    const kunde = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioPage.tsx'), 'utf8')
    expect(kunde).toContain('antonioFotoPosition')
    expect(kunde).toContain('ANTONIO_FOTO_SLOTS')
    expect(kunde).toContain('antonioFotoHatBild')
    const galerie = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioGaleriePage.tsx'), 'utf8')
    expect(galerie).toContain('antonioFotoHatBild')
    const fotos = fs.readFileSync(path.join(process.cwd(), 'src', 'utils', 'antonioFotos.ts'), 'utf8')
    expect(fotos).toContain('createObjectURL')
    expect(fotos).toContain('blob')
    expect(fotos).toContain("FOTO_DB = 'ristorante-antonio'")
    expect(fotos).not.toContain('k2-artwork')
    expect(fotos).not.toContain('k2-artworks')
  })

  it('liefert fertige Social-Media-Beiträge aus dem Lokalstand', () => {
    const mittwoch = new Date(2026, 11, 30, 12, 0)
    const dienstag = new Date(2026, 11, 29, 18, 0)
    const ruhe = antonioSocialBeitraege(antonioStandardInhalt(), mittwoch)
    const offen = antonioSocialBeitraege(antonioStandardInhalt(), dienstag)
    expect(ruhe.map((b) => b.id)).toEqual(['heute', 'lokal', 'gericht', 'angebot', 'einladen'])
    expect(ruhe.find((b) => b.id === 'heute')?.slot).toBe('druckSocialHeute')
    expect(ruhe.find((b) => b.id === 'lokal')?.slot).toBe('druckSocialLokal')
    expect(ruhe.find((b) => b.id === 'heute')?.text).toContain('Heute Ruhetag')
    expect(offen.find((b) => b.id === 'heute')?.text).toContain('Jetzt geöffnet')
    expect(ruhe.find((b) => b.id === 'lokal')?.text).toContain('Duli und Toni führen den Betrieb seit 22 Jahren.')
    expect(ruhe.find((b) => b.id === 'lokal')?.text).toContain(ANTONIO.flyerText)
    expect(ruhe.find((b) => b.id === 'angebot')?.text).toContain('123 Speciale')
    expect(ruhe.every((b) => !b.text.includes('localhost') && !b.text.includes('http'))).toBe(true)
    expect(antonioSocialUrlSauber('')).toBe('')
    expect(antonioSocialUrlSauber('https://example.com/antonio')).toContain('https://example.com/antonio')
    expect(antonioSocialUrlSauber('javascript:alert(1)')).toBe('')
    const urlaub = antonioSocialBeitraege({
      ...antonioStandardInhalt(),
      urlaube: [{ von: '2026-12-30', bis: '2026-12-30', art: 'urlaub', text: 'Betriebsurlaub' }],
    }, mittwoch)
    expect(urlaub.find((b) => b.id === 'heute')?.text).toContain('Betriebsurlaub')
    expect(urlaub.find((b) => b.id === 'heute')?.text).not.toContain('Wir freuen uns auf Ihren Besuch.')
    const ohneAngebot = antonioSocialBeitraege({
      ...antonioStandardInhalt(),
      angebote: antonioStandardInhalt().angebote.map((a) => ({ ...a, aktiv: false })),
    }, mittwoch)
    expect(ohneAngebot.some((b) => b.id === 'angebot')).toBe(false)
    const druck = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioDruckPage.tsx'), 'utf8')
    expect(druck).toContain('antonioSocialBeitraege')
    expect(druck).toContain('Text kopieren')
    expect(druck).toContain('Bild speichern')
    expect(druck).toContain('Die App postet nicht selbst')
    expect(druck).not.toContain('antonio-overlay')
    const social = fs.readFileSync(path.join(process.cwd(), 'src', 'utils', 'antonioSocial.ts'), 'utf8')
    expect(social).toContain('execCommand')
    const admin = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(admin).toContain('>Facebook<')
    expect(admin).toContain('>Instagram<')
    const kunde = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioPage.tsx'), 'utf8')
    expect(kunde).toContain('antonioSocialUrlSauber')
    expect(kunde).not.toContain('facebook.com')
    const zeigen = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '06-ZEIGEN.md'), 'utf8')
    expect(zeigen).toContain('Text kopieren, Bild speichern')
    localStorage.removeItem(ANTONIO_INHALT_KEY)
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
    expect(gelesen.wirte).toBe('Duli und Toni führen den Betrieb seit 22 Jahren.')
    expect(gelesen.einladungText).toBe(ANTONIO.einladungText)
    expect(gelesen.flyerText).toBe(ANTONIO.flyerText)
    expect(gelesen.karte[0].gerichte[0].preis).toBe('12,50 €')
    next.urlaube = [{ von: '2026-08-01', bis: '2026-08-14', art: 'urlaub', text: 'Sommerpause' }]
    saveAntonioInhalt(next)
    expect(loadAntonioInhalt().urlaube[0].text).toBe('Sommerpause')
    expect(ANTONIO_INHALT_KEY.startsWith('k2-')).toBe(false)
    localStorage.removeItem(ANTONIO_INHALT_KEY)
  })

  it('zeigt nur gültige Aktionen, Spezialangebote und Empfehlungen', () => {
    expect(ANTONIO_ANGEBOTE_START.some((a) => a.titel.includes('Margherita') && a.preis === '11,50 €')).toBe(true)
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
    expect(pizza?.gerichte.find((g) => g.nr === '110')?.preis).toBe('11,50 €')
    expect(ANTONIO_KARTE.some((b) => b.gerichte.some((g) => g.name === 'Pizza des Hauses'))).toBe(false)
    expect(ANTONIO_KARTE.some((b) => b.titel.includes('Küchenchef'))).toBe(false)
    expect(ANTONIO_KARTE.find((b) => b.titel === 'Insalate – Salate')?.gerichte.some((g) => g.nr === '28')).toBe(false)
    expect(ANTONIO_KARTE.find((b) => b.titel === 'Zuppe – Suppen')?.gerichte.find((g) => g.nr === '30')?.preis).toBe('6,90 €')
    expect(antonioGerichtZeile({ nr: '110', name: 'Margherita', note: '', preis: '11,50 €', menge: '' })).toContain('110')
    localStorage.setItem(ANTONIO_INHALT_KEY, JSON.stringify({
      name: 'Ristorante Antonio',
      karte: [
        { titel: 'Pizza', gerichte: [{ name: 'Pizza des Hauses', note: 'Platzhalter', preis: '' }] },
        { titel: 'Pasta', gerichte: [{ name: 'Pasta des Tages', note: '', preis: '' }] },
      ],
    }))
    expect(loadAntonioInhalt().karte.find((b) => b.titel === 'Pizze')?.gerichte[0].name).toBe('Margherita')
    localStorage.setItem(ANTONIO_INHALT_KEY, JSON.stringify({
      name: 'Ristorante Antonio',
      karte: [
        { titel: 'Pizze', gerichte: [{ nr: '110', name: 'Margherita', note: 'mit Tomaten und Mozzarella', preis: '7,50 €', menge: '' }] },
      ],
      angebote: [{ id: 'empf-110', art: 'empfehlung', titel: '110 Margherita', text: '', preis: '7,50 €', von: '', bis: '', aktiv: true }],
    }))
    expect(loadAntonioInhalt().karte.find((b) => b.titel === 'Pizze')?.gerichte.find((g) => g.nr === '110')?.preis).toBe('11,50 €')
    expect(loadAntonioInhalt().angebote.find((a) => a.id === 'empf-110')?.preis).toBe('11,50 €')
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

  it('zeigt Reservierungen im Kalender und zählt Gäste, Speisen und Feedback', () => {
    saveAntonioAnfrage({
      id: 'kal-1',
      erstellt: '2026-12-30T10:00:00.000Z',
      name: 'Kalender Gast',
      telefon: '0664 111',
      tag: '2026-12-31',
      uhrzeit: '18:00',
      personen: '4',
      notiz: '',
      status: 'neu',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 2 }],
      summe: '15,00 €',
    })
    saveAntonioBestellung({
      id: 'kal-2',
      erstellt: '2026-12-30T11:00:00.000Z',
      name: 'Abhol Gast',
      telefon: '0664 222',
      tag: '2026-12-30',
      uhrzeit: '17:30',
      notiz: '',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 1 }],
      summe: '7,50 €',
      status: 'bestaetigt',
    })
    const tage = antonioKalenderMonat(2026, 11, loadAntonioAnfragen(), 3, new Date(2026, 11, 30, 12, 0))
    const silvester = tage.find((t) => t.iso === '2026-12-31')
    expect(silvester?.anzahl).toBe(1)
    expect(silvester?.wartet).toBe(1)
    expect(silvester?.personen).toBe(4)
    expect(tage.find((t) => t.iso === '2026-12-30')?.heute).toBe(true)
    expect(tage.find((t) => t.iso === '2026-12-30')?.ruhetag).toBe(true)
    expect(antonioAnfragenAmTag(loadAntonioAnfragen(), '2026-12-31')[0]?.name).toBe('Kalender Gast')
    const speisen = antonioSpeisenStatistik(loadAntonioAnfragen(), loadAntonioBestellungen())
    expect(speisen.portionen).toBe(3)
    expect(speisen.beliebt[0]).toEqual({ name: 'Margherita', anzahl: 3 })
    const kunden = antonioKundenStatistik(loadAntonioKunden(), new Date(2026, 11, 30, 12, 0))
    expect(kunden.gaeste).toBe(2)
    expect(kunden.neu30).toBe(2)
    localStorage.removeItem(ANTONIO_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
    localStorage.removeItem(ANTONIO_PROTOKOLL_KEY)
    localStorage.removeItem(ANTONIO_GAST_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_GAST_BESTELLUNG_KEY)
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
    expect(admin).not.toContain('Hinweis bei neuer Reservierung')
    expect(admin).toContain('antonio-heute-blink')
    expect(admin).toContain("eintrag.id === 'heute' && wartendHeute.length > 0")
    expect(admin).toContain('AntonioAnrufKnopf')
    expect(admin).toContain('Löschen')
    expect(admin).not.toContain('Am Mac arbeitet Georg. Bestätigen und Löschen gehen hier.')
    expect(admin).not.toContain('Wer arbeitet gerade?')
    expect(admin).toContain('antonioAdminDarfTeamTat')
    expect(admin).not.toContain('Am Mac: Duli oder Toni antippen')
    expect(admin).not.toContain('Ohne Duli oder Toni geht Löschen nicht')
    expect(admin).toContain('antonio-wer-arbeitet')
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
    expect(standard.team.map((p) => p.name)).toEqual(['Duli', 'Toni'])
    expect(ANTONIO_PAECHTER.map((p) => p.telefon)).toEqual(['0664 5576297', '0660 6650560'])
    expect(antonioHandyZiele(standard).map((z) => z.name)).toEqual(['Duli', 'Toni'])
    standard.team = [
      { id: 't1', name: 'Anna', telefon: '0664 100', admin: true, handy: false },
      { id: 't2', name: 'Luca', telefon: '0664 200', admin: true, handy: true },
      { id: 't3', name: 'Festnetz', telefon: standard.phoneDisplay, admin: true, handy: true },
    ]
    expect(antonioHandyZiele(standard).map((z) => z.name)).toEqual(['Anna', 'Luca'])
    expect(antonioHandyZiele(standard).some((z) => z.telefon === standard.phoneTel || z.telefon === standard.phoneDisplay)).toBe(false)
    const gespeichert = antonioStandardInhalt()
    gespeichert.team[0] = { ...gespeichert.team[0], telefon: '0664 1111111' }
    saveAntonioInhalt(gespeichert)
    expect(loadAntonioInhalt().team[0].telefon).toBe('0664 1111111')
    localStorage.removeItem(ANTONIO_INHALT_KEY)
    saveAntonioInhalt({ ...antonioStandardInhalt(), team: [] })
    expect(loadAntonioInhalt().team.map((p) => p.name)).toEqual(['Duli', 'Toni'])
    localStorage.removeItem(ANTONIO_INHALT_KEY)
    saveAntonioInhalt({
      ...antonioStandardInhalt(),
      team: [{ id: 't1', name: 'Anna', telefon: '0664 100', admin: true, handy: true }],
    })
    expect(loadAntonioInhalt().team.map((p) => p.name)).toEqual(['Duli', 'Toni'])
    localStorage.removeItem(ANTONIO_INHALT_KEY)
    const kunde = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioPage.tsx'), 'utf8')
    expect(kunde).toContain('Bitte den gewünschten Tag wählen.')
    expect(kunde).toContain('Bitte tragen Sie Ihre Angaben für die Tischreservierung ein.')
    expect(kunde).not.toContain('Was darf')
    expect(kunde).not.toContain('Schön, dass du')
    expect(kunde).toContain('antonio-vor-leiste')
    expect(kunde).toContain('position: fixed')
    expect(kunde).toContain('id="antonio-tisch-form"')
    expect(kunde).toContain('form="antonio-tisch-form"')
    expect(kunde).toContain('in der Leiste absenden')
    expect(kunde).not.toContain('unten absenden')
    const admin = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(admin).toContain('>Stammdaten<')
    expect(admin).toContain('>Zeiten<')
    expect(admin).toContain('>Pächter<')
    expect(admin).toContain('Duli und Toni betreiben die App')
    expect(admin).not.toContain('>Lokal<')
    expect(admin).not.toContain('Person dazu')
    expect(admin).not.toContain('>Team<')
    expect(admin).toContain('antonio-admin-warten')
    expect(admin).toContain('antonio-admin-nav')
    expect(admin).toContain("titel: 'Heute'")
    expect(admin).toContain("titel: 'Gäste'")
    expect(admin).toContain("titel: 'Lokal'")
    expect(admin).toContain("titel: 'Speisekarte'")
    expect(admin).toContain('Gerichte und Angebote')
    expect(admin).not.toContain("titel: 'Karte'")
    expect(admin.indexOf('id="admin-karte"')).toBeLessThan(admin.indexOf('id="admin-angebote"'))
    expect(admin).toContain("'#admin-angebote'")
    expect(admin).toContain('Reservierungskalender')
    expect(admin).toContain('antonio-kalender')
    expect(admin).toContain('>Zahlen<')
    expect(admin).toContain('antonioSpeisenStatistik')
    expect(admin).toContain("text: 'Reservierung und Kalender'")
    expect(admin).toContain("text: 'Bestellungen, Kunden, Feedback'")
    expect(admin).not.toContain("text: 'Reservierung und Abholung'")
    const heuteStart = admin.indexOf("{bereich === 'heute' ? (")
    const gaesteStart = admin.indexOf("{bereich === 'gaeste' ? (")
    const karteStart = admin.indexOf("{bereich === 'karte' ? (")
    expect(heuteStart).toBeGreaterThan(-1)
    expect(gaesteStart).toBeGreaterThan(heuteStart)
    expect(karteStart).toBeGreaterThan(gaesteStart)
    expect(admin.slice(heuteStart, gaesteStart)).toContain('>Tischreservierungen<')
    expect(admin.slice(heuteStart, gaesteStart)).not.toContain('>Abholbestellungen<')
    expect(admin.slice(heuteStart, gaesteStart)).not.toContain('>Protokoll<')
    expect(admin.slice(gaesteStart, karteStart)).toContain('>Abholbestellungen<')
    expect(admin.slice(gaesteStart, karteStart)).toContain('>Protokoll<')
    expect(admin.slice(gaesteStart, karteStart)).toContain("antonioDruckPfad('bestellungen', 'admin')")
    expect(admin.slice(gaesteStart, karteStart)).toContain("antonioDruckPfad('protokoll', 'admin')")
    expect(admin).toContain('Abholung wartet')
    expect(admin).toContain('wartendAbholung')
    const abholen = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAbholenPage.tsx'), 'utf8')
    expect(abholen).toContain('antonioFormularWert')
    expect(abholen).toContain('antonio-ab-fuss')
    expect(abholen).toContain('position: fixed')
    expect(abholen).toContain('form="antonio-abholen-form"')
    expect(abholen).toContain('Bestellung absenden')
    expect(abholen).not.toContain('Zur Abholung')
    expect(abholen).toContain('ANTONIO_TEXT_ABHOLEN')
    expect(abholen).not.toContain('Zum Mitnehmen')
    const tisch = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioTischPage.tsx'), 'utf8')
    expect(tisch).toContain('RISTORANTE_ANTONIO_RUECKMELDUNG')
    expect(tisch).toContain('Rückmeldung')
    expect(tisch).toContain('ANTONIO_TEXT_VORBESTELLEN')
    expect(tisch).toContain('ANTONIO_TEXT_ABHOLEN')
    expect(tisch).not.toContain('Zum Tisch Speisen vorbestellen möglich!')
    expect(tisch).not.toContain('Zum Mitnehmen')
    expect(tisch).not.toContain('antonioFormularWert')
    expect(tisch).not.toContain('Kontakt und Rückmeldung')
    const rueck = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioRueckmeldungPage.tsx'), 'utf8')
    expect(rueck).toContain('antonioFormularWert')
    expect(rueck).toContain('Kontakt und Rückmeldung')
    expect(rueck).not.toContain('Unser Angebot')
    expect(rueck).not.toContain('AntonioAngeboteListe')
    expect(rueck).toContain('AntonioAlltagZurueck')
    expect(rueck).not.toContain('Marketing-Menü')
    const zurueck = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioAlltagZurueck.tsx'), 'utf8')
    expect(zurueck).toContain('Zurück zu Admin')
    expect(zurueck).not.toContain('← Alltag')
    expect(zurueck).toContain('antonioVonAlltag')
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
    expect(antonioPaechterVonHandy('0664 5576297', antonioStandardInhalt().team)?.name).toBe('Duli')
    expect(antonioPaechterVonHandy('+43 660 6650560', antonioStandardInhalt().team)?.name).toBe('Toni')
    expect(antonioPaechterVonHandy('0664 0000000', antonioStandardInhalt().team)).toBeNull()
    expect(antonioAdminIstMac()).toBe(true)
    expect(loadAntonioAdminWer()).toBe('')
    expect(loadAntonioAdminWerFuerTat()).toBe('Georg')
    expect(antonioAdminDarfTeamTat()).toBe(true)
    setAntonioAnfrageStatus('an-protokoll', 'bestaetigt')
    expect(loadAntonioProtokoll()[0]?.aktion).toBe('bestaetigt')
    expect(loadAntonioProtokoll()[0]?.wer).toBe('Georg')
    expect(loadAntonioProtokoll()[0]?.werArt).toBe('team')
    expect(saveAntonioAdminHandy('0664 5576297')).toBe('Duli')
    expect(loadAntonioAdminWer()).toBe('Duli')
    expect(loadAntonioAdminWerFuerTat()).toBe('Georg')
    localStorage.removeItem(ANTONIO_ADMIN_HANDY_KEY)
    expect(saveAntonioAdminHandyAusQr('?handy=paechter-toni')).toBe('Toni')
    expect(loadAntonioAdminWer()).toBe('Toni')
    expect(saveAntonioAdminHandyAusQr('?handy=fremd')).toBe('')
    removeAntonioAnfrage('an-protokoll')
    expect(loadAntonioAnfragen()).toHaveLength(0)
    expect(loadAntonioProtokoll().some((e) => e.aktion === 'geloescht' && e.gastName === 'Georg' && e.wer === 'Georg')).toBe(true)
    const alterUa = navigator.userAgent
    try {
      Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' })
      localStorage.removeItem(ANTONIO_ADMIN_HANDY_KEY)
      localStorage.removeItem(ANTONIO_ADMIN_WER_KEY)
      expect(antonioAdminIstMac()).toBe(false)
      expect(antonioAdminDarfTeamTat()).toBe(false)
      expect(saveAntonioAdminHandy('0664 5576297')).toBe('Duli')
      expect(loadAntonioAdminWerFuerTat()).toBe('Duli')
    } finally {
      Object.defineProperty(navigator, 'userAgent', { configurable: true, value: alterUa })
    }
    saveAntonioAnfrage({
      id: 'an-thomas-probe',
      erstellt: '2026-12-30T15:47:11.196Z',
      name: 'Thomas Probe',
      telefon: '06631046337',
      tag: '2026-12-31',
      uhrzeit: '18:30',
      personen: '2',
      notiz: '',
      status: 'neu',
    })
    saveAntonioAnfrage({
      id: 'an-georg-bleibt',
      erstellt: '2026-12-29T17:38:30.745Z',
      name: 'georg',
      telefon: '06641046337',
      tag: '2026-12-31',
      uhrzeit: '12:30',
      personen: '2',
      notiz: '',
      status: 'bestaetigt',
    })
    removeAntonioAnfrage('an-thomas-probe')
    const nachLaden = loadAntonioAnfragen()
    expect(nachLaden.some((a) => a.id === 'an-thomas-probe')).toBe(false)
    expect(nachLaden.some((a) => a.name === 'Thomas Probe')).toBe(false)
    expect(nachLaden).toHaveLength(1)
    expect(nachLaden[0]?.name).toBe('georg')
    expect(nachLaden[0]?.telefon).toBe('06641046337')
    expect(nachLaden[0]?.uhrzeit).toBe('12:30')
    expect(nachLaden[0]?.tag).toBe('2026-12-31')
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
    expect(admin).not.toContain('Wer arbeitet gerade?')
    expect(admin).toContain('Nummer dieses Handys')
    expect(admin).toContain('Dieses Handy merken')
    expect(admin).toContain('saveAntonioAdminHandy')
    expect(admin).toContain('saveAntonioAdminHandyAusQr')
    expect(admin).toContain('antonioAlltagBegruessung')
    expect(admin).toContain('antonio-admin-gruss')
    expect(antonioTagesgruss(8)).toBe('Guten Morgen')
    expect(antonioTagesgruss(15)).toBe('Guten Tag')
    expect(antonioTagesgruss(20)).toBe('Guten Abend')
    expect(antonioAlltagBegruessung({ name: '' })).toBeNull()
    expect(antonioAlltagBegruessung({ name: 'Duli', stunde: 15 })).toEqual({
      titel: 'Guten Tag, Duli.',
      satz: '',
    })
    expect(antonioAlltagBegruessung({ name: 'Georg', stunde: 12 })).toEqual({
      titel: 'Guten Tag, Georg.',
      satz: '',
    })
    expect(antonioAlltagBegruessung({ name: 'Toni', stunde: 8, ruhetag: true })).toEqual({
      titel: 'Guten Morgen, Toni.',
      satz: '',
    })
    expect(admin).toContain("antonioAdminIstMac() ? 'Georg' : ''")
    expect(admin).not.toContain('Nummer, Name, Text und Preis in einer Zeile.')
    const einstieg = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '01-EINSTIEG.md'), 'utf8')
    expect(einstieg).toContain('Guten Tag, Duli')
    expect(einstieg).toContain('Am Mac arbeitet Georg. Dort gehen Bestätigen und Löschen.')
    expect(admin).toContain('QR für')
    const handy = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'handy.html'), 'utf8')
    expect(handy).toContain('qr-handy-duli.png')
    expect(handy).toContain('qr-handy-toni.png')
    expect(handy).toContain('Zum Home-Bildschirm')
    expect(handy).toContain('Für Georg: unterwegs')
    expect(handy).toContain('qr-handy-georg-admin-online.png')
    expect(handy).toContain('qr-handy-georg-zeigen-online.png')
    expect(handy).toContain('Für Georg: unterwegs')
    expect(handy).not.toContain('Zu Hause')
    expect(admin).not.toContain('Für Georg: auf Handy und iPad legen')
    expect(admin).not.toContain('Mitnehmen Alltag')
    expect(admin).not.toContain('Mitnehmen zeigen')
    expect(admin).not.toContain('Seite Aufs Handy')
    expect(admin).not.toContain('Anleitung Aufs Handy')
    expect(admin).not.toContain('Ein Einstieg für den Alltag')
    expect(admin).toContain('const einrichtungZeigen = antonioAdminIstMac()')
    expect(admin).toContain('einrichtungZeigen && paechterQr[person.id]')
    expect(admin).toContain('antonio-admin-kopf')
    expect(admin).toContain('position: fixed; top: 0; left: 0; right: 0')
    expect(admin).toContain('safe-area-inset-top')
    expect(admin).toContain('window.scrollTo(0, 0)')
    expect(admin).toContain('ResizeObserver')
    const adminTor = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioAdminTor.tsx'), 'utf8')
    expect(adminTor).toContain('safe-area-inset-top')
    expect(admin).not.toContain('antonioGeorgMitnehmenAdminQrUrl')
    expect(admin).not.toContain('antonioOeffentlicheAppBereit')
    expect(admin).not.toContain('Zu Hause: QR Alltag')
    expect(admin).not.toContain('ANTONIO_HANDY_SEITE')
    expect(handy).toContain('art=handbuch')
    expect(handy).toContain('gemeinsamen Stand')
    expect(admin).not.toContain('Bitte wählen')
    expect(admin).toContain('>Protokoll<')
    expect(admin).toContain('>Abholbestellungen<')
    expect(admin).toContain('Drucken / PDF')
    const heuteKapitel = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '02-HEUTE.md'), 'utf8')
    expect(heuteKapitel).toContain('Abholung wartet')
    expect(heuteKapitel).not.toContain('## Protokoll')
    const gaesteKapitel = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '03-GAESTE.md'), 'utf8')
    expect(gaesteKapitel).toContain('## Abholbestellungen')
    expect(gaesteKapitel).toContain('## Protokoll')
    expect(gaesteKapitel).toContain('Stammgast')
    expect(gaesteKapitel).toContain('Dankeschön an den Gast')
    expect(heuteKapitel).toContain('Dankeschön an den Gast')
    expect(heuteKapitel).toContain('Am Mac arbeitet Georg. Bestätigen und Löschen gehen dort.')
    expect(admin).toContain("antonioDruckPfad('reservierungen', 'admin')")
    expect(admin).toContain("antonioDruckPfad('bestellungen', 'admin')")
    expect(admin).toContain("antonioDruckPfad('kunden', 'admin')")
    expect(admin).toContain("antonioDruckPfad('feedback', 'admin')")
    expect(admin).toContain("antonioDruckPfad('protokoll', 'admin')")
    expect(admin).toContain("antonioDruckPfad('handbuch', 'admin')")
    expect(admin).toContain('Bedienerhandbuch')
    expect(admin).toContain("antonioDruckPfad('handbuch', 'admin')")
    expect(admin).not.toContain('ANTONIO_DRUCK_KARTEN')
    expect(admin).not.toContain('Einladungskarte · Drucken / PDF')
    expect(admin).toContain("antonioDruckPfad('speisekarte', 'admin')")
    const druck = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioDruckPage.tsx'), 'utf8')
    expect(druck).toContain('safe-area-inset-top')
    expect(druck).toContain('Drucken / PDF')
    expect(druck).toContain("art === 'reservierungen'")
    expect(druck).toContain("art === 'bestellungen'")
    expect(druck).toContain("art === 'kunden'")
    expect(druck).toContain("art === 'feedback'")
    expect(druck).toContain("art === 'protokoll'")
    expect(druck).toContain("art === 'lizenz'")
    expect(druck).toContain("art === 'handbuch'")
    expect(druck).toContain('seitenfuss')
    expect(druck).toContain("art === 'speisekarte'")
    expect(druck).toContain("art === 'einladung'")
    expect(druck).toContain("art === 'tischkarte'")
    expect(druck).toContain('AntonioKundenQr')
    expect(druck).toContain('antonioKundenQrBild')
    expect(druck).toContain('Muster: Speisekarte')
    expect(druck).toContain('Muster: Einladungskarte')
    expect(druck).toContain('Muster: Flyer')
    expect(druck).toContain('Muster: Tischkarte')
    expect(druck).toContain('Muster: Social Media')
    expect(druck).toContain('Musterseite: Speisekarte und Angebote')
    const stuecke = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioDruckStuecke.tsx'), 'utf8')
    expect(stuecke).toContain('inhalt.wirte')
    expect(stuecke).toContain('inhalt.einladungText')
    expect(stuecke).toContain('inhalt.flyerText')
    expect(stuecke).toContain('bilder.druckEinladung')
    expect(stuecke).toContain('bilder.druckFlyer')
    expect(stuecke).toContain('bilder.druckSpeisekarte')
    expect(stuecke).toContain('bilder.druckTischkarte')
    expect(stuecke).toContain('inhalt.tischkarteText')
    expect(stuecke).toContain('AntonioAngeboteListe')
    expect(stuecke).toContain('AntonioSpeisekarteListe')
    expect(druck).not.toContain('RISTORANTE_ANTONIO_TISCH')
    expect(druck).not.toContain('QR zur Tischseite')
    expect(ANTONIO_KUNDEN_QR_TEXT).toContain('Kundenseite')
    const social = fs.readFileSync(path.join(process.cwd(), 'src', 'utils', 'antonioSocial.ts'), 'utf8')
    expect(social).toContain('qrAufBild')
    expect(social).toContain('inhalt.flyerText')
    const speisekarte = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioSpeisekartePage.tsx'), 'utf8')
    expect(speisekarte).toContain("antonioDruckPfad('speisekarte', vonAlltag ? 'admin' : 'gast')")
    expect(speisekarte).not.toContain('Marketing-Menü')
    expect(speisekarte).not.toContain('Alltag · Ristorante Antonio')
    expect(druck).toContain('Zurück zu Admin')
    expect(druck).not.toContain('← Alltag')
    expect(druck).toContain('← Kundenseite')
    expect(druck).toContain('← Speisekarte')
    expect(druck).not.toContain('Marketing-Menü')
    const gastSeite = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioPage.tsx'), 'utf8')
    expect(gastSeite).not.toContain('Bedienerhandbuch')
    expect(gastSeite).not.toContain('handbuch')
    expect(gastSeite).not.toContain('Anleitung Aufs Handy')
    expect(gastSeite).not.toContain('antonioAlltagBegruessung')
    expect(gastSeite).not.toContain('Guten Tag, Duli')
    const index = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '00-INDEX.md'), 'utf8')
    expect(index).toContain('Inhaltsverzeichnis – Kurzanleitung')
    expect(index).toContain('1. [Einstieg](01-EINSTIEG.md)')
    expect(index).toContain('2. [Aufs Handy](07-HANDY.md)')
    expect(index).toContain('Muster der Drucksorten')
    expect(index).toContain('Musterseite Speisekarte und Angebote')
    const handyKapitel = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '07-HANDY.md'), 'utf8')
    expect(handyKapitel).toContain('Zum Home-Bildschirm')
    expect(handyKapitel).toContain('Für Georg: auf Handy und iPad legen')
    expect(handyKapitel).toContain('QR zum Mitnehmen')
    expect(handyKapitel).not.toContain('Zu Hause')
    expect(handyKapitel).toContain('QR Duli')
    expect(handyKapitel).toContain('QR Toni')
    expect(handyKapitel).toContain('echte Karte vor Ihnen liegt')
    expect(handyKapitel).toContain('Gastgarten, Gewölbe und Extrazimmer')
    expect(handyKapitel).toContain('nur eintragen, wenn die Seite wirklich besteht')
    expect(handyKapitel).toContain('gemeinsamen Stand')
    expect(handyKapitel).toContain('Kundenseite bleibt zu')
    expect(handyKapitel).toContain('Alltag-Schlüssel')
    expect(handyKapitel).toContain('Noch nicht geöffnet')
    expect(handyKapitel).toContain('Mac muss nicht mehr laufen')
    expect(handyKapitel).toContain('Reservierung, Bestellung, Kunden und Protokoll')
    expect(einstieg).toContain('Aufs Handy')
    const karteKapitel = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '05-KARTE.md'), 'utf8')
    expect(karteKapitel).toContain('Musterseite Speisekarte und Angebote')
    const zeigenKapitel = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '06-ZEIGEN.md'), 'utf8')
    expect(zeigenKapitel).toContain('Muster der Drucksorten')
    expect(zeigenKapitel).toContain('Bei Google gefunden werden')
    expect(index).toContain('8. [Bei Google gefunden werden](08-GOOGLE.md)')
    const googleKapitel = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '08-GOOGLE.md'), 'utf8')
    expect(googleKapitel).toContain('Ristorante Antonio')
    expect(googleKapitel).toContain('Schlossergasse 1a')
    expect(googleKapitel).toContain('07272 20656')
    expect(googleKapitel).toContain('Mittwoch Ruhetag')
    expect(googleKapitel).toContain('nur echte Aufnahmen')
    expect(googleKapitel).toContain('keinen Website-Link')
    expect(googleKapitel).toContain('/antonio')
    expect(googleKapitel).not.toContain('https://')
    expect(googleKapitel).not.toContain('APf')
    expect(index).toContain('9. [Vertrag zur Benützung](09-VERTRAG.md)')
    const vertragKapitel = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', '09-VERTRAG.md'), 'utf8')
    expect(vertragKapitel).toContain('KGM Immobilien GmbH')
    expect(vertragKapitel).toContain('Georg Kreinecker')
    expect(vertragKapitel).toContain('Lizenzrechte für die KGM')
    expect(vertragKapitel).toContain('Schlossergasse 1a')
    expect(vertragKapitel).toContain('4070 Eferding')
    expect(vertragKapitel).toContain('Duli, Pächter')
    expect(vertragKapitel).toContain('Toni, Pächter')
    expect(vertragKapitel).toContain('07272 20656')
    expect(vertragKapitel).toContain('2 %')
    expect(vertragKapitel).toContain('10 Cent')
    expect(vertragKapitel).toContain('bestätigten Tisch ohne Bestellung')
    expect(vertragKapitel).toContain('Kundenseite bleibt zu')
    expect(vertragKapitel).toContain('Google-Unternehmensprofil')
    expect(vertragKapitel).toContain('Wechselt der Pächter')
    expect(vertragKapitel).toContain('keine Inhaber der Lizenz')
    expect(vertragKapitel).not.toContain('Inhaber ist Georg')
    expect(vertragKapitel).not.toContain('https://')
    expect(vertragKapitel).not.toContain('k2-')
    expect(ANTONIO_HANDBUCH_KAPITEL.some((k) => k.datei === '09-VERTRAG.md')).toBe(true)
    expect(ANTONIO_VERTRAG_DATEI).toBe('09-VERTRAG.md')
    for (const kapitel of ANTONIO_HANDBUCH_KAPITEL) {
      expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio-handbuch', kapitel.datei))).toBe(true)
    }
    const html = antonioHandbuchHtml('# Einstieg\n\nDen eigenen QR scannen.\n\n- Bestätigen\n\n¹ Hinweis.\n\n[SEITENUMBRUCH]')
    expect(html).toContain('<h1>Einstieg</h1>')
    expect(html).toContain('<li>Bestätigen</li>')
    expect(html).toContain('<sup>¹</sup>')
    expect(html).toContain('antonio-seitenumbruch')
    expect(html).not.toContain('01-EINSTIEG.md')
    localStorage.removeItem(ANTONIO_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_PROTOKOLL_KEY)
    localStorage.removeItem(ANTONIO_ADMIN_WER_KEY)
    localStorage.removeItem(ANTONIO_ADMIN_HANDY_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
    localStorage.removeItem(ANTONIO_GAST_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_GAST_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_GAST_TELEFON_KEY)
  })

  it('erkennt Stammgast ab dem zweiten Besuch und merkt die Nummer auf diesem Gerät', () => {
    expect(antonioGastTelefonAufDiesemGeraet()).toBe('')
    expect(antonioStammgastGruss(antonioGastStandAufDiesemGeraet())).toBe('')
    saveAntonioAnfrage({
      id: 'stamm-1',
      erstellt: '2026-12-28T18:00:00.000Z',
      name: 'Probe Stamm',
      telefon: '0664 555666',
      tag: '2026-12-29',
      uhrzeit: '18:30',
      personen: '2',
      notiz: '',
      status: 'neu',
    })
    expect(antonioGastTelefonAufDiesemGeraet()).toBe('0664 555666')
    const nachEins = loadAntonioKunden()[0]
    expect(antonioKundeBesuche(nachEins)).toBe(1)
    expect(antonioIstStammgast(nachEins)).toBe(false)
    expect(antonioStammgastGruss(antonioKundeStand(nachEins))).toBe('')
    setAntonioAnfrageStatus('stamm-1', 'bestaetigt')
    expect(antonioKundeBesuche(loadAntonioKunden()[0])).toBe(1)
    expect(antonioIstStammgast(loadAntonioKunden()[0])).toBe(false)
    saveAntonioBestellung({
      id: 'stamm-2',
      erstellt: '2026-12-30T12:00:00.000Z',
      name: 'Probe Stamm',
      telefon: '0664 555666',
      tag: '2026-12-30',
      uhrzeit: '17:30',
      notiz: '',
      zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 2 }],
      summe: '15,00 €',
      status: 'neu',
    })
    const kunde = loadAntonioKunden()[0]
    expect(antonioKundeBesuche(kunde)).toBe(2)
    expect(antonioIstStammgast(kunde)).toBe(true)
    expect(antonioKundenStatistik(loadAntonioKunden()).stamm).toBe(1)
    const stand = antonioGastStandAufDiesemGeraet()
    expect(stand.stammgast).toBe(true)
    expect(antonioStammgastGruss(stand)).toBe('Schön, Sie wieder bei uns zu haben.')
    expect(stand.letzteAktion?.art).toBe('bestellung')
    expect(antonioWiederKnopf(stand)).toBe('Wieder etwas zum Mitnehmen?')
    expect(antonioWiederSatz(stand)).toContain('Margherita')
    expect(stand.letzterBesuch).toBe('2026-12-30')
    antonioGastAnfrageZuruecksetzen()
    antonioGastBestellungZuruecksetzen()
    expect(antonioGastTelefonAufDiesemGeraet()).toBe('0664 555666')
    expect(antonioGastStandAufDiesemGeraet().stammgast).toBe(true)
    expect(ANTONIO_GAST_TELEFON_KEY.startsWith('k2-')).toBe(false)
    expect(antonioIstHandyNummer('0664 555666', '07272 20656')).toBe(true)
    expect(antonioIstHandyNummer('07272 20656', '07272 20656')).toBe(false)
    expect(antonioDankeschoenText('Probe Stamm', 'Ristorante Antonio')).toContain('Vielen Dank für Ihren Besuch')
    expect(antonioDankeschoenText('Probe Stamm', 'Ristorante Antonio')).toContain('Sie')
    localStorage.removeItem(ANTONIO_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_KUNDEN_KEY)
    localStorage.removeItem(ANTONIO_PROTOKOLL_KEY)
    localStorage.removeItem(ANTONIO_GAST_ANFRAGE_KEY)
    localStorage.removeItem(ANTONIO_GAST_BESTELLUNG_KEY)
    localStorage.removeItem(ANTONIO_GAST_TELEFON_KEY)
  })

  it('teilt Speisekarte und Foto über den gemeinsamen Stand mit einem anderen Gerät', async () => {
    const probe = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA='
    const next = {
      ...antonioStandardInhalt(),
      name: 'Ristorante Antonio',
      tagline: 'Probe gemeinsamer Stand',
      karte: antonioStandardInhalt().karte.map((block, i) => (
        i === 0
          ? { ...block, gerichte: block.gerichte.map((g, gi) => (gi === 0 ? { ...g, name: 'Probe-Pizza-Stand' } : g)) }
          : block
      )),
    }
    saveAntonioInhalt(next)
    await saveAntonioFoto('pizza', probe)
    await saveAntonioFotoFokus('pizza', 33, 66)
    const paket = await baueAntonioStandPaket()
    expect(paket.inhalt.tagline).toBe('Probe gemeinsamer Stand')
    expect(paket.fotos.pizza?.dataUrl?.startsWith('data:image/')).toBe(true)

    localStorage.removeItem(ANTONIO_INHALT_KEY)
    localStorage.removeItem('ristorante-antonio-foto-geloescht')
    localStorage.removeItem('ristorante-antonio-stand-zeit')
    await deleteAntonioFoto('pizza')
    expect(loadAntonioInhalt().tagline).not.toBe('Probe gemeinsamer Stand')

    const ok = await wendeAntonioStandPaketAn(paket)
    expect(ok).toBe(true)
    expect(loadAntonioInhalt().tagline).toBe('Probe gemeinsamer Stand')
    expect(loadAntonioInhalt().karte[0].gerichte[0].name).toBe('Probe-Pizza-Stand')
    const stand = await loadAntonioFotoBibliothek()
    expect(stand.eigen.pizza).toBe(true)
    expect(stand.fokus.pizza).toEqual({ x: 33, y: 66 })

    const leerOk = await wendeAntonioStandPaketAn({ version: 1, updatedAt: '', inhalt: {}, fotos: {} })
    expect(leerOk).toBe(false)
    expect(loadAntonioInhalt().tagline).toBe('Probe gemeinsamer Stand')
    expect((await loadAntonioFotoBibliothek()).eigen.pizza).toBe(true)

    localStorage.removeItem(ANTONIO_INHALT_KEY)
    await deleteAntonioFoto('pizza')
    localStorage.removeItem('ristorante-antonio-foto-geloescht')
    localStorage.removeItem('ristorante-antonio-stand-zeit')
    expect(ANTONIO_INHALT_KEY.startsWith('k2-')).toBe(false)
  })

  it('schließt die Kundenseite öffentlich, lässt Alltag und lokalen Entwurf offen', () => {
    expect(antonioKundenseiteDarfZeigen('', 'localhost')).toBe(true)
    expect(antonioKundenseiteDarfZeigen('', '192.168.0.31')).toBe(true)
    expect(antonioKundenseiteDarfZeigen('', 'k2-galerie.vercel.app')).toBe(false)
    expect(antonioKundenseiteDarfZeigen('?von=admin', 'k2-galerie.vercel.app')).toBe(true)
    expect(antonioGastQrDarfZeigen('k2-galerie.vercel.app')).toBe(false)
    expect(antonioGastQrDarfZeigen('192.168.0.31')).toBe(true)
    expect(antonioHandyQrBasis('k2-galerie.vercel.app', 'https://k2-galerie.vercel.app')).toBe(ANTONIO_OEFFENTLICHE_BASIS)
    expect(antonioHandyQrBasis('localhost', 'http://localhost:5177', '5177')).toBe('http://192.168.0.31:5177')
    expect(antonioPaechterQrUrl('paechter-duli', ANTONIO_OEFFENTLICHE_BASIS)).toBe(
      'https://k2-galerie.vercel.app/projects/ristorante-antonio/admin?handy=paechter-duli',
    )
    expect(antonioPaechterQrUrl('paechter-duli', ANTONIO_OEFFENTLICHE_BASIS)).not.toContain('192.168.0.31')
    expect(antonioGeorgAdminQrUrl('http://192.168.0.31:5177')).toBe(
      'http://192.168.0.31:5177/projects/ristorante-antonio/admin',
    )
    expect(antonioGeorgZeigenQrUrl('http://192.168.0.31:5177')).toBe('http://192.168.0.31:5177/antonio?von=admin')
    expect(antonioGeorgMitnehmenAdminQrUrl()).toBe(
      'https://k2-galerie.vercel.app/projects/ristorante-antonio/admin',
    )
    expect(antonioGeorgMitnehmenZeigenQrUrl()).toBe('https://k2-galerie.vercel.app/antonio?von=admin')
    expect(antonioGeorgMitnehmenAdminQrUrl()).not.toContain('192.168.0.31')
    expect(antonioGeorgMitnehmenZeigenQrUrl()).toContain('/antonio?von=admin')
    expect(antonioGeorgMitnehmenAdminQrUrl()).toContain('/projects/ristorante-antonio/admin')
    expect(typeof antonioOeffentlicheAppBereit).toBe('function')
    expect(antonioKundenseiteDarfZeigen('?von=admin', 'k2-galerie.vercel.app')).toBe(true)
    const tor = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioGastTor.tsx'), 'utf8')
    expect(tor).toContain('Noch nicht geöffnet')
    expect(tor).toContain('antonioKundenseiteDarfZeigen')
    const handy = fs.readFileSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'handy.html'), 'utf8')
    expect(handy).toContain('qr-handy-duli-online.png')
    expect(handy).toContain('qr-handy-toni-online.png')
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'qr-handy-duli-online.png'))).toBe(true)
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'qr-handy-toni-online.png'))).toBe(true)
    expect(handy).toContain('qr-handy-georg-admin-online.png')
    expect(handy).toContain('qr-handy-georg-zeigen-online.png')
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'qr-handy-georg-admin-online.png'))).toBe(true)
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'ristorante-antonio', 'qr-handy-georg-zeigen-online.png'))).toBe(true)
    expect(handy).toContain('Noch nicht scannen')
    expect(handy).toContain('/api/antonio-stand')
    expect(handy).not.toContain('href="https://k2-galerie.vercel.app')
  })

  it('schützt Schreiben online, lässt Lesen für die Kundenseite und den ersten Handy-Stand nicht den leeren Blob füllen', () => {
    expect(antonioStandBrauchtSchutz('localhost')).toBe(false)
    expect(antonioStandBrauchtSchutz('192.168.0.31')).toBe(false)
    expect(antonioStandBrauchtSchutz('k2-galerie.vercel.app')).toBe(true)
    expect(antonioStandSchutzOk({}, { ANTONIO_STAND_SCHLUESSEL: 'alltag-probe' })).toBe(false)
    expect(antonioStandSchutzOk({ 'x-antonio-schluessel': 'falsch' }, { ANTONIO_STAND_SCHLUESSEL: 'alltag-probe' })).toBe(false)
    expect(antonioStandSchutzOk({ 'X-Antonio-Schluessel': 'alltag-probe' }, { ANTONIO_STAND_SCHLUESSEL: 'alltag-probe' })).toBe(true)
    expect(antonioStandSchutzOk({ 'x-antonio-schluessel': 'alltag-probe' }, {})).toBe(false)
    expect(antonioStandDarfErstesSchreiben(null, false)).toBe(false)
    expect(antonioStandDarfErstesSchreiben(null, true)).toBe(true)
    expect(antonioStandDarfErstesSchreiben({ inhalt: { name: 'Ristorante Antonio', karte: [1, 2] } }, false)).toBe(true)
    const api = fs.readFileSync(path.join(process.cwd(), 'api', 'antonio-stand.js'), 'utf8')
    expect(api).toContain('antonioStandSchutzOk')
    expect(api).toContain('antonioStandDarfErstesSchreiben')
    expect(api).toContain('cacheControlMaxAge: 60')
    expect(api).toContain("cache: 'no-store'")
    const getBlock = api.slice(api.indexOf("if (req.method === 'GET')"), api.indexOf("if (!antonioStandSchutzOk(req.headers))"))
    expect(getBlock).toContain("req.method === 'GET'")
    expect(getBlock).toContain('pruefen=1')
    expect(api).toContain('pruefen=1')
    expect(api).toContain('antonioStandPaketOhneKonto')
    expect(api).toContain('leseAntonioStandMitFallback')
    expect(api).toContain('X-Antonio-Stand-Quelle')
    const standClient = fs.readFileSync(path.join(process.cwd(), 'src', 'utils', 'antonioStand.ts'), 'utf8')
    expect(standClient).toContain("server.quelle !== 'blob'")
    const ohneKonto = antonioStandPaketOhneKonto({
      version: 1,
      updatedAt: '2026-12-31T00:00:00.000Z',
      inhalt: { name: 'Ristorante Antonio', karte: [{ titel: 'Pizza', gerichte: [] }], lizenzIban: 'AT00TEST', lizenzKontoinhaber: 'Georg', lizenzBic: 'TESTBIC' },
      fotos: {},
    })
    expect(ohneKonto.inhalt.lizenzIban).toBeUndefined()
    expect(ohneKonto.inhalt.lizenzKontoinhaber).toBeUndefined()
    expect(ohneKonto.inhalt.name).toBe('Ristorante Antonio')
    const stand = fs.readFileSync(path.join(process.cwd(), 'src', 'utils', 'antonioStand.ts'), 'utf8')
    expect(stand).toContain('bringeAntonioStandHoch')
    expect(stand).toContain('serverGewinnt')
    expect(stand).not.toContain('return await sendeAntonioStand()')
    const inhaltHook = fs.readFileSync(path.join(process.cwd(), 'src', 'hooks', 'useAntonioInhalt.ts'), 'utf8')
    expect(inhaltHook).toContain('serverGewinnt: true')
    const vite = fs.readFileSync(path.join(process.cwd(), 'vite.config.ts'), 'utf8')
    expect(vite).toContain('ANTONIO_STAND_SCHLUESSEL')
    expect(vite).toContain('https://k2-galerie.vercel.app/api/antonio-stand')
    const adminTor = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioAdminTor.tsx'), 'utf8')
    expect(adminTor).toContain('Alltag-Schlüssel')
    expect(adminTor).toContain('pruefen=1')
    expect(adminTor).not.toContain('k2-admin')
    const schutz = fs.readFileSync(path.join(process.cwd(), 'src', 'utils', 'antonioAdminSchutz.ts'), 'utf8')
    expect(schutz).toContain('localStorage.setItem(ANTONIO_ADMIN_SCHLUESSEL_KEY')
  })

  it('rechnet die Benützungsgebühr nur aus bestätigten Vorgängen und druckt die Rechnung', () => {
    expect(antonioSummeEuro('80,00 €')).toBe(80)
    const stand = antonioLizenzMonatRechnung(
      '2026-12',
      [
        {
          id: 'a1',
          erstellt: '2026-12-02T10:00:00.000Z',
          name: 'Wartet',
          telefon: '0664 1',
          tag: '2026-12-10',
          uhrzeit: '18:00',
          personen: '4',
          notiz: '',
          status: 'neu',
          zeilen: [],
          summe: '',
        },
        {
          id: 'a2',
          erstellt: '2026-12-02T10:00:00.000Z',
          name: 'Ohne Essen',
          telefon: '0664 2',
          tag: '2026-12-11',
          uhrzeit: '19:00',
          personen: '4',
          notiz: '',
          status: 'bestaetigt',
          zeilen: [],
          summe: '',
        },
        {
          id: 'a3',
          erstellt: '2026-12-02T10:00:00.000Z',
          name: 'Mit Essen',
          telefon: '0664 3',
          tag: '2026-12-12',
          uhrzeit: '19:30',
          personen: '2',
          notiz: '',
          status: 'bestaetigt',
          zeilen: [{ nr: '110', name: 'Margherita', preis: '7,50 €', anzahl: 8 }],
          summe: '60,00 €',
        },
      ],
      [
        {
          id: 'b1',
          erstellt: '2026-12-02T10:00:00.000Z',
          name: 'Abholung',
          telefon: '0664 4',
          tag: '2026-12-13',
          uhrzeit: '17:00',
          notiz: '',
          zeilen: [{ nr: '1', name: 'Pizza', preis: '10,00 €', anzahl: 8 }],
          summe: '80,00 €',
          status: 'bestaetigt',
        },
        {
          id: 'b2',
          erstellt: '2026-12-02T10:00:00.000Z',
          name: 'Noch offen',
          telefon: '0664 5',
          tag: '2026-12-14',
          uhrzeit: '17:30',
          notiz: '',
          zeilen: [{ nr: '1', name: 'Pizza', preis: '10,00 €', anzahl: 2 }],
          summe: '20,00 €',
          status: 'neu',
        },
      ],
    )
    expect(stand.zeilen).toHaveLength(3)
    expect(stand.bestellSummeEuro).toBe(140)
    expect(ANTONIO_LIZENZ_BESTELL_SATZ).toBe(0.02)
    expect(ANTONIO_LIZENZ_PLATZ_EURO).toBe(0.1)
    expect(antonioLizenzBestellSatzText()).toBe('2 %')
    expect(antonioLizenzPlatzSatzText()).toBe('10 Cent')
    expect(stand.bestellGebuehrEuro).toBe(2.8)
    expect(stand.plaetze).toBe(4)
    expect(stand.platzGebuehrEuro).toBe(0.4)
    expect(stand.gesamtEuro).toBe(3.2)
    expect(ANTONIO_LIZENZ_AUSSTELLER_NAME).toBe('Georg Kreinecker')
    expect(antonioLizenzRechnungNr('2026-12')).toBe('RE-ANT-2026-12')
    expect(antonioLizenzRechnungDatum('2026-12')).toBe('31.12.2026')
    const admin = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(admin).toContain('Benützungsgebühr')
    expect(admin).toContain('antonioLizenzBestellSatzText')
    expect(admin).toContain('antonioLizenzPlatzSatzText')
    expect(admin).toContain('antonioLizenzDruckPfad')
    expect(admin).not.toContain('5 % auf Bestellung')
    expect(admin).not.toContain('1 € pro Platz')
    expect(admin).toContain('lizenzIban')
    const druck = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioDruckPage.tsx'), 'utf8')
    expect(druck).toContain('>Rechnung<')
    expect(druck).toContain('Rechnungsempfänger')
    expect(druck).toContain('ANTONIO_LIZENZ_AUSSTELLER_NAME')
    expect(druck).toContain('Gesamtbetrag:')
    expect(druck).toContain('Zahlung per Überweisung')
    expect(druck).toContain("von === 'admin'")
    expect(druck).toContain('Diese Rechnung ist nur im Alltag.')
    expect(druck).toContain('antonioLizenzBestellSatzText')
    expect(druck).toContain('antonioLizenzPlatzSatzText')
    expect(druck).not.toContain('5 % auf bestätigte Bestellungen')
    expect(druck).not.toContain('1 € pro Reservierungsplatz')
    expect(admin).toContain('Rechnung drucken / PDF')
    saveAntonioInhalt({ ...antonioStandardInhalt(), lizenzIban: 'AT00LOKAL', lizenzKontoinhaber: 'Lokal' })
    const ohneKontoInhalt = { ...antonioStandardInhalt(), tagline: 'Ohne Konto vom Server' }
    delete (ohneKontoInhalt as { lizenzIban?: string }).lizenzIban
    delete (ohneKontoInhalt as { lizenzKontoinhaber?: string }).lizenzKontoinhaber
    delete (ohneKontoInhalt as { lizenzBic?: string }).lizenzBic
    expect(applyAntonioInhaltLokal(ohneKontoInhalt)).toBe(true)
    expect(loadAntonioInhalt().lizenzIban).toBe('AT00LOKAL')
    expect(loadAntonioInhalt().lizenzKontoinhaber).toBe('Lokal')
    expect(loadAntonioInhalt().tagline).toBe('Ohne Konto vom Server')
  })

  it('Handy-Menüführung: Bereiche wischen, Alltag in einer Zeile', () => {
    expect(antonioKarteSprungName('Gnocchi – hausgemachte Kartoffelnockerl')).toBe('Gnocchi')
    expect(antonioKarteSprungName('Spaghetti')).toBe('Spaghetti')
    const sprung = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioKarteSprung.tsx'), 'utf8')
    expect(sprung).toContain('flex-wrap: nowrap')
    expect(sprung).toContain('overflow-x: auto')
    expect(sprung).toContain('antonio-karte-sprung-huelle')
    expect(sprung).toContain('antonioKarteSprungName')
    const liste = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioSpeisekarteListe.tsx'), 'utf8')
    expect(liste).toContain('AntonioKarteSprung')
    expect(liste).toContain('antonio-karte-sprung-huelle')
    expect(liste).toContain('position: sticky')
    const abholen = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAbholenPage.tsx'), 'utf8')
    expect(abholen).toContain('AntonioBestellKarte')
    expect(abholen).not.toContain('antonio-ab-sprung')
    const kunde = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioPage.tsx'), 'utf8')
    expect(kunde).toContain('AntonioBestellKarte')
    expect(kunde).not.toContain('antonio-vor-sprung')
    const bestell = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AntonioBestellKarte.tsx'), 'utf8')
    expect(bestell).toContain('AntonioKarteSprung')
    expect(bestell).toContain('antonio-bestell-blaettern')
    expect(bestell).toContain('onWahl')
    expect(antonioKarteGruppeKlemmen(-1, 16)).toBe(0)
    expect(antonioKarteGruppeKlemmen(3, 16)).toBe(3)
    expect(antonioKarteGruppeKlemmen(20, 16)).toBe(15)
    const admin = fs.readFileSync(path.join(process.cwd(), 'src', 'pages', 'RistoranteAntonioAdminPage.tsx'), 'utf8')
    expect(admin).toContain('AntonioKarteSprung')
    expect(admin).toContain('repeat(5, minmax(0, 1fr))')
    expect(admin).toContain('antonio-admin-titel')
    expect(admin).toContain('--antonio-kopf-hoehe')
    expect(admin).not.toContain('.antonio-admin-nav { grid-template-columns: 1fr 1fr; }')
  })
})
