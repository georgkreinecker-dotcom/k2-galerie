/**
 * Ristorante Antonio – kleine monatliche Benützungsgebühr.
 * Nur bestätigte Vorgänge. 2 % auf Bestellung, 10 Cent pro Platz ohne Bestellung.
 * Eine Rechnung, viele Aufrufer. Keine K2-/ök2-/VK2-Daten.
 */

import type { AntonioAnfrage } from './antonioAnfrage'
import {
  antonioAbholSumme,
  antonioPreisEuro,
  antonioSummeText,
  antonioTischSumme,
  type AntonioBestellung,
  type AntonioBestellzeile,
} from './antonioBestellung'

export const ANTONIO_LIZENZ_BESTELL_SATZ = 0.02
export const ANTONIO_LIZENZ_PLATZ_EURO = 0.1

/** Anzeige der Sätze. Eine Quelle für Admin, Rechnung und Marketing. */
export function antonioLizenzBestellSatzText(): string {
  return `${Math.round(ANTONIO_LIZENZ_BESTELL_SATZ * 100)} %`
}

export function antonioLizenzPlatzSatzText(): string {
  const cent = Math.round(ANTONIO_LIZENZ_PLATZ_EURO * 100)
  if (cent === 100) return '1 €'
  return `${cent} Cent`
}

/** Aussteller der Monatsrechnung. Eine Quelle, keine K2-Stammdaten und keine K2-IBAN. */
export const ANTONIO_LIZENZ_AUSSTELLER_NAME = 'Georg Kreinecker'
export const ANTONIO_LIZENZ_AUSSTELLER_FIRMA = 'kgm solution'
export const ANTONIO_LIZENZ_AUSSTELLER_EMAIL = 'georg.kreinecker@kgm.at'

export type AntonioLizenzZeile = {
  id: string
  art: 'abholung' | 'tisch-bestellung' | 'tisch-platz'
  tag: string
  name: string
  text: string
  grundlageEuro: number
  gebuehrEuro: number
}

export type AntonioLizenzMonat = {
  monat: string
  zeilen: AntonioLizenzZeile[]
  bestellSummeEuro: number
  bestellGebuehrEuro: number
  plaetze: number
  platzGebuehrEuro: number
  gesamtEuro: number
}

function rundCent(wert: number): number {
  return Math.round(wert * 100) / 100
}

function personenZahl(wert: string): number {
  const n = Number(String(wert).replace(',', '.'))
  if (!Number.isFinite(n) || n < 1) return 1
  return Math.round(n)
}

export function antonioSummeEuro(summe: string, zeilen: readonly AntonioBestellzeile[] = []): number {
  if (zeilen.length > 0) {
    const ausZeilen = zeilen.reduce((acc, z) => {
      const preis = antonioPreisEuro(z.preis)
      return preis == null ? acc : acc + preis * z.anzahl
    }, 0)
    if (ausZeilen > 0) return rundCent(ausZeilen)
  }
  const treffer = String(summe || '').replace(/\s/g, '').match(/(\d+),(\d{2})/)
  if (!treffer) return 0
  return Number(treffer[1]) + Number(treffer[2]) / 100
}

export function antonioLizenzMonatIso(jetzt = new Date()): string {
  return `${jetzt.getFullYear()}-${String(jetzt.getMonth() + 1).padStart(2, '0')}`
}

export function antonioLizenzMonatGueltig(roh: string | null | undefined): string {
  const wert = String(roh || '').trim()
  return /^\d{4}-\d{2}$/.test(wert) ? wert : antonioLizenzMonatIso()
}

export function antonioLizenzMonatTitel(monat: string): string {
  const [jahr, monatNr] = antonioLizenzMonatGueltig(monat).split('-')
  const namen = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
  ]
  const idx = Number(monatNr) - 1
  return `${namen[idx] || monatNr} ${jahr}`
}

function imMonat(tag: string, monat: string): boolean {
  return String(tag || '').startsWith(monat)
}

function bestellGebuehr(summeEuro: number): number {
  return rundCent(summeEuro * ANTONIO_LIZENZ_BESTELL_SATZ)
}

export function antonioLizenzMonatRechnung(
  monatRoh: string,
  anfragen: readonly AntonioAnfrage[],
  bestellungen: readonly AntonioBestellung[],
): AntonioLizenzMonat {
  const monat = antonioLizenzMonatGueltig(monatRoh)
  const zeilen: AntonioLizenzZeile[] = []

  for (const bestellung of bestellungen) {
    if (bestellung.status !== 'bestaetigt' || !imMonat(bestellung.tag, monat)) continue
    const grundlageEuro = antonioSummeEuro(bestellung.summe || antonioAbholSumme(bestellung.zeilen), bestellung.zeilen)
    zeilen.push({
      id: `abholung-${bestellung.id}`,
      art: 'abholung',
      tag: bestellung.tag,
      name: bestellung.name,
      text: `Abholung ${bestellung.tag} · ${antonioSummeText(grundlageEuro)}`,
      grundlageEuro,
      gebuehrEuro: bestellGebuehr(grundlageEuro),
    })
  }

  for (const anfrage of anfragen) {
    if (anfrage.status !== 'bestaetigt' || !imMonat(anfrage.tag, monat)) continue
    if (anfrage.zeilen.length > 0) {
      const grundlageEuro = antonioSummeEuro(anfrage.summe || antonioTischSumme(anfrage.zeilen).text, anfrage.zeilen)
      zeilen.push({
        id: `tisch-bestellung-${anfrage.id}`,
        art: 'tisch-bestellung',
        tag: anfrage.tag,
        name: anfrage.name,
        text: `Tisch mit Bestellung ${anfrage.tag} · ${antonioSummeText(grundlageEuro)}`,
        grundlageEuro,
        gebuehrEuro: bestellGebuehr(grundlageEuro),
      })
      continue
    }
    const plaetze = personenZahl(anfrage.personen)
    zeilen.push({
      id: `tisch-platz-${anfrage.id}`,
      art: 'tisch-platz',
      tag: anfrage.tag,
      name: anfrage.name,
      text: `Tisch ohne Bestellung ${anfrage.tag} · ${plaetze} ${plaetze === 1 ? 'Platz' : 'Plätze'}`,
      grundlageEuro: plaetze,
      gebuehrEuro: rundCent(plaetze * ANTONIO_LIZENZ_PLATZ_EURO),
    })
  }

  zeilen.sort((a, b) => a.tag.localeCompare(b.tag) || a.name.localeCompare(b.name, 'de'))

  const bestellZeilen = zeilen.filter((z) => z.art !== 'tisch-platz')
  const platzZeilen = zeilen.filter((z) => z.art === 'tisch-platz')
  const bestellSummeEuro = rundCent(bestellZeilen.reduce((s, z) => s + z.grundlageEuro, 0))
  const bestellGebuehrEuro = rundCent(bestellZeilen.reduce((s, z) => s + z.gebuehrEuro, 0))
  const plaetze = platzZeilen.reduce((s, z) => s + z.grundlageEuro, 0)
  const platzGebuehrEuro = rundCent(platzZeilen.reduce((s, z) => s + z.gebuehrEuro, 0))

  return {
    monat,
    zeilen,
    bestellSummeEuro,
    bestellGebuehrEuro,
    plaetze,
    platzGebuehrEuro,
    gesamtEuro: rundCent(bestellGebuehrEuro + platzGebuehrEuro),
  }
}

export function antonioLizenzBetragText(euro: number): string {
  return antonioSummeText(euro)
}

export function antonioLizenzRechnungNr(monat: string): string {
  return `RE-ANT-${antonioLizenzMonatGueltig(monat)}`
}

/** Stabiles Rechnungsdatum: letzter Tag des abgerechneten Monats. */
export function antonioLizenzRechnungDatum(monat: string): string {
  const [jahr, monatNr] = antonioLizenzMonatGueltig(monat).split('-').map((teil) => Number(teil))
  const letzter = new Date(jahr, monatNr, 0)
  return letzter.toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
