/**
 * Ristorante Antonio – WhatsApp mit fertigem Text.
 * Eine Quelle für Nummer, Text und Öffnen.
 * Am Mac (localhost) bleibt der Klick auf diesem Rechner: Text kopieren.
 */

import { antonioAnfrageVorbestellHinweis, type AntonioAnfrage } from './antonioAnfrage'
import { antonioVorbestellZeilenText, type AntonioBestellung } from './antonioBestellung'
import { antonioTelefonNorm } from './antonioKunden'

export function antonioWhatsAppZiffern(telefon: string): string {
  return antonioTelefonNorm(telefon)
}

export function antonioWhatsAppUrl(telefon: string, text: string): string {
  const ziffern = antonioWhatsAppZiffern(telefon)
  if (!ziffern) return ''
  if (!text.trim()) return `https://wa.me/${ziffern}`
  return `https://wa.me/${ziffern}?text=${encodeURIComponent(text)}`
}

export function antonioWhatsAppBleibtAmMac(hostname = typeof window === 'undefined' ? '' : window.location.hostname): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

export function antonioReservierungAnLokalText(anfrage: AntonioAnfrage, lokalName: string): string {
  const zeilen = [
    `Reservierung ${lokalName}`,
    `${anfrage.name}`,
    `Telefon ${anfrage.telefon}`,
    `${anfrage.tag} um ${anfrage.uhrzeit}`,
    `${anfrage.personen} Personen`,
  ]
  if (anfrage.zeilen.length) zeilen.push(antonioAnfrageVorbestellHinweis(anfrage))
  if (anfrage.notiz) zeilen.push(`Notiz: ${anfrage.notiz}`)
  zeilen.push('Bitte um kurze Bestätigung. Vielen Dank.')
  return zeilen.join('\n')
}

export function antonioBestellungAnLokalText(bestellung: AntonioBestellung, lokalName: string): string {
  const zeilen = [
    `Bestellung zum Mitnehmen ${lokalName}`,
    `${bestellung.name}`,
    `Telefon ${bestellung.telefon}`,
    `Abholung ${bestellung.tag} um ${bestellung.uhrzeit}`,
    antonioVorbestellZeilenText(bestellung.zeilen),
    `Summe ${bestellung.summe}`,
  ]
  if (bestellung.notiz) zeilen.push(`Notiz: ${bestellung.notiz}`)
  zeilen.push('Bitte um kurze Bestätigung. Vielen Dank.')
  return zeilen.join('\n')
}

export function antonioReservierungBestaetigungText(anfrage: AntonioAnfrage, lokalName: string): string {
  const zeilen = [
    `${lokalName}: Tisch bestätigt.`,
    `${anfrage.name}, ${anfrage.personen} Personen, ${anfrage.tag} um ${anfrage.uhrzeit}.`,
  ]
  if (anfrage.zeilen.length) zeilen.push(antonioAnfrageVorbestellHinweis(anfrage))
  zeilen.push('Wir freuen uns auf Ihren Besuch.')
  return zeilen.join('\n')
}

export function antonioBestellungBestaetigungText(bestellung: AntonioBestellung, lokalName: string): string {
  return [
    `${lokalName}: Bestellung bestätigt.`,
    `${bestellung.name}, Abholung ${bestellung.tag} um ${bestellung.uhrzeit}.`,
    antonioVorbestellZeilenText(bestellung.zeilen),
    `Summe ${bestellung.summe}`,
    'Die Bestellung wird zur angegebenen Zeit bereitgestellt.',
  ].join('\n')
}

export async function antonioWhatsAppSenden(telefon: string, text: string): Promise<'whatsapp' | 'kopiert' | 'fehlt'> {
  const url = antonioWhatsAppUrl(telefon, text)
  if (!url) return 'fehlt'
  if (antonioWhatsAppBleibtAmMac()) {
    try {
      await navigator.clipboard.writeText(text.trim() || telefon)
    } catch {
      /* Text bleibt sichtbar, auch wenn Kopieren nicht geht. */
    }
    return 'kopiert'
  }
  window.open(url, '_blank', 'noopener,noreferrer')
  return 'whatsapp'
}
