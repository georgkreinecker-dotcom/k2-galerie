/**
 * Ristorante Antonio – Admin-Eingang.
 * Neue Reservierung oder Bestellung: aufgehen, Nachricht, Ton.
 * Eigene Keys, niemals K2-/ök2-/VK2-Daten.
 */

import type { AntonioAnfrage } from './antonioAnfrage'
import type { AntonioBestellung } from './antonioBestellung'

export type AntonioEingang =
  | {
      art: 'anfrage'
      id: string
      schluessel: string
      titel: string
      text: string
      anfrage: AntonioAnfrage
    }
  | {
      art: 'bestellung'
      id: string
      schluessel: string
      titel: string
      text: string
      bestellung: AntonioBestellung
    }

export function antonioEingangSchluessel(art: 'anfrage' | 'bestellung', id: string): string {
  return `${art}:${id}`
}

export function antonioAnfrageEingang(a: AntonioAnfrage): AntonioEingang {
  return {
    art: 'anfrage',
    id: a.id,
    schluessel: antonioEingangSchluessel('anfrage', a.id),
    titel: 'Neue Reservierung',
    text: `${a.name} · ${a.tag} um ${a.uhrzeit} · ${a.personen} Personen${a.zeilen.length ? ` · Vorbestellung ${a.summe}` : ''} · ${a.telefon}`,
    anfrage: a,
  }
}

export function antonioBestellungEingang(b: AntonioBestellung): AntonioEingang {
  return {
    art: 'bestellung',
    id: b.id,
    schluessel: antonioEingangSchluessel('bestellung', b.id),
    titel: 'Neue Bestellung',
    text: `${b.name} · Abholung ${b.tag} um ${b.uhrzeit} · ${b.summe} · ${b.telefon}`,
    bestellung: b,
  }
}

export function antonioWartendeEingaenge(
  anfragen: readonly AntonioAnfrage[],
  bestellungen: readonly AntonioBestellung[],
): AntonioEingang[] {
  const liste: { zeit: string; eingang: AntonioEingang }[] = []
  for (const a of anfragen) {
    if (a.status === 'neu') liste.push({ zeit: a.erstellt, eingang: antonioAnfrageEingang(a) })
  }
  for (const b of bestellungen) {
    if (b.status === 'neu') liste.push({ zeit: b.erstellt, eingang: antonioBestellungEingang(b) })
  }
  liste.sort((x, y) => y.zeit.localeCompare(x.zeit))
  return liste.map((e) => e.eingang)
}

export function antonioNeueEingaenge(
  bekannt: ReadonlySet<string>,
  anfragen: readonly AntonioAnfrage[],
  bestellungen: readonly AntonioBestellung[],
): AntonioEingang[] {
  return antonioWartendeEingaenge(anfragen, bestellungen).filter((e) => !bekannt.has(e.schluessel))
}

export function antonioAdminTitel(wartet: number): string {
  return wartet > 0 ? `(${wartet}) Admin · Ristorante Antonio` : 'Admin · Ristorante Antonio'
}

export function antonioNachrichtStand(): 'an' | 'aus' | 'blockiert' | 'geht-nicht' {
  if (typeof Notification === 'undefined') return 'geht-nicht'
  if (Notification.permission === 'granted') return 'an'
  if (Notification.permission === 'denied') return 'blockiert'
  return 'aus'
}

export async function antonioNachrichtErlauben(): Promise<'an' | 'aus' | 'blockiert' | 'geht-nicht'> {
  if (typeof Notification === 'undefined') return 'geht-nicht'
  if (Notification.permission === 'granted') return 'an'
  if (Notification.permission === 'denied') return 'blockiert'
  try {
    const stand = await Notification.requestPermission()
    if (stand === 'granted') return 'an'
    if (stand === 'denied') return 'blockiert'
    return 'aus'
  } catch {
    return 'geht-nicht'
  }
}

export function antonioNachrichtZeigen(titel: string, text: string): void {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  try {
    const hinweis = new Notification(titel, { body: text, tag: 'antonio-eingang' })
    hinweis.onclick = () => {
      window.focus()
      hinweis.close()
    }
  } catch {
    /* Browser ohne Hinweis bleibt still. */
  }
}

export function antonioHandyWecken(): void {
  try {
    navigator.vibrate?.([180, 70, 180])
  } catch {
    /* Ohne Vibration weiter. */
  }
  try {
    const Audio = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Audio) return
    const ctx = new Audio()
    const ton = ctx.createOscillator()
    const laut = ctx.createGain()
    ton.type = 'sine'
    ton.frequency.value = 880
    laut.gain.value = 0.09
    ton.connect(laut)
    laut.connect(ctx.destination)
    ton.start()
    ton.stop(ctx.currentTime + 0.2)
    ton.onended = () => {
      void ctx.close()
    }
  } catch {
    /* Ohne Ton weiter. */
  }
}
