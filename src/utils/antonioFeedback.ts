/**
 * Ristorante Antonio – Feedback und Kontaktdaten vom Tisch.
 * Eigener Key, niemals K2-/ök2-/VK2-Daten.
 * Laden schreibt nichts zurück. Speichern nur nach Klick.
 */

import { merkeAntonioKunde } from './antonioKunden'

export const ANTONIO_FEEDBACK_KEY = 'ristorante-antonio-feedback'
export const ANTONIO_FEEDBACK_EVENT = 'antonio-feedback-updated'

export type AntonioFeedbackStatus = 'neu' | 'fertig'

export type AntonioWiederkommen = '' | 'ja' | 'vielleicht' | 'nein'

export type AntonioFeedback = {
  id: string
  erstellt: string
  name: string
  telefon: string
  email: string
  sterne: number
  essen: number
  service: number
  ambiente: number
  wiederkommen: AntonioWiederkommen
  text: string
  status: AntonioFeedbackStatus
}

function text(wert: unknown, fallback = ''): string {
  return typeof wert === 'string' ? wert : fallback
}

function sterneZahl(wert: unknown): number {
  const n = typeof wert === 'number' ? wert : Number(wert)
  if (!Number.isFinite(n)) return 0
  return Math.min(5, Math.max(0, Math.round(n)))
}

function wiederkommenWert(wert: unknown): AntonioWiederkommen {
  return wert === 'ja' || wert === 'vielleicht' || wert === 'nein' ? wert : ''
}

export function antonioWiederkommenText(wert: AntonioWiederkommen): string {
  if (wert === 'ja') return 'Kommt wieder'
  if (wert === 'vielleicht') return 'Vielleicht wieder'
  if (wert === 'nein') return 'Kommt eher nicht wieder'
  return ''
}

export type AntonioFeedbackSchnitt = {
  wert: number | null
  anzahl: number
}

export type AntonioFeedbackAnalyse = {
  anzahl: number
  neu: number
  fertig: number
  besuch: AntonioFeedbackSchnitt
  essen: AntonioFeedbackSchnitt
  service: AntonioFeedbackSchnitt
  ambiente: AntonioFeedbackSchnitt
  wiederJa: number
  wiederVielleicht: number
  wiederNein: number
  wiederAnzahl: number
  schwachstelle: string
  texte: { name: string; text: string; erstellt: string }[]
}

function schnittAus(werte: number[]): AntonioFeedbackSchnitt {
  if (werte.length === 0) return { wert: null, anzahl: 0 }
  const summe = werte.reduce((acc, n) => acc + n, 0)
  return { wert: Math.round((summe / werte.length) * 10) / 10, anzahl: werte.length }
}

export function antonioSchnittText(schnitt: AntonioFeedbackSchnitt): string {
  if (schnitt.wert == null) return '–'
  return schnitt.wert.toFixed(1).replace('.', ',')
}

export function antonioFeedbackAnalyse(liste: readonly AntonioFeedback[]): AntonioFeedbackAnalyse {
  const besuch = schnittAus(liste.map((f) => f.sterne).filter((n) => n > 0))
  const essen = schnittAus(liste.map((f) => f.essen).filter((n) => n > 0))
  const service = schnittAus(liste.map((f) => f.service).filter((n) => n > 0))
  const ambiente = schnittAus(liste.map((f) => f.ambiente).filter((n) => n > 0))
  const punkte = [
    { name: 'Besuch', schnitt: besuch },
    { name: 'Essen', schnitt: essen },
    { name: 'Service', schnitt: service },
    { name: 'Ambiente', schnitt: ambiente },
  ].filter((p) => p.schnitt.wert != null)
  let schwachstelle = ''
  if (punkte.length > 0) {
    const tief = Math.min(...punkte.map((p) => p.schnitt.wert as number))
    schwachstelle = punkte.filter((p) => p.schnitt.wert === tief).map((p) => p.name).join(', ')
  }
  return {
    anzahl: liste.length,
    neu: liste.filter((f) => f.status === 'neu').length,
    fertig: liste.filter((f) => f.status === 'fertig').length,
    besuch,
    essen,
    service,
    ambiente,
    wiederJa: liste.filter((f) => f.wiederkommen === 'ja').length,
    wiederVielleicht: liste.filter((f) => f.wiederkommen === 'vielleicht').length,
    wiederNein: liste.filter((f) => f.wiederkommen === 'nein').length,
    wiederAnzahl: liste.filter((f) => f.wiederkommen !== '').length,
    schwachstelle,
    texte: liste.filter((f) => f.text).map((f) => ({ name: f.name, text: f.text, erstellt: f.erstellt })),
  }
}

export function antonioFeedbackSuche(
  liste: readonly AntonioFeedback[],
  suche: string,
  stand: 'alle' | AntonioFeedbackStatus,
): AntonioFeedback[] {
  const q = suche.trim().toLowerCase()
  return liste.filter((f) => {
    if (stand !== 'alle' && f.status !== stand) return false
    if (!q) return true
    return `${f.name} ${f.telefon} ${f.email} ${f.text}`.toLowerCase().includes(q)
  })
}

export function antonioFeedbackZeilen(f: AntonioFeedback): string[] {
  const zeilen: string[] = []
  if (f.sterne) zeilen.push(`Besuch ${f.sterne} von 5`)
  if (f.essen) zeilen.push(`Essen ${f.essen} von 5`)
  if (f.service) zeilen.push(`Service ${f.service} von 5`)
  if (f.ambiente) zeilen.push(`Ambiente ${f.ambiente} von 5`)
  const wieder = antonioWiederkommenText(f.wiederkommen)
  if (wieder) zeilen.push(wieder)
  if (f.text) zeilen.push(f.text)
  return zeilen
}

function mergeFeedback(roh: unknown): AntonioFeedback | null {
  if (!roh || typeof roh !== 'object') return null
  const f = roh as Partial<AntonioFeedback>
  const name = text(f.name).trim()
  const telefon = text(f.telefon).trim()
  if (!name || !telefon) return null
  return {
    id: text(f.id) || `fb-${Date.now()}`,
    erstellt: text(f.erstellt) || new Date().toISOString(),
    name,
    telefon,
    email: text(f.email).trim(),
    sterne: sterneZahl(f.sterne),
    essen: sterneZahl(f.essen),
    service: sterneZahl(f.service),
    ambiente: sterneZahl(f.ambiente),
    wiederkommen: wiederkommenWert(f.wiederkommen),
    text: text(f.text).trim(),
    status: f.status === 'fertig' ? 'fertig' : 'neu',
  }
}

export function loadAntonioFeedback(): AntonioFeedback[] {
  try {
    const raw = localStorage.getItem(ANTONIO_FEEDBACK_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(mergeFeedback).filter((f): f is AntonioFeedback => f != null)
  } catch {
    return []
  }
}

function schreiben(liste: AntonioFeedback[]): void {
  localStorage.setItem(ANTONIO_FEEDBACK_KEY, JSON.stringify(liste))
  window.dispatchEvent(new Event(ANTONIO_FEEDBACK_EVENT))
}

export function saveAntonioTischGast(eingabe: {
  name: string
  telefon: string
  email?: string
  sterne?: number
  essen?: number
  service?: number
  ambiente?: number
  wiederkommen?: AntonioWiederkommen
  text?: string
}): { kontakt: boolean; feedback: AntonioFeedback | null } {
  const name = eingabe.name.trim()
  const telefon = eingabe.telefon.trim()
  const email = (eingabe.email ?? '').trim()
  const sterne = sterneZahl(eingabe.sterne)
  const essen = sterneZahl(eingabe.essen)
  const service = sterneZahl(eingabe.service)
  const ambiente = sterneZahl(eingabe.ambiente)
  const wiederkommen = wiederkommenWert(eingabe.wiederkommen)
  const meinung = (eingabe.text ?? '').trim()
  if (!name || !telefon) throw new Error('Name und Telefon fehlen')
  const zeit = new Date().toISOString()
  const hatFeedback = sterne > 0 || essen > 0 || service > 0 || ambiente > 0 || wiederkommen !== '' || meinung.length > 0
  const kurz = {
    id: '',
    erstellt: zeit,
    name,
    telefon,
    email,
    sterne,
    essen,
    service,
    ambiente,
    wiederkommen,
    text: meinung,
    status: 'neu' as const,
  }
  merkeAntonioKunde({
    name,
    telefon,
    email,
    art: hatFeedback ? 'feedback' : 'kontakt',
    text: hatFeedback
      ? `Feedback · ${antonioFeedbackZeilen(kurz).join(' · ')}`
      : `Daten hinterlassen${email ? ` · ${email}` : ''}`,
    zeit,
  })
  if (!hatFeedback) return { kontakt: true, feedback: null }
  const feedback: AntonioFeedback = {
    ...kurz,
    id: antonioNeueFeedbackId(),
  }
  const liste = loadAntonioFeedback()
  schreiben([feedback, ...liste])
  return { kontakt: true, feedback }
}

export function setAntonioFeedbackStatus(id: string, status: AntonioFeedbackStatus): void {
  schreiben(loadAntonioFeedback().map((f) => (f.id === id ? { ...f, status } : f)))
}

export function removeAntonioFeedback(id: string): void {
  schreiben(loadAntonioFeedback().filter((f) => f.id !== id))
}

export function antonioNeueFeedbackId(): string {
  return `fb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}
