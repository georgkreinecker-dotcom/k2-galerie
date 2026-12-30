/**
 * Ristorante Antonio – Protokoll für Reservierung und Bestellung.
 * Eigener Key, niemals K2-/ök2-/VK2-Daten.
 * Laden schreibt nichts zurück. Schreiben nur nach einer Tat.
 * Löschen einer Reservierung löscht das Protokoll nicht.
 */

import { ANTONIO_HANDY_QUERY } from '../config/ristoranteAntonio'
import { antonioPaechterVonHandy, loadAntonioInhalt, type AntonioTeamMitglied } from './antonioInhalt'

export const ANTONIO_PROTOKOLL_KEY = 'ristorante-antonio-protokoll'
export const ANTONIO_PROTOKOLL_EVENT = 'antonio-protokoll-updated'
export const ANTONIO_ADMIN_WER_KEY = 'ristorante-antonio-admin-wer'
export const ANTONIO_ADMIN_HANDY_KEY = 'ristorante-antonio-admin-handy'

export type AntonioProtokollArt = 'anfrage' | 'bestellung'
export type AntonioProtokollAktion = 'eingegangen' | 'bestaetigt' | 'wieder-warten' | 'geloescht'
export type AntonioProtokollWerArt = 'gast' | 'team'

export type AntonioProtokollEintrag = {
  id: string
  zeit: string
  art: AntonioProtokollArt
  aktion: AntonioProtokollAktion
  bezugId: string
  gastName: string
  gastTelefon: string
  wer: string
  werArt: AntonioProtokollWerArt
  text: string
}

function text(wert: unknown, fallback = ''): string {
  return typeof wert === 'string' ? wert : fallback
}

function mergeEintrag(roh: unknown): AntonioProtokollEintrag | null {
  if (!roh || typeof roh !== 'object') return null
  const e = roh as Partial<AntonioProtokollEintrag>
  const art = e.art === 'bestellung' ? 'bestellung' : e.art === 'anfrage' ? 'anfrage' : null
  const aktion = e.aktion === 'eingegangen' || e.aktion === 'bestaetigt' || e.aktion === 'wieder-warten' || e.aktion === 'geloescht'
    ? e.aktion
    : null
  if (!art || !aktion) return null
  const gastName = text(e.gastName).trim()
  if (!gastName) return null
  return {
    id: text(e.id) || `pr-${Date.now()}`,
    zeit: text(e.zeit) || new Date().toISOString(),
    art,
    aktion,
    bezugId: text(e.bezugId),
    gastName,
    gastTelefon: text(e.gastTelefon).trim(),
    wer: text(e.wer).trim() || (e.werArt === 'gast' ? gastName : 'Team'),
    werArt: e.werArt === 'gast' ? 'gast' : 'team',
    text: text(e.text).trim(),
  }
}

export function loadAntonioProtokoll(): AntonioProtokollEintrag[] {
  try {
    const raw = localStorage.getItem(ANTONIO_PROTOKOLL_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(mergeEintrag).filter((e): e is AntonioProtokollEintrag => e != null)
  } catch {
    return []
  }
}

export function antonioProtokollFuer(bezugId: string): AntonioProtokollEintrag[] {
  return loadAntonioProtokoll().filter((e) => e.bezugId === bezugId)
}

export function antonioProtokollAktionText(aktion: AntonioProtokollAktion): string {
  if (aktion === 'eingegangen') return 'eingegangen'
  if (aktion === 'bestaetigt') return 'bestätigt'
  if (aktion === 'wieder-warten') return 'wieder warten'
  return 'gelöscht'
}

export function antonioProtokollZeile(eintrag: AntonioProtokollEintrag): string {
  const wann = eintrag.zeit.slice(0, 16).replace('T', ' ')
  const art = eintrag.art === 'anfrage' ? 'Reservierung' : 'Bestellung'
  return `${wann} · ${eintrag.wer} · ${art} ${antonioProtokollAktionText(eintrag.aktion)} · ${eintrag.gastName}`
}

export function loadAntonioAdminHandy(): string {
  try {
    return (localStorage.getItem(ANTONIO_ADMIN_HANDY_KEY) || '').trim()
  } catch {
    return ''
  }
}

/** QR trägt die Pächter-Kennung. Die Nummer kommt aus den Stammdaten. */
export function antonioPaechterAusQr(
  suche: string,
  team: AntonioTeamMitglied[] = loadAntonioInhalt().team,
): AntonioTeamMitglied | null {
  const roh = suche.startsWith('?') ? suche.slice(1) : suche
  const id = new URLSearchParams(roh).get(ANTONIO_HANDY_QUERY)?.trim() || ''
  if (!id) return null
  return team.find((person) => person.id === id) ?? null
}

export function saveAntonioAdminHandyAusQr(suche: string): string {
  const person = antonioPaechterAusQr(suche)
  if (!person) return ''
  return saveAntonioAdminHandy(person.telefon)
}

export function saveAntonioAdminHandy(telefon: string): string {
  const sauber = telefon.trim()
  if (!sauber) {
    localStorage.removeItem(ANTONIO_ADMIN_HANDY_KEY)
    saveAntonioAdminWer('')
    return ''
  }
  const person = antonioPaechterVonHandy(sauber, loadAntonioInhalt().team)
  if (!person) return ''
  localStorage.setItem(ANTONIO_ADMIN_HANDY_KEY, person.telefon.trim() || sauber)
  saveAntonioAdminWer(person.name)
  return person.name.trim()
}

export function loadAntonioAdminWer(): string {
  try {
    const handy = loadAntonioAdminHandy()
    if (!handy) return ''
    const person = antonioPaechterVonHandy(handy, loadAntonioInhalt().team)
    return person?.name.trim() || ''
  } catch {
    return ''
  }
}

/** Mac und Rechner: kein iPhone, iPad, Android. */
export function antonioAdminIstMac(): boolean {
  if (typeof navigator === 'undefined') return true
  return !/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
}

/**
 * Wer die Tat im Protokoll steht.
 * Handy: Duli oder Toni. Mac: Georg, auch ohne deren Handy.
 */
export function loadAntonioAdminWerFuerTat(): string {
  if (antonioAdminIstMac()) return 'Georg'
  return loadAntonioAdminWer()
}

export function antonioAdminDarfTeamTat(): boolean {
  return Boolean(loadAntonioAdminWerFuerTat())
}

export type AntonioAlltagBegruessung = {
  titel: string
  satz: string
}

/** Tageszeit für die Begrüßung. Morgen 5–10, Tag 11–17, sonst Abend. */
export function antonioTagesgruss(stunde: number): string {
  if (stunde >= 5 && stunde < 11) return 'Guten Morgen'
  if (stunde >= 11 && stunde < 18) return 'Guten Tag'
  return 'Guten Abend'
}

/**
 * Begrüßung im Alltag, nur wenn das Handy schon Duli oder Toni erkannt hat.
 * Name kommt von außen aus loadAntonioAdminWer. Keine zweite Identitätslogik.
 */
export function antonioAlltagBegruessung(eingabe: {
  name: string
  stunde?: number
  ruhetag?: boolean
  wartend?: number
}): AntonioAlltagBegruessung | null {
  const name = eingabe.name.trim()
  if (!name) return null
  const stunde = eingabe.stunde ?? new Date().getHours()
  const wartend = eingabe.wartend ?? 0
  let satz = 'Schön, dass du da bist. Der Tag kann ruhig anlaufen.'
  if (wartend === 1) satz = 'Es wartet noch eine Bestätigung.'
  else if (wartend > 1) satz = `Es warten noch ${wartend} Bestätigungen.`
  else if (eingabe.ruhetag) satz = 'Heute ist Ruhetag. Der Alltag bleibt trotzdem übersichtlich.'
  return {
    titel: `${antonioTagesgruss(stunde)}, ${name}.`,
    satz,
  }
}

export function saveAntonioAdminWer(name: string): void {
  const sauber = name.trim()
  if (!sauber) {
    localStorage.removeItem(ANTONIO_ADMIN_WER_KEY)
    return
  }
  localStorage.setItem(ANTONIO_ADMIN_WER_KEY, sauber)
}

export function merkeAntonioProtokoll(eingabe: {
  art: AntonioProtokollArt
  aktion: AntonioProtokollAktion
  bezugId: string
  gastName: string
  gastTelefon: string
  wer?: string
  werArt: AntonioProtokollWerArt
  text?: string
}): AntonioProtokollEintrag | null {
  const gastName = eingabe.gastName.trim()
  if (!gastName) return null
  const wer = (eingabe.wer ?? (eingabe.werArt === 'gast' ? gastName : loadAntonioAdminWerFuerTat())).trim()
  if (eingabe.werArt === 'team' && !wer) return null
  const eintrag: AntonioProtokollEintrag = {
    id: `pr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    zeit: new Date().toISOString(),
    art: eingabe.art,
    aktion: eingabe.aktion,
    bezugId: eingabe.bezugId,
    gastName,
    gastTelefon: eingabe.gastTelefon.trim(),
    wer: wer || gastName,
    werArt: eingabe.werArt,
    text: (eingabe.text ?? '').trim(),
  }
  const liste = loadAntonioProtokoll()
  localStorage.setItem(ANTONIO_PROTOKOLL_KEY, JSON.stringify([eintrag, ...liste]))
  window.dispatchEvent(new Event(ANTONIO_PROTOKOLL_EVENT))
  return eintrag
}
