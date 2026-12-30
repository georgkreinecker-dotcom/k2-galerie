/**
 * Ristorante Antonio – Stammgast, letzter Besuch, letzte Aktion.
 * Eine Quelle für Kundenseite und Admin. Liest nur. Schreibt nichts.
 * Nummer nur von diesem Gerät, nie nach Namen raten.
 */

import { loadAntonioAnfragen, loadAntonioGastAnfrage, type AntonioAnfrage } from './antonioAnfrage'
import {
  loadAntonioBestellungen,
  loadAntonioGastBestellung,
  type AntonioBestellung,
} from './antonioBestellung'
import {
  antonioKundeNachTelefon,
  antonioTelefonNorm,
  loadAntonioGastTelefon,
  type AntonioKunde,
  type AntonioKundenEintrag,
} from './antonioKunden'

export const ANTONIO_STAMMGAST_AB = 2

export type AntonioLetzteAktionArt = 'anfrage' | 'bestellung'

export type AntonioLetzteAktion = {
  art: AntonioLetzteAktionArt
  zeit: string
  gerichte: string[]
}

export type AntonioKundeStand = {
  telefon: string
  telefonNorm: string
  kunde: AntonioKunde | null
  besuche: number
  stammgast: boolean
  letzterBesuch: string
  letzteAktion: AntonioLetzteAktion | null
}

export function antonioIstBesuchEintrag(eintrag: AntonioKundenEintrag): boolean {
  if (eintrag.art === 'anfrage') return !eintrag.text.startsWith('Tisch bestätigt')
  if (eintrag.art === 'bestellung') return !eintrag.text.startsWith('Bestellung bestätigt')
  return false
}

export function antonioKundeBesuche(kunde: AntonioKunde): number {
  return kunde.verlauf.filter(antonioIstBesuchEintrag).length
}

export function antonioIstStammgast(kunde: AntonioKunde): boolean {
  return antonioKundeBesuche(kunde) >= ANTONIO_STAMMGAST_AB
}

export function antonioKundeLetzterBesuch(kunde: AntonioKunde): string {
  const besuch = kunde.verlauf.find(antonioIstBesuchEintrag)
  return (besuch?.zeit || kunde.zuletzt || '').slice(0, 10)
}

function gerichteAusBestellung(bestellung: AntonioBestellung): string[] {
  return bestellung.zeilen
    .filter((z) => z.name.trim() && z.anzahl > 0)
    .map((z) => `${z.anzahl} × ${z.name.trim()}`)
}

function aktionAusAnfrage(anfrage: AntonioAnfrage): AntonioLetzteAktion {
  return { art: 'anfrage', zeit: anfrage.erstellt, gerichte: [] }
}

function aktionAusBestellung(bestellung: AntonioBestellung): AntonioLetzteAktion {
  return { art: 'bestellung', zeit: bestellung.erstellt, gerichte: gerichteAusBestellung(bestellung) }
}

function aktionAusVerlauf(eintrag: AntonioKundenEintrag): AntonioLetzteAktion | null {
  if (!antonioIstBesuchEintrag(eintrag)) return null
  if (eintrag.art === 'bestellung') {
    const teil = eintrag.text.split('·').map((s) => s.trim())
    const gerichte = teil[1] && teil[1].includes('×') ? teil[1].split(',').map((s) => s.trim()).filter(Boolean) : []
    return { art: 'bestellung', zeit: eintrag.zeit, gerichte }
  }
  return { art: 'anfrage', zeit: eintrag.zeit, gerichte: [] }
}

export function antonioLetzteAktionFuerTelefon(telefon: string): AntonioLetzteAktion | null {
  const norm = antonioTelefonNorm(telefon)
  if (!norm) return null
  const kandidaten: AntonioLetzteAktion[] = []
  for (const anfrage of loadAntonioAnfragen()) {
    if (antonioTelefonNorm(anfrage.telefon) === norm) kandidaten.push(aktionAusAnfrage(anfrage))
  }
  for (const bestellung of loadAntonioBestellungen()) {
    if (antonioTelefonNorm(bestellung.telefon) === norm) kandidaten.push(aktionAusBestellung(bestellung))
  }
  if (kandidaten.length === 0) {
    const kunde = antonioKundeNachTelefon(telefon)
    if (kunde) {
      for (const eintrag of kunde.verlauf) {
        const aktion = aktionAusVerlauf(eintrag)
        if (aktion) kandidaten.push(aktion)
      }
    }
  }
  kandidaten.sort((a, b) => b.zeit.localeCompare(a.zeit))
  return kandidaten[0] ?? null
}

/** Nummer auf diesem Gerät: offene Gast-Anfrage, offene Gast-Bestellung, zuletzt gemerkte Nummer. */
export function antonioGastTelefonAufDiesemGeraet(): string {
  const kandidaten: { zeit: string; telefon: string }[] = []
  const anfrage = loadAntonioGastAnfrage()
  if (anfrage?.telefon) kandidaten.push({ zeit: anfrage.erstellt, telefon: anfrage.telefon })
  const bestellung = loadAntonioGastBestellung()
  if (bestellung?.telefon) kandidaten.push({ zeit: bestellung.erstellt, telefon: bestellung.telefon })
  const gemerkt = loadAntonioGastTelefon()
  if (gemerkt?.telefon) kandidaten.push({ zeit: gemerkt.zeit, telefon: gemerkt.telefon })
  kandidaten.sort((a, b) => b.zeit.localeCompare(a.zeit))
  return kandidaten[0]?.telefon ?? ''
}

export function antonioKundeStandFuerTelefon(telefon: string): AntonioKundeStand {
  const telefonNorm = antonioTelefonNorm(telefon)
  const kunde = telefonNorm ? antonioKundeNachTelefon(telefon) : null
  const besuche = kunde ? antonioKundeBesuche(kunde) : 0
  return {
    telefon: telefon.trim(),
    telefonNorm,
    kunde,
    besuche,
    stammgast: Boolean(kunde && antonioIstStammgast(kunde)),
    letzterBesuch: kunde ? antonioKundeLetzterBesuch(kunde) : '',
    letzteAktion: telefonNorm ? antonioLetzteAktionFuerTelefon(telefon) : null,
  }
}

export function antonioKundeStand(kunde: AntonioKunde): AntonioKundeStand {
  return antonioKundeStandFuerTelefon(kunde.telefon)
}

export function antonioGastStandAufDiesemGeraet(): AntonioKundeStand {
  return antonioKundeStandFuerTelefon(antonioGastTelefonAufDiesemGeraet())
}

export function antonioStammgastGruss(stand: AntonioKundeStand): string {
  return stand.stammgast ? 'Schön, Sie wieder bei uns zu haben.' : ''
}

export function antonioWiederSatz(stand: AntonioKundeStand): string {
  if (!stand.letzteAktion) return ''
  if (stand.letzteAktion.art === 'bestellung') {
    const gerichte = stand.letzteAktion.gerichte.filter(Boolean)
    if (gerichte.length) return `Zuletzt zum Mitnehmen: ${gerichte.join(', ')}.`
    return 'Wieder etwas zum Mitnehmen?'
  }
  return 'Wieder einen Tisch reservieren?'
}

export function antonioWiederKnopf(stand: AntonioKundeStand): string {
  if (!stand.letzteAktion) return ''
  return stand.letzteAktion.art === 'bestellung' ? 'Wieder etwas zum Mitnehmen?' : 'Wieder einen Tisch reservieren?'
}
