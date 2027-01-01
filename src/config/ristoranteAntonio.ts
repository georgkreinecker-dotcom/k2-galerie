/**
 * Ristorante Antonio – eine Quelle für den Entwurf.
 * Eigenes Projekt, keine Galerie-Daten.
 * Speisekarte: gedruckte Karte vom Lokal, im Admin pflegbar.
 * Fotos: echte Aufnahmen vom Lokal (Restaurant / öffentliche Quellen), Entwurf.
 */

import { ANTONIO_KUNDENSEITE_OFFEN as ANTONIO_KUNDENSEITE_OFFEN_SCHALTER } from '../../api/_lib/antonioKundenseiteOffen.js'

export const RISTORANTE_ANTONIO_ROUTE = '/projects/ristorante-antonio' as const
/** Kurzer App-Link zum Teilen und für den Home-Bildschirm. Dieselbe Kundenseite. */
export const RISTORANTE_ANTONIO_APP = '/antonio' as const
export const RISTORANTE_ANTONIO_HOMEPAGE = `${RISTORANTE_ANTONIO_ROUTE}/homepage` as const
export const RISTORANTE_ANTONIO_KUNDE = `${RISTORANTE_ANTONIO_ROUTE}/kunde` as const
export const RISTORANTE_ANTONIO_ADMIN = `${RISTORANTE_ANTONIO_ROUTE}/admin` as const
export const RISTORANTE_ANTONIO_DRUCK = `${RISTORANTE_ANTONIO_ROUTE}/druck` as const
export const RISTORANTE_ANTONIO_GALERIE = `${RISTORANTE_ANTONIO_ROUTE}/galerie` as const
export const RISTORANTE_ANTONIO_ABHOLEN = `${RISTORANTE_ANTONIO_ROUTE}/abholen` as const
export const RISTORANTE_ANTONIO_TISCH = `${RISTORANTE_ANTONIO_ROUTE}/tisch` as const
export const RISTORANTE_ANTONIO_RUECKMELDUNG = `${RISTORANTE_ANTONIO_ROUTE}/rueckmeldung` as const
export const RISTORANTE_ANTONIO_SPEISEKARTE = `${RISTORANTE_ANTONIO_ROUTE}/speisekarte` as const
/** Öffentliches PDF der aktuellen Speisekarte. Erreichbar, auch wenn die Kundenseite zu ist. */
export const ANTONIO_SPEISEKARTE_PDF = '/ristorante-antonio/speisekarte.pdf' as const
/** Marketingcheck nur für Georg in der APf. Keine Kundenseite. */
export const RISTORANTE_ANTONIO_MARKETING = `${RISTORANTE_ANTONIO_ROUTE}/marketing` as const

/** Gästeseite und Am Tisch: Hinweis zur Vorbestellung. Wortlaut von Georg. */
export const ANTONIO_TEXT_VORBESTELLEN =
  'Bei Tischreservierung kannst du auch Speisen und Getränke vorbestellen' as const

/** Knopf, Seitentitel und Admin-Kachel: Speisen zur Abholung. */
export const ANTONIO_TEXT_ABHOLEN = 'Speisen bestellen zum Abholen' as const

export function isAntonioPwaPath(pathname: string): boolean {
  const p = (pathname || '/').replace(/\/$/, '') || '/'
  if (p === RISTORANTE_ANTONIO_APP) return true
  return p === RISTORANTE_ANTONIO_ROUTE || pathname.startsWith(`${RISTORANTE_ANTONIO_ROUTE}/`)
}

/** Alltag auf dem Home-Bildschirm: Icon öffnet den Admin, nicht die geschlossene Kundenseite. */
export function isAntonioAdminPwaPath(pathname: string): boolean {
  const p = (pathname || '/').replace(/\/$/, '') || '/'
  return p === RISTORANTE_ANTONIO_ROUTE || p === RISTORANTE_ANTONIO_ADMIN || p === RISTORANTE_ANTONIO_MARKETING
}

/** Home-Bildschirm vom Alltag oder vom Zeigen mit von=admin: Admin-Manifest, nicht die Gast-App. */
export function antonioNutztAdminManifest(pathname: string, search = ''): boolean {
  if (isAntonioAdminPwaPath(pathname)) return true
  return isAntonioPwaPath(pathname) && antonioVonAlltag(search)
}

/** Statische Seite zum Aufs-Handy-Legen. Relativ, gleiche Origin. */
export const ANTONIO_HANDY_SEITE = '/ristorante-antonio/handy.html' as const

/** Alltag öffnet Gastseiten mit diesem Merkmal. Gäste ohne Merkmal sehen keinen Alltag-Weg. */
export const ANTONIO_VON_ALLTAG = 'admin' as const

export function antonioVonAlltag(search: string): boolean {
  const roh = search.startsWith('?') ? search.slice(1) : search
  const von = new URLSearchParams(roh).get('von')
  return von === ANTONIO_VON_ALLTAG || von === 'alltag'
}

export function antonioGastPfad(ziel: string, vonAlltag = false): string {
  if (!vonAlltag) return ziel
  const hashIndex = ziel.indexOf('#')
  const hash = hashIndex >= 0 ? ziel.slice(hashIndex) : ''
  const ohneHash = hashIndex >= 0 ? ziel.slice(0, hashIndex) : ziel
  if (ohneHash.includes('von=admin') || ohneHash.includes('von=alltag')) return ziel
  const trenner = ohneHash.includes('?') ? '&' : '?'
  return `${ohneHash}${trenner}von=${ANTONIO_VON_ALLTAG}${hash}`
}

/** Mac im WLAN, damit das Handy den QR öffnen kann. Dieselbe Adresse wie die bisherigen Handy-QR. */
export const ANTONIO_HANDY_LAN_HOST = '192.168.0.31'
export const ANTONIO_HANDY_QUERY = 'handy'
/** Öffentliche App-Adresse. QR nach dem Online-Schritt, nicht die LAN-IP. */
export const ANTONIO_OEFFENTLICHE_BASIS = 'https://k2-galerie.vercel.app'
/** Kundenseite bleibt Entwurf, bis das Lokal wirklich öffnet. Eine Quelle: api/_lib/antonioKundenseiteOffen.js */
export const ANTONIO_KUNDENSEITE_OFFEN = ANTONIO_KUNDENSEITE_OFFEN_SCHALTER
export const ANTONIO_ADMIN_SCHLUESSEL_HEADER = 'X-Antonio-Schluessel'
export const ANTONIO_HOCHBRINGEN_HEADER = 'X-Antonio-Hochbringen'

export function antonioIstLokalOderLan(
  hostname = typeof window === 'undefined' ? '' : window.location.hostname,
): boolean {
  const h = String(hostname || '').toLowerCase()
  if (!h || h === 'localhost' || h === '127.0.0.1' || h === '[::1]') return true
  if (h.startsWith('192.168.') || h.startsWith('10.')) return true
  return /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(h)
}

/** Öffentlich und Entwurf: Gäste sehen die Restaurantseite nicht. Alltag mit von=admin bleibt. */
export function antonioKundenseiteDarfZeigen(
  search = '',
  hostname = typeof window === 'undefined' ? '' : window.location.hostname,
): boolean {
  if (antonioVonAlltag(search)) return true
  if (ANTONIO_KUNDENSEITE_OFFEN) return true
  return antonioIstLokalOderLan(hostname)
}

/** Gast-QR darf die noch geschlossene Kundenseite nicht öffentlich machen. */
export function antonioGastQrDarfZeigen(
  hostname = typeof window === 'undefined' ? '' : window.location.hostname,
): boolean {
  if (ANTONIO_KUNDENSEITE_OFFEN) return true
  return antonioIstLokalOderLan(hostname)
}

export function antonioStandBrauchtSchutz(
  hostname = typeof window === 'undefined' ? '' : window.location.hostname,
): boolean {
  return !antonioIstLokalOderLan(hostname)
}

export function antonioHandyQrBasis(
  hostname = typeof window === 'undefined' ? '' : window.location.hostname,
  origin = typeof window === 'undefined' ? '' : window.location.origin,
  port = typeof window === 'undefined' ? '5177' : window.location.port || '5177',
): string {
  if (!hostname || hostname === 'localhost' || hostname === '127.0.0.1') {
    return `http://${ANTONIO_HANDY_LAN_HOST}:${port}`
  }
  if (antonioIstLokalOderLan(hostname)) {
    return origin || `http://${hostname}:${port}`
  }
  return origin || ANTONIO_OEFFENTLICHE_BASIS
}

export function antonioPaechterQrUrl(personId: string, basis = antonioHandyQrBasis()): string {
  return `${basis}${RISTORANTE_ANTONIO_ADMIN}?${ANTONIO_HANDY_QUERY}=${encodeURIComponent(personId)}`
}

/** Georg: Alltag auf Handy und iPad. Lokal LAN, online öffentliche Adresse. */
export function antonioGeorgAdminQrUrl(basis = antonioHandyQrBasis()): string {
  return `${basis}${RISTORANTE_ANTONIO_ADMIN}`
}

/** Georg: Kundenseite zum Zeigen, mit Alltag-Merkmal. Gäste ohne Merkmal sehen weiter die Sperre. */
export function antonioGeorgZeigenQrUrl(basis = antonioHandyQrBasis()): string {
  return `${basis}${antonioGastPfad(RISTORANTE_ANTONIO_APP, true)}`
}

/** Mitnehmen ohne Mac: immer die öffentliche Adresse, nie die LAN-IP. */
export function antonioGeorgMitnehmenAdminQrUrl(): string {
  return antonioGeorgAdminQrUrl(ANTONIO_OEFFENTLICHE_BASIS)
}

export function antonioGeorgMitnehmenZeigenQrUrl(): string {
  return antonioGeorgZeigenQrUrl(ANTONIO_OEFFENTLICHE_BASIS)
}

/**
 * Unterwegs nur, wenn die öffentliche App wirklich Antonio ist.
 * 404 oder Netzfehler = alter Stand, Scan würde die K2-Seite öffnen.
 */
export async function antonioOeffentlicheAppBereit(
  basis = ANTONIO_OEFFENTLICHE_BASIS,
): Promise<boolean> {
  try {
    const antwort = await fetch(`${basis}/api/antonio-stand`, { cache: 'no-store' })
    return antwort.status !== 404
  } catch {
    return false
  }
}

export function antonioPaechterQrBild(personId: string): string {
  if (personId === 'paechter-toni') return '/ristorante-antonio/qr-handy-toni.png'
  return '/ristorante-antonio/qr-handy-duli.png'
}

export const ANTONIO = {
  name: 'Ristorante Antonio',
  tagline: 'Italien im Herzen von Eferding',
  wirte: 'Duli und Toni führen den Betrieb seit 22 Jahren.',
  einladungText: 'Wir laden Sie herzlich ein – zum Mittagessen oder am Abend.',
  flyerText: 'Pizza, Pasta und italienische Küche in der Schlossergasse. Garten, kinderfreundlich, Gerichte auch zum Mitnehmen.',
  tischkarteTitel: 'Willkommen am Tisch',
  tischkarteText: 'Speisekarte, Bildergalerie, Tischreservierung und Bestellung zum Mitnehmen. Gerne hinterlassen Sie uns eine kurze Rückmeldung zu Ihrem Besuch.',
  address: 'Schlossergasse 1a',
  city: '4070 Eferding',
  phoneDisplay: '07272 20656',
  phoneTel: '+43727220656',
  /** Mittwoch = 3 */
  ruhetag: 3,
  slots: [
    { von: '11:30', bis: '14:00', name: 'Mittag' },
    { von: '17:30', bis: '22:00', name: 'Abend' },
  ],
} as const

/** Alter App-Stand vor der Karte vom 31.12.26. Nur diese Zeiten ersetzen, eigene Admin-Zeiten bleiben. */
export function antonioIstAlteOeffnungszeiten(
  slots: readonly { von?: string; bis?: string }[] | undefined,
): boolean {
  const liste = slots ?? []
  if (liste.length !== 2) return false
  return liste[0]?.von === '11:30' && liste[0]?.bis === '13:30'
    && liste[1]?.von === '17:30' && liste[1]?.bis === '23:00'
}

export const ANTONIO_BILDER = {
  hero: '/ristorante-antonio/img/hero.jpg',
  pizza: '/ristorante-antonio/img/pizza.jpg',
  pasta: '/ristorante-antonio/img/pasta.jpg',
  garten: '/ristorante-antonio/img/garten.jpg',
  gewoelbe: '/ristorante-antonio/img/gewoelbe.jpg',
  fassade: '/ristorante-antonio/img/fassade.jpg',
  eingang: '/ristorante-antonio/img/eingang.jpg',
  gastgarten: '',
  gewolbe: '',
  extrazimmer: '',
  druckSpeisekarte: '/ristorante-antonio/img/pasta.jpg',
  druckEinladung: '/ristorante-antonio/img/gewoelbe.jpg',
  druckFlyer: '/ristorante-antonio/img/fassade.jpg',
  druckTischkarte: '/ristorante-antonio/img/eingang.jpg',
  druckSocialHeute: '/ristorante-antonio/img/fassade.jpg',
  druckSocialLokal: '/ristorante-antonio/img/hero.jpg',
  druckSocialGericht: '/ristorante-antonio/img/pizza.jpg',
  druckSocialAngebot: '/ristorante-antonio/img/pasta.jpg',
  druckSocialEinladen: '/ristorante-antonio/img/eingang.jpg',
} as const

export const ANTONIO_FOTO_HINWEIS = 'Fotos: Aufnahmen vom Lokal'

/** Standard-Fokus je Foto: der wichtige Teil bleibt im Ausschnitt. */
export const ANTONIO_FOTO_FOKUS: Record<keyof typeof ANTONIO_BILDER, { x: number; y: number }> = {
  hero: { x: 48, y: 42 },
  pizza: { x: 50, y: 64 },
  pasta: { x: 52, y: 46 },
  gewoelbe: { x: 58, y: 42 },
  garten: { x: 68, y: 52 },
  fassade: { x: 58, y: 55 },
  eingang: { x: 42, y: 58 },
  gastgarten: { x: 50, y: 50 },
  gewolbe: { x: 50, y: 46 },
  extrazimmer: { x: 50, y: 48 },
  druckSpeisekarte: { x: 52, y: 46 },
  druckEinladung: { x: 58, y: 42 },
  druckFlyer: { x: 58, y: 55 },
  druckTischkarte: { x: 42, y: 58 },
  druckSocialHeute: { x: 58, y: 55 },
  druckSocialLokal: { x: 48, y: 42 },
  druckSocialGericht: { x: 50, y: 64 },
  druckSocialAngebot: { x: 52, y: 46 },
  druckSocialEinladen: { x: 42, y: 58 },
}

export type AntonioDruckArt =
  | 'einladung'
  | 'flyer'
  | 'speisekarte'
  | 'tischkarte'
  | 'social'
  | 'reservierungen'
  | 'bestellungen'
  | 'kunden'
  | 'feedback'
  | 'protokoll'
  | 'handbuch'
  | 'lizenz'
  | 'vertrag'

export const ANTONIO_DRUCK_LISTEN: AntonioDruckArt[] = ['reservierungen', 'bestellungen', 'kunden', 'feedback', 'protokoll', 'lizenz']

export const ANTONIO_DRUCK_KARTEN: { art: AntonioDruckArt; titel: string }[] = [
  { art: 'speisekarte', titel: 'Speisekarte' },
  { art: 'einladung', titel: 'Einladungskarte' },
  { art: 'flyer', titel: 'Flyer' },
  { art: 'tischkarte', titel: 'Tischkarte' },
  { art: 'social', titel: 'Social Media' },
]

export const ANTONIO_MARKETING: {
  id: string
  titel: string
  text: string
  to: string
  bild: string
}[] = [
  {
    id: 'homepage',
    titel: 'Kundenseite',
    text: 'So sieht der Gast das Lokal im Handy.',
    to: RISTORANTE_ANTONIO_KUNDE,
    bild: ANTONIO_BILDER.hero,
  },
  {
    id: 'galerie',
    titel: 'Bildergalerie',
    text: 'Alle Fotos vom Lokal, groß zum Ansehen.',
    to: RISTORANTE_ANTONIO_GALERIE,
    bild: ANTONIO_BILDER.gewoelbe,
  },
  {
    id: 'abholen',
    titel: ANTONIO_TEXT_ABHOLEN,
    text: 'Pizza und andere Gerichte wählen und zur Abholung bestellen.',
    to: RISTORANTE_ANTONIO_ABHOLEN,
    bild: ANTONIO_BILDER.pizza,
  },
  {
    id: 'angebote',
    titel: 'Aktionen und Empfehlungen',
    text: 'Was gerade gilt: Aktion, Spezialangebot, Empfehlung.',
    to: `${RISTORANTE_ANTONIO_KUNDE}#angebote`,
    bild: ANTONIO_BILDER.pizza,
  },
  {
    id: 'speisekarte',
    titel: 'Speisekarte',
    text: 'Zum Ansehen und Drucken. Im Admin leicht zu ändern.',
    to: `${RISTORANTE_ANTONIO_DRUCK}?art=speisekarte`,
    bild: ANTONIO_BILDER.pasta,
  },
  {
    id: 'einladung',
    titel: 'Einladungskarte',
    text: 'Für Tisch, Feier oder einen Abend zu zweit.',
    to: `${RISTORANTE_ANTONIO_DRUCK}?art=einladung`,
    bild: ANTONIO_BILDER.gewoelbe,
  },
  {
    id: 'flyer',
    titel: 'Flyer',
    text: 'Ein Blatt für Auslage, Nachbarn und Schaufenster.',
    to: `${RISTORANTE_ANTONIO_DRUCK}?art=flyer`,
    bild: ANTONIO_BILDER.fassade,
  },
  {
    id: 'tisch',
    titel: 'Am Tisch',
    text: 'QR scannen, Speisekarte ansehen, Hallo sagen.',
    to: RISTORANTE_ANTONIO_TISCH,
    bild: ANTONIO_BILDER.eingang,
  },
  {
    id: 'tischkarte',
    titel: 'Tischkarte mit QR',
    text: 'Kunden-QR zum Drucken und auf den Tisch legen.',
    to: `${RISTORANTE_ANTONIO_DRUCK}?art=tischkarte`,
    bild: ANTONIO_BILDER.eingang,
  },
  {
    id: 'social',
    titel: 'Social Media',
    text: 'Fertige Beiträge: Text kopieren, Bild speichern.',
    to: `${RISTORANTE_ANTONIO_DRUCK}?art=social`,
    bild: ANTONIO_BILDER.pizza,
  },
]

export function antonioDruckArt(raw: string | null): AntonioDruckArt {
  if (
    raw === 'flyer' ||
    raw === 'speisekarte' ||
    raw === 'tischkarte' ||
    raw === 'social' ||
    raw === 'einladung' ||
    raw === 'reservierungen' ||
    raw === 'bestellungen' ||
    raw === 'kunden' ||
    raw === 'feedback' ||
    raw === 'protokoll' ||
    raw === 'handbuch' ||
    raw === 'lizenz' ||
    raw === 'vertrag'
  ) {
    return raw
  }
  return 'einladung'
}

export function antonioDruckIstListe(art: AntonioDruckArt): boolean {
  return ANTONIO_DRUCK_LISTEN.includes(art)
}

/** Ein Druckweg: dieselbe Druckseite, Art in der Adresse. */
export function antonioDruckPfad(art: AntonioDruckArt, von?: 'admin' | 'gast'): string {
  return von ? `${RISTORANTE_ANTONIO_DRUCK}?art=${art}&von=${von}` : `${RISTORANTE_ANTONIO_DRUCK}?art=${art}`
}

/** Monatsrechnung der Benützungsgebühr. Dieselbe Druckseite, Monat in der Adresse. */
export function antonioLizenzDruckPfad(monat: string): string {
  return `${antonioDruckPfad('lizenz', 'admin')}&monat=${encodeURIComponent(monat)}`
}

export type AntonioGericht = {
  nr: string
  name: string
  note: string
  preis: string
  menge: string
}

export type AntonioKartenBlock = {
  titel: string
  hinweis?: string
  gerichte: AntonioGericht[]
}

export { ANTONIO_KARTE, antonioIstPlatzhalterKarte, antonioIstAlteGedruckteKarte } from './antonioSpeisekarte'

export function antonioGerichtZeile(g: AntonioGericht): string {
  const name = g.nr.trim() ? `${g.nr.trim()}  ${g.name}` : g.name
  const extra = [g.menge.trim(), g.preis.trim()].filter(Boolean).join(' · ')
  return extra ? `${name} · ${extra}` : name
}

export type AntonioFotoSlot = keyof typeof ANTONIO_BILDER

export const ANTONIO_FOTO_SLOTS: { id: AntonioFotoSlot; label: string }[] = [
  { id: 'hero', label: 'Willkommen' },
  { id: 'pizza', label: 'Pizza' },
  { id: 'pasta', label: 'Pasta' },
  { id: 'gewoelbe', label: 'Gastraum' },
  { id: 'garten', label: 'Außenansicht' },
  { id: 'fassade', label: 'Fassade' },
  { id: 'eingang', label: 'Eingang' },
  { id: 'gastgarten', label: 'Gastgarten' },
  { id: 'gewolbe', label: 'Gewölbe' },
  { id: 'extrazimmer', label: 'Extrazimmer' },
]

/** Ohne eigenes Foto bleibt der Platz leer. Kein fremdes Bild als Ersatz. */
export function antonioFotoHatBild(src: string | undefined): boolean {
  return Boolean(src && src.trim())
}

/** Social-Beitrag und sein Druckfoto. Eine Quelle für Admin und Druck. */
export const ANTONIO_SOCIAL_FOTO: Record<string, AntonioFotoSlot> = {
  heute: 'druckSocialHeute',
  lokal: 'druckSocialLokal',
  gericht: 'druckSocialGericht',
  angebot: 'druckSocialAngebot',
  einladen: 'druckSocialEinladen',
}

const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']

export type AntonioAngebotArt = 'aktion' | 'spezial' | 'empfehlung'

export type AntonioAngebot = {
  id: string
  art: AntonioAngebotArt
  titel: string
  text: string
  preis: string
  von: string
  bis: string
  aktiv: boolean
}

export const ANTONIO_ANGEBOT_ARTEN: { id: AntonioAngebotArt; label: string }[] = [
  { id: 'aktion', label: 'Aktion' },
  { id: 'spezial', label: 'Spezialangebot' },
  { id: 'empfehlung', label: 'Empfehlung' },
]

/** Start aus der gedruckten Karte. Im Admin änderbar. Keine erfundenen Aktionspreise. */
export const ANTONIO_ANGEBOTE_START: AntonioAngebot[] = [
  {
    id: 'empf-110',
    art: 'empfehlung',
    titel: '110 Margherita',
    text: 'mit Tomaten und Mozzarella',
    preis: '11,50 €',
    von: '',
    bis: '',
    aktiv: true,
  },
  {
    id: 'empf-122',
    art: 'empfehlung',
    titel: '122 Ai Quattro Formaggi',
    text: 'mit vier verschiedenen Käsesorten',
    preis: '14,50 €',
    von: '',
    bis: '',
    aktiv: true,
  },
  {
    id: 'spez-123',
    art: 'spezial',
    titel: '123 Speciale',
    text: 'mit Tomaten, Mozzarella, Spargel, Gorgonzola und Schinken',
    preis: '15,50 €',
    von: '',
    bis: '',
    aktiv: true,
  },
]

export function antonioAngebotArt(wert: unknown): AntonioAngebotArt {
  return wert === 'aktion' || wert === 'spezial' || wert === 'empfehlung' ? wert : 'empfehlung'
}

export function antonioAngebotArtText(art: AntonioAngebotArt): string {
  if (art === 'aktion') return 'Aktion'
  if (art === 'spezial') return 'Spezialangebot'
  return 'Empfehlung'
}

export function antonioAngeboteSichtbar(
  angebote: readonly AntonioAngebot[] | undefined,
  date = new Date(),
): AntonioAngebot[] {
  const heute = antonioTagIso(date)
  return (angebote ?? []).filter((a) => {
    if (!a.aktiv || !a.titel.trim()) return false
    if (a.von && a.bis && a.von > a.bis) return false
    if (a.von && heute < a.von) return false
    if (a.bis && heute > a.bis) return false
    return true
  })
}

export function antonioNeuesAngebotId(): string {
  return `anb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export type AntonioSondertagArt = 'urlaub' | 'feiertag' | 'hinweis'

export type AntonioSondertag = {
  von: string
  bis: string
  art: AntonioSondertagArt
  text: string
}

export const ANTONIO_SONDERTAG_ARTEN: { id: AntonioSondertagArt; label: string }[] = [
  { id: 'urlaub', label: 'Urlaub' },
  { id: 'feiertag', label: 'Feiertag' },
  { id: 'hinweis', label: 'Hinweis' },
]

function minuten(uhr: string): number {
  const [h, m] = uhr.split(':').map((n) => Number(n))
  return h * 60 + m
}

export function antonioTagIso(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const t = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${t}`
}

export function antonioDatumKurz(iso: string): string {
  const [y, m, t] = iso.split('-')
  if (!y || !m || !t) return iso
  return `${t}.${m}.${y}`
}

export function antonioSondertagText(eintrag: AntonioSondertag): string {
  const art = ANTONIO_SONDERTAG_ARTEN.find((a) => a.id === eintrag.art)?.label ?? 'Hinweis'
  const zeit = eintrag.von === eintrag.bis
    ? antonioDatumKurz(eintrag.von)
    : `${antonioDatumKurz(eintrag.von)} – ${antonioDatumKurz(eintrag.bis)}`
  return eintrag.text.trim() ? `${art}: ${zeit} · ${eintrag.text.trim()}` : `${art}: ${zeit}`
}

export function antonioSondertageSichtbar(
  liste: readonly AntonioSondertag[] | undefined,
  date = new Date(),
): AntonioSondertag[] {
  const heute = antonioTagIso(date)
  return (liste ?? []).filter((e) => e.von && e.bis && e.bis >= heute)
}

export function antonioSondertagHeute(
  liste: readonly AntonioSondertag[] | undefined,
  date = new Date(),
): AntonioSondertag | null {
  const heute = antonioTagIso(date)
  return (liste ?? []).find((e) => e.von && e.bis && e.von <= heute && heute <= e.bis) ?? null
}

export function antonioHeute(
  date = new Date(),
  lokal: {
    ruhetag: number
    slots: readonly { von: string; bis: string; name: string }[]
    urlaube?: readonly AntonioSondertag[]
  } = ANTONIO,
): {
  wochentag: string
  ruhetag: boolean
  offen: boolean
  hinweis: string
} {
  const tag = date.getDay()
  const wochentag = WOCHENTAGE[tag]
  const sonder = antonioSondertagHeute(lokal.urlaube, date)
  if (sonder && sonder.art !== 'hinweis') {
    const art = sonder.art === 'feiertag' ? 'Feiertag' : 'Urlaub'
    return {
      wochentag,
      ruhetag: false,
      offen: false,
      hinweis: sonder.text.trim() || `Heute geschlossen – ${art}`,
    }
  }
  if (tag === lokal.ruhetag) {
    return { wochentag, ruhetag: true, offen: false, hinweis: 'Heute Ruhetag' }
  }
  const jetzt = date.getHours() * 60 + date.getMinutes()
  const offen = lokal.slots.some((s) => jetzt >= minuten(s.von) && jetzt < minuten(s.bis))
  const naechster = lokal.slots.find((s) => jetzt < minuten(s.von))
  const hinweis = offen
    ? 'Jetzt geöffnet'
    : naechster
      ? `Öffnet um ${naechster.von}`
      : 'Heute geschlossen'
  return { wochentag, ruhetag: false, offen, hinweis }
}

export function antonioStundenKurz(
  lokal: { ruhetag: number; slots: readonly { von: string; bis: string }[] } = ANTONIO,
): string {
  const tage = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
  const offen = [1, 2, 3, 4, 5, 6, 0].filter((t) => t !== lokal.ruhetag).map((t) => tage[t])
  const zeiten = lokal.slots.map((s) => `${s.von}–${s.bis}`).join(' und ')
  return `${offen.join(', ')} · ${zeiten} · ${WOCHENTAGE[lokal.ruhetag]} Ruhetag`
}
