/**
 * Ristorante Antonio – Tischanfragen.
 * Eigener Key, niemals K2-/ök2-/VK2-Daten.
 * Laden schreibt nichts zurück. Speichern nur nach Klick.
 */

import {
  antonioSondertagHeute,
  antonioTagIso,
  type AntonioSondertag,
} from '../config/ristoranteAntonio'
import { merkeAntonioGastTelefon, merkeAntonioKunde } from './antonioKunden'
import { merkeAntonioProtokoll } from './antonioProtokoll'
import {
  antonioBestellzeilenAusRoh,
  antonioTischSumme,
  antonioVorbestellZeilenText,
  type AntonioBestellzeile,
} from './antonioBestellung'

export const ANTONIO_ANFRAGE_KEY = 'ristorante-antonio-anfragen'
export const ANTONIO_ANFRAGE_EVENT = 'antonio-anfrage-updated'
export const ANTONIO_GAST_ANFRAGE_KEY = 'ristorante-antonio-gast-anfrage'

export type AntonioAnfrageStatus = 'neu' | 'bestaetigt'

export type AntonioAnfrage = {
  id: string
  erstellt: string
  name: string
  telefon: string
  tag: string
  uhrzeit: string
  personen: string
  notiz: string
  status: AntonioAnfrageStatus
  zeilen: AntonioBestellzeile[]
  summe: string
}

export type AntonioAnfrageLokal = {
  ruhetag: number
  slots: readonly { von: string; bis: string }[]
  urlaube?: readonly AntonioSondertag[]
}

function minuten(uhr: string): number {
  const [h, m] = uhr.split(':').map((n) => Number(n))
  if (!Number.isFinite(h) || !Number.isFinite(m)) return -1
  return h * 60 + m
}

/** Leer = Anfrage darf raus. Sonst der Satz für den Gast. */
export function antonioTischAnfrageFehler(
  lokal: AntonioAnfrageLokal,
  tag: string,
  uhrzeit: string,
  jetzt = new Date(),
): string {
  if (!tag.trim()) return 'Bitte Name, Telefon und Tag eintragen.'
  const heute = antonioTagIso(jetzt)
  if (tag < heute) return 'Bitte einen Tag ab heute wählen.'
  const datum = new Date(`${tag}T12:00:00`)
  if (Number.isNaN(datum.getTime())) return 'Bitte einen gültigen Tag wählen.'
  if (datum.getDay() === lokal.ruhetag) return 'An diesem Tag ist Ruhetag. Bitte wählen Sie einen anderen Tag.'
  const sonder = antonioSondertagHeute(lokal.urlaube, datum)
  if (sonder && sonder.art !== 'hinweis') {
    return sonder.text.trim() || (sonder.art === 'feiertag' ? 'An diesem Tag ist Feiertag. Bitte wählen Sie einen anderen Tag.' : 'An diesem Tag ist das Lokal geschlossen. Bitte wählen Sie einen anderen Tag.')
  }
  const min = minuten(uhrzeit)
  if (min < 0) return 'Bitte eine Uhrzeit wählen.'
  const inZeit = lokal.slots.some((s) => min >= minuten(s.von) && min < minuten(s.bis))
  if (!inZeit) return 'Bitte eine Uhrzeit innerhalb der Öffnungszeiten wählen.'
  if (tag === heute) {
    const jetztMin = jetzt.getHours() * 60 + jetzt.getMinutes()
    if (min <= jetztMin) return 'Diese Uhrzeit ist bereits vergangen. Bitte eine spätere Uhrzeit wählen.'
  }
  return ''
}

function text(wert: unknown, fallback = ''): string {
  return typeof wert === 'string' ? wert : fallback
}

function mergeAnfrage(roh: unknown): AntonioAnfrage | null {
  if (!roh || typeof roh !== 'object') return null
  const a = roh as Partial<AntonioAnfrage>
  const name = text(a.name).trim()
  const telefon = text(a.telefon).trim()
  const tag = text(a.tag).trim()
  if (!name || !telefon || !tag) return null
  const statusRoh = text((roh as { status?: unknown }).status)
  const zeilen = antonioBestellzeilenAusRoh((roh as { zeilen?: unknown }).zeilen)
  const summeStand = antonioTischSumme(zeilen)
  return {
    id: text(a.id) || `an-${Date.now()}`,
    erstellt: text(a.erstellt) || new Date().toISOString(),
    name,
    telefon,
    tag,
    uhrzeit: text(a.uhrzeit),
    personen: text(a.personen) || '2',
    notiz: text(a.notiz),
    status: statusRoh === 'bestaetigt' || statusRoh === 'fertig' ? 'bestaetigt' : 'neu',
    zeilen,
    summe: zeilen.length === 0 ? '' : (text((roh as { summe?: unknown }).summe) || summeStand.text),
  }
}

export function antonioAnfrageVorbestellHinweis(anfrage: Pick<AntonioAnfrage, 'zeilen' | 'summe'>): string {
  if (!anfrage.zeilen.length) return ''
  const stand = antonioTischSumme(anfrage.zeilen)
  const extra = stand.zweiGroessen ? ' · Getränke mit zwei Größen gesondert' : ''
  return `Vorbestellt: ${antonioVorbestellZeilenText(anfrage.zeilen)} · ${anfrage.summe || stand.text}${extra}`
}

export function loadAntonioAnfragen(): AntonioAnfrage[] {
  try {
    const raw = localStorage.getItem(ANTONIO_ANFRAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(mergeAnfrage).filter((a): a is AntonioAnfrage => a != null)
  } catch {
    return []
  }
}

function schreiben(liste: AntonioAnfrage[]): void {
  localStorage.setItem(ANTONIO_ANFRAGE_KEY, JSON.stringify(liste))
  window.dispatchEvent(new Event(ANTONIO_ANFRAGE_EVENT))
}

export function saveAntonioAnfrage(
  anfrage: Omit<AntonioAnfrage, 'zeilen' | 'summe'> & Partial<Pick<AntonioAnfrage, 'zeilen' | 'summe'>>,
): AntonioAnfrage {
  const sauber = mergeAnfrage(anfrage)
  if (!sauber) throw new Error('Anfrage unvollständig')
  const liste = loadAntonioAnfragen()
  schreiben([sauber, ...liste.filter((a) => a.id !== sauber.id)])
  merkeAntonioKunde({
    name: sauber.name,
    telefon: sauber.telefon,
    art: 'anfrage',
    text: `Tisch ${sauber.tag} um ${sauber.uhrzeit}, ${sauber.personen} Personen${sauber.zeilen.length ? ` · ${antonioAnfrageVorbestellHinweis(sauber)}` : ''}${sauber.notiz ? ` · ${sauber.notiz}` : ''} · wartet auf Bestätigung`,
    zeit: sauber.erstellt,
  })
  merkeAntonioGastAnfrage(sauber.id)
  merkeAntonioGastTelefon(sauber.telefon, sauber.erstellt)
  merkeAntonioProtokoll({
    art: 'anfrage',
    aktion: 'eingegangen',
    bezugId: sauber.id,
    gastName: sauber.name,
    gastTelefon: sauber.telefon,
    wer: sauber.name,
    werArt: 'gast',
    text: `Tisch ${sauber.tag} um ${sauber.uhrzeit}, ${sauber.personen} Personen`,
  })
  return sauber
}

export function setAntonioAnfrageStatus(id: string, status: AntonioAnfrageStatus): void {
  const vorher = loadAntonioAnfragen().find((a) => a.id === id)
  schreiben(loadAntonioAnfragen().map((a) => (a.id === id ? { ...a, status } : a)))
  if (vorher && vorher.status !== status) {
    merkeAntonioProtokoll({
      art: 'anfrage',
      aktion: status === 'bestaetigt' ? 'bestaetigt' : 'wieder-warten',
      bezugId: vorher.id,
      gastName: vorher.name,
      gastTelefon: vorher.telefon,
      werArt: 'team',
      text: `Tisch ${vorher.tag} um ${vorher.uhrzeit}, ${vorher.personen} Personen`,
    })
  }
  if (vorher && status === 'bestaetigt' && vorher.status !== 'bestaetigt') {
    merkeAntonioKunde({
      name: vorher.name,
      telefon: vorher.telefon,
      art: 'anfrage',
      text: `Tisch bestätigt: ${vorher.tag} um ${vorher.uhrzeit}, ${vorher.personen} Personen${vorher.zeilen.length ? ` · ${antonioAnfrageVorbestellHinweis(vorher)}` : ''}`,
    })
  }
}

export function merkeAntonioGastAnfrage(id: string): void {
  localStorage.setItem(ANTONIO_GAST_ANFRAGE_KEY, id)
}

export function antonioGastAnfrageZuruecksetzen(): void {
  localStorage.removeItem(ANTONIO_GAST_ANFRAGE_KEY)
}

export function loadAntonioGastAnfrage(): AntonioAnfrage | null {
  try {
    const id = localStorage.getItem(ANTONIO_GAST_ANFRAGE_KEY)
    if (!id) return null
    return loadAntonioAnfragen().find((a) => a.id === id) ?? null
  } catch {
    return null
  }
}

export function antonioAnfrageStandText(status: AntonioAnfrageStatus): string {
  return status === 'bestaetigt' ? 'Ihre Reservierung ist bestätigt' : 'Ihre Reservierung ist eingegangen'
}

export function removeAntonioAnfrage(id: string): void {
  const vorher = loadAntonioAnfragen().find((a) => a.id === id)
  schreiben(loadAntonioAnfragen().filter((a) => a.id !== id))
  if (vorher) {
    merkeAntonioProtokoll({
      art: 'anfrage',
      aktion: 'geloescht',
      bezugId: vorher.id,
      gastName: vorher.name,
      gastTelefon: vorher.telefon,
      werArt: 'team',
      text: `Tisch ${vorher.tag} um ${vorher.uhrzeit}`,
    })
  }
}

export function antonioNeueAnfrageId(): string {
  return `an-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}
