/**
 * Ristorante Antonio – Kalender und einfache Statistik.
 * Liest nur vorhandene Listen. Schreibt nichts.
 */

import { antonioTagIso } from '../config/ristoranteAntonio'
import type { AntonioAnfrage } from './antonioAnfrage'
import type { AntonioBestellung, AntonioBestellzeile } from './antonioBestellung'
import { antonioFeedbackAnalyse } from './antonioFeedback'
import type { AntonioFeedback } from './antonioFeedback'
import type { AntonioKunde } from './antonioKunden'
import { antonioIstStammgast } from './antonioGastStand'

export const ANTONIO_KALENDER_WOCHENTAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'] as const

export const ANTONIO_MONATSNAMEN = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
] as const

export type AntonioKalenderTag = {
  iso: string
  tag: number
  imMonat: boolean
  heute: boolean
  ruhetag: boolean
  anzahl: number
  wartet: number
  personen: number
}

export type AntonioSpeiseZahl = {
  name: string
  anzahl: number
}

export type AntonioKundenStatistik = {
  gaeste: number
  stamm: number
  neu30: number
}

export type AntonioSpeisenStatistik = {
  portionen: number
  beliebt: AntonioSpeiseZahl[]
}

function personenZahl(wert: string): number {
  const n = Number(String(wert).replace(',', '.'))
  if (!Number.isFinite(n) || n < 1) return 1
  return Math.round(n)
}

function monatStartMontag(jahr: number, monat0: number): Date {
  const erster = new Date(jahr, monat0, 1)
  const wochentag = erster.getDay()
  const zurueck = wochentag === 0 ? 6 : wochentag - 1
  return new Date(jahr, monat0, 1 - zurueck)
}

export function antonioKalenderMonat(
  jahr: number,
  monat0: number,
  anfragen: readonly AntonioAnfrage[],
  ruhetag: number,
  jetzt = new Date(),
): AntonioKalenderTag[] {
  const start = monatStartMontag(jahr, monat0)
  const heute = antonioTagIso(jetzt)
  const tage: AntonioKalenderTag[] = []
  for (let i = 0; i < 42; i += 1) {
    const datum = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    const iso = antonioTagIso(datum)
    const amTag = anfragen.filter((a) => a.tag === iso)
    tage.push({
      iso,
      tag: datum.getDate(),
      imMonat: datum.getMonth() === monat0,
      heute: iso === heute,
      ruhetag: datum.getDay() === ruhetag,
      anzahl: amTag.length,
      wartet: amTag.filter((a) => a.status === 'neu').length,
      personen: amTag.reduce((summe, a) => summe + personenZahl(a.personen), 0),
    })
  }
  return tage
}

export function antonioAnfragenAmTag(anfragen: readonly AntonioAnfrage[], tag: string): AntonioAnfrage[] {
  return anfragen
    .filter((a) => a.tag === tag)
    .slice()
    .sort((a, b) => a.uhrzeit.localeCompare(b.uhrzeit) || a.name.localeCompare(b.name, 'de'))
}

function speisenDazu(ziel: Map<string, number>, zeilen: readonly AntonioBestellzeile[]) {
  for (const zeile of zeilen) {
    const name = zeile.name.trim()
    if (!name || zeile.anzahl < 1) continue
    ziel.set(name, (ziel.get(name) ?? 0) + zeile.anzahl)
  }
}

export function antonioSpeisenStatistik(
  anfragen: readonly AntonioAnfrage[],
  bestellungen: readonly AntonioBestellung[],
  limit = 5,
): AntonioSpeisenStatistik {
  const zahlen = new Map<string, number>()
  for (const anfrage of anfragen) speisenDazu(zahlen, anfrage.zeilen)
  for (const bestellung of bestellungen) speisenDazu(zahlen, bestellung.zeilen)
  const beliebt = [...zahlen.entries()]
    .map(([name, anzahl]) => ({ name, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl || a.name.localeCompare(b.name, 'de'))
    .slice(0, Math.max(1, limit))
  const portionen = [...zahlen.values()].reduce((summe, n) => summe + n, 0)
  return { portionen, beliebt }
}

export function antonioKundenStatistik(kunden: readonly AntonioKunde[], jetzt = new Date()): AntonioKundenStatistik {
  const grenze = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - 30).toISOString()
  return {
    gaeste: kunden.length,
    stamm: kunden.filter((k) => antonioIstStammgast(k)).length,
    neu30: kunden.filter((k) => k.zuerst >= grenze).length,
  }
}

export function antonioFeedbackKurz(liste: readonly AntonioFeedback[]) {
  return antonioFeedbackAnalyse(liste)
}
