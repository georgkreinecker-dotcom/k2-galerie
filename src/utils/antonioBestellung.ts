/**
 * Ristorante Antonio – Abholbestellungen.
 * Eigener Key, niemals K2-/ök2-/VK2-Daten.
 * Laden schreibt nichts zurück. Speichern nur nach Klick.
 */

import {
  antonioSondertagHeute,
  antonioTagIso,
  type AntonioGericht,
  type AntonioKartenBlock,
  type AntonioSondertag,
} from '../config/ristoranteAntonio'
import { merkeAntonioGastTelefon, merkeAntonioKunde } from './antonioKunden'
import { merkeAntonioProtokoll } from './antonioProtokoll'

export const ANTONIO_BESTELLUNG_KEY = 'ristorante-antonio-bestellungen'
export const ANTONIO_BESTELLUNG_EVENT = 'antonio-bestellung-updated'
export const ANTONIO_GAST_BESTELLUNG_KEY = 'ristorante-antonio-gast-bestellung'

export type AntonioBestellStatus = 'neu' | 'bestaetigt'

export type AntonioBestellzeile = {
  nr: string
  name: string
  preis: string
  anzahl: number
}

export type AntonioBestellung = {
  id: string
  erstellt: string
  name: string
  telefon: string
  tag: string
  uhrzeit: string
  notiz: string
  zeilen: AntonioBestellzeile[]
  summe: string
  status: AntonioBestellStatus
}

export type AntonioBestellLokal = {
  ruhetag: number
  slots: readonly { von: string; bis: string; name: string }[]
  urlaube?: readonly AntonioSondertag[]
}

function text(wert: unknown, fallback = ''): string {
  return typeof wert === 'string' ? wert : fallback
}

function minuten(uhr: string): number {
  const [h, m] = uhr.split(':').map((n) => Number(n))
  if (!Number.isFinite(h) || !Number.isFinite(m)) return -1
  return h * 60 + m
}

function uhrAusMinuten(wert: number): string {
  const h = Math.floor(wert / 60)
  const m = wert % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function antonioIstGetraenkBlock(titel: string): boolean {
  const t = titel.toLowerCase()
  return (
    t.includes('aperitiv')
    || t.includes('liquor')
    || t.includes('bevande')
    || t.includes('getränk')
    || t.includes('caf')
    || t.includes('birra')
    || t.includes('bier')
  )
}

export function antonioPreisEuro(preis: string): number | null {
  const treffer = preis.replace(/\s/g, '').match(/(\d+),(\d{2})/)
  if (!treffer) return null
  return Number(treffer[1]) + Number(treffer[2]) / 100
}

export function antonioSummeText(euro: number): string {
  return `${euro.toFixed(2).replace('.', ',')} €`
}

export function antonioGerichtSchluessel(g: { nr: string; name: string; preis: string }): string {
  return `${g.nr.trim()}|${g.name.trim()}|${g.preis.trim()}`
}

export function antonioAbholKarte(karte: readonly AntonioKartenBlock[]): AntonioKartenBlock[] {
  const essen = karte.filter((block) => !antonioIstGetraenkBlock(block.titel) && block.gerichte.some((g) => g.name.trim()))
  const pizza = essen.filter((block) => block.titel.toLowerCase().includes('pizz'))
  const rest = essen.filter((block) => !block.titel.toLowerCase().includes('pizz'))
  return [...pizza, ...rest]
}

/** Tisch-Vorbestellung: Speisen zuerst, Getränke danach. */
export function antonioTischVorbestellKarte(karte: readonly AntonioKartenBlock[]): AntonioKartenBlock[] {
  const gefuellt = karte.filter((block) => block.gerichte.some((g) => g.name.trim()))
  const getraenke = gefuellt.filter((block) => antonioIstGetraenkBlock(block.titel))
  return [...antonioAbholKarte(gefuellt), ...getraenke]
}

export function antonioPreisIstDoppelt(preis: string): boolean {
  return (preis.match(/\d+,\d{2}/g) ?? []).length > 1
}

export function antonioTischSumme(zeilen: readonly AntonioBestellzeile[]): { text: string; zweiGroessen: boolean } {
  const fest = zeilen.filter((z) => !antonioPreisIstDoppelt(z.preis))
  const zweiGroessen = zeilen.some((z) => antonioPreisIstDoppelt(z.preis))
  return { text: antonioAbholSumme(fest), zweiGroessen }
}

export function antonioVorbestellZeilenText(zeilen: readonly AntonioBestellzeile[]): string {
  return zeilen.map((z) => `${z.anzahl} × ${z.nr ? `${z.nr} ` : ''}${z.name}`).join(', ')
}

export function antonioBestellzeilenAusRoh(roh: unknown): AntonioBestellzeile[] {
  if (!Array.isArray(roh)) return []
  return roh.map(mergeZeile).filter((z): z is AntonioBestellzeile => z != null)
}

export function antonioAbholSumme(zeilen: readonly AntonioBestellzeile[]): string {
  const summe = zeilen.reduce((acc, z) => {
    const preis = antonioPreisEuro(z.preis)
    return preis == null ? acc : acc + preis * z.anzahl
  }, 0)
  return antonioSummeText(summe)
}

export function antonioAbholzeiten(
  lokal: AntonioBestellLokal,
  tagIso: string,
  jetzt = new Date(),
): string[] {
  const tag = new Date(`${tagIso}T12:00:00`)
  if (Number.isNaN(tag.getTime())) return []
  if (tagIso < antonioTagIso(jetzt)) return []
  if (tag.getDay() === lokal.ruhetag) return []
  const sonder = antonioSondertagHeute(lokal.urlaube, tag)
  if (sonder && sonder.art !== 'hinweis') return []
  const heute = antonioTagIso(jetzt)
  const jetztMin = jetzt.getHours() * 60 + jetzt.getMinutes()
  const zeiten: string[] = []
  for (const slot of lokal.slots) {
    let t = minuten(slot.von)
    const ende = minuten(slot.bis)
    if (t < 0 || ende < 0) continue
    while (t < ende) {
      if (tagIso !== heute || t >= jetztMin + 20) zeiten.push(uhrAusMinuten(t))
      t += 15
    }
  }
  return zeiten
}

export function antonioNaechsterAbholtag(lokal: AntonioBestellLokal, jetzt = new Date()): string {
  for (let i = 0; i < 14; i += 1) {
    const tag = new Date(jetzt)
    tag.setDate(jetzt.getDate() + i)
    const iso = antonioTagIso(tag)
    if (antonioAbholzeiten(lokal, iso, jetzt).length > 0) return iso
  }
  return antonioTagIso(jetzt)
}

function mergeZeile(roh: unknown): AntonioBestellzeile | null {
  if (!roh || typeof roh !== 'object') return null
  const z = roh as Partial<AntonioBestellzeile>
  const name = text(z.name).trim()
  const anzahl = typeof z.anzahl === 'number' && z.anzahl > 0 ? Math.min(20, Math.floor(z.anzahl)) : 0
  if (!name || anzahl < 1) return null
  return {
    nr: text(z.nr),
    name,
    preis: text(z.preis),
    anzahl,
  }
}

function mergeBestellung(roh: unknown): AntonioBestellung | null {
  if (!roh || typeof roh !== 'object') return null
  const b = roh as Partial<AntonioBestellung>
  const zeilen = Array.isArray(b.zeilen) ? b.zeilen.map(mergeZeile).filter((z): z is AntonioBestellzeile => z != null) : []
  const name = text(b.name).trim()
  const telefon = text(b.telefon).trim()
  if (!name || !telefon || zeilen.length === 0) return null
  const statusRoh = text((roh as { status?: unknown }).status)
  return {
    id: text(b.id) || `ab-${Date.now()}`,
    erstellt: text(b.erstellt) || new Date().toISOString(),
    name,
    telefon,
    tag: text(b.tag),
    uhrzeit: text(b.uhrzeit),
    notiz: text(b.notiz),
    zeilen,
    summe: text(b.summe) || antonioAbholSumme(zeilen),
    status: statusRoh === 'bestaetigt' || statusRoh === 'fertig' ? 'bestaetigt' : 'neu',
  }
}

export function loadAntonioBestellungen(): AntonioBestellung[] {
  try {
    const raw = localStorage.getItem(ANTONIO_BESTELLUNG_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(mergeBestellung).filter((b): b is AntonioBestellung => b != null)
  } catch {
    return []
  }
}

function schreiben(liste: AntonioBestellung[]): void {
  localStorage.setItem(ANTONIO_BESTELLUNG_KEY, JSON.stringify(liste))
  window.dispatchEvent(new Event(ANTONIO_BESTELLUNG_EVENT))
}

export function saveAntonioBestellung(bestellung: AntonioBestellung): AntonioBestellung {
  const sauber = mergeBestellung(bestellung)
  if (!sauber) throw new Error('Bestellung unvollständig')
  const liste = loadAntonioBestellungen()
  schreiben([sauber, ...liste.filter((b) => b.id !== sauber.id)])
  merkeAntonioKunde({
    name: sauber.name,
    telefon: sauber.telefon,
    art: 'bestellung',
    text: `Abholung ${sauber.tag} um ${sauber.uhrzeit} · ${sauber.zeilen.map((z) => `${z.anzahl} × ${z.name}`).join(', ')} · ${sauber.summe} · wartet auf Bestätigung`,
    zeit: sauber.erstellt,
  })
  merkeAntonioGastBestellung(sauber.id)
  merkeAntonioGastTelefon(sauber.telefon, sauber.erstellt)
  merkeAntonioProtokoll({
    art: 'bestellung',
    aktion: 'eingegangen',
    bezugId: sauber.id,
    gastName: sauber.name,
    gastTelefon: sauber.telefon,
    wer: sauber.name,
    werArt: 'gast',
    text: `Abholung ${sauber.tag} um ${sauber.uhrzeit} · ${sauber.summe}`,
  })
  return sauber
}

export function setAntonioBestellungStatus(id: string, status: AntonioBestellStatus): void {
  const vorher = loadAntonioBestellungen().find((b) => b.id === id)
  const liste = loadAntonioBestellungen().map((b) => (b.id === id ? { ...b, status } : b))
  schreiben(liste)
  if (vorher && vorher.status !== status) {
    merkeAntonioProtokoll({
      art: 'bestellung',
      aktion: status === 'bestaetigt' ? 'bestaetigt' : 'wieder-warten',
      bezugId: vorher.id,
      gastName: vorher.name,
      gastTelefon: vorher.telefon,
      werArt: 'team',
      text: `Abholung ${vorher.tag} um ${vorher.uhrzeit} · ${vorher.summe}`,
    })
  }
  if (vorher && status === 'bestaetigt' && vorher.status !== 'bestaetigt') {
    merkeAntonioKunde({
      name: vorher.name,
      telefon: vorher.telefon,
      art: 'bestellung',
      text: `Bestellung bestätigt: Abholung ${vorher.tag} um ${vorher.uhrzeit} · ${vorher.summe}`,
    })
  }
}

export function merkeAntonioGastBestellung(id: string): void {
  localStorage.setItem(ANTONIO_GAST_BESTELLUNG_KEY, id)
}

export function antonioGastBestellungZuruecksetzen(): void {
  localStorage.removeItem(ANTONIO_GAST_BESTELLUNG_KEY)
}

export function loadAntonioGastBestellung(): AntonioBestellung | null {
  try {
    const id = localStorage.getItem(ANTONIO_GAST_BESTELLUNG_KEY)
    if (!id) return null
    return loadAntonioBestellungen().find((b) => b.id === id) ?? null
  } catch {
    return null
  }
}

export function antonioBestellungStandText(status: AntonioBestellStatus): string {
  return status === 'bestaetigt' ? 'Ihre Bestellung ist bestätigt' : 'Ihre Bestellung ist eingegangen'
}

export function removeAntonioBestellung(id: string): void {
  const vorher = loadAntonioBestellungen().find((b) => b.id === id)
  schreiben(loadAntonioBestellungen().filter((b) => b.id !== id))
  if (vorher) {
    merkeAntonioProtokoll({
      art: 'bestellung',
      aktion: 'geloescht',
      bezugId: vorher.id,
      gastName: vorher.name,
      gastTelefon: vorher.telefon,
      werArt: 'team',
      text: `Abholung ${vorher.tag} um ${vorher.uhrzeit} · ${vorher.summe}`,
    })
  }
}

export function antonioNeueBestellungId(): string {
  return `ab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function antonioZeileAusGericht(g: AntonioGericht, anzahl: number): AntonioBestellzeile {
  return { nr: g.nr, name: g.name, preis: g.preis, anzahl }
}
