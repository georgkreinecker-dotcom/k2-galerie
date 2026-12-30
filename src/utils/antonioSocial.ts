/**
 * Ristorante Antonio – Social Media.
 * Eine Quelle für fertige Beiträge: Bild, Ausschnitt und Text.
 * Kein automatisches Posten. Duli und Toni kopieren den Text und speichern das Bild.
 * Keine erfundenen Profile. Facebook und Instagram nur, wenn die Adresse in den Stammdaten steht.
 */

import {
  antonioAngeboteSichtbar,
  antonioAngebotArtText,
  ANTONIO_SOCIAL_FOTO,
  antonioHeute,
  antonioStundenKurz,
  type AntonioFotoSlot,
} from '../config/ristoranteAntonio'
import type { AntonioFotoFokus } from './antonioFotos'
import type { AntonioInhalt } from './antonioInhalt'

export type AntonioSocialFormat = 'post' | 'story'

export type AntonioSocialBeitrag = {
  id: string
  titel: string
  zweck: string
  slot: AntonioFotoSlot
  format: AntonioSocialFormat
  text: string
}

export function antonioSocialUrlSauber(roh: string): string {
  const wert = roh.trim()
  if (!wert) return ''
  try {
    const url = new URL(wert.startsWith('http') ? wert : `https://${wert}`)
    if (url.protocol !== 'https:') return ''
    return url.toString()
  } catch {
    return ''
  }
}

export function antonioSocialBleibtAmMac(
  hostname = typeof window === 'undefined' ? '' : window.location.hostname,
): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

function fuss(inhalt: AntonioInhalt): string {
  return [
    `${inhalt.address}, ${inhalt.city}`,
    `Telefon ${inhalt.phoneDisplay}`,
    antonioStundenKurz(inhalt),
  ].join('\n')
}

export function antonioSocialBeitraege(
  inhalt: AntonioInhalt,
  jetzt = new Date(),
): AntonioSocialBeitrag[] {
  const heute = antonioHeute(jetzt, inhalt)
  const sichtbar = antonioAngeboteSichtbar(inhalt.angebote, jetzt)
  const spezial = sichtbar.find((a) => a.art === 'spezial' || a.art === 'aktion')
  const empfehlung = sichtbar.find((a) => a.art === 'empfehlung')
  const beitraege: AntonioSocialBeitrag[] = [
    {
      id: 'heute',
      titel: 'Heute',
      zweck: 'Story für den Tag. Ruhetag, Urlaub oder Öffnung kommt aus den Zeiten.',
      slot: ANTONIO_SOCIAL_FOTO.heute,
      format: 'story',
      text: [
        inhalt.name,
        heute.hinweis,
        heute.ruhetag || !heute.offen ? '' : 'Wir freuen uns auf Ihren Besuch.',
        '',
        fuss(inhalt),
      ].filter((zeile, i, alle) => zeile !== '' || alle[i - 1] !== '').join('\n').trim(),
    },
    {
      id: 'lokal',
      titel: 'Das Lokal',
      zweck: 'Beitrag mit Foto vom Haus. Für Facebook und Instagram.',
      slot: ANTONIO_SOCIAL_FOTO.lokal,
      format: 'post',
      text: [
        inhalt.name,
        inhalt.tagline,
        inhalt.wirte,
        '',
        inhalt.flyerText,
        '',
        fuss(inhalt),
      ].join('\n'),
    },
    {
      id: 'gericht',
      titel: 'Gericht',
      zweck: 'Beitrag mit Foto vom Teller.',
      slot: ANTONIO_SOCIAL_FOTO.gericht,
      format: 'post',
      text: [
        empfehlung
          ? `${empfehlung.titel}${empfehlung.preis ? ` · ${empfehlung.preis}` : ''}`
          : 'Pizza aus dem Lokal',
        empfehlung?.text || 'Frisch aus der Küche im Ristorante Antonio.',
        '',
        inhalt.name,
        `Telefon ${inhalt.phoneDisplay}`,
      ].join('\n'),
    },
  ]
  if (spezial) {
    beitraege.push({
      id: 'angebot',
      titel: antonioAngebotArtText(spezial.art),
      zweck: 'Nur sichtbar, wenn das Angebot heute gilt.',
      slot: ANTONIO_SOCIAL_FOTO.angebot,
      format: 'post',
      text: [
        `${antonioAngebotArtText(spezial.art)}: ${spezial.titel}`,
        spezial.text,
        spezial.preis,
        '',
        inhalt.name,
        `Telefon ${inhalt.phoneDisplay}`,
      ].filter(Boolean).join('\n'),
    })
  }
  beitraege.push({
    id: 'einladen',
    titel: 'Einladen',
    zweck: 'Story: Tisch reservieren oder zum Mitnehmen bestellen.',
    slot: ANTONIO_SOCIAL_FOTO.einladen,
    format: 'story',
    text: [
      inhalt.name,
      'Tisch reservieren oder zum Mitnehmen bestellen.',
      `Telefon ${inhalt.phoneDisplay}`,
      `${inhalt.address}, ${inhalt.city}`,
    ].join('\n'),
  })
  return beitraege
}

export async function antonioSocialTextKopieren(text: string): Promise<boolean> {
  const sauber = text.trim()
  if (!sauber) return false
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(sauber)
      return true
    }
  } catch {
    /* Fallback unten */
  }
  if (typeof document === 'undefined') return false
  try {
    const feld = document.createElement('textarea')
    feld.value = sauber
    feld.setAttribute('readonly', '')
    feld.style.position = 'fixed'
    feld.style.left = '-9999px'
    document.body.appendChild(feld)
    feld.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(feld)
    return ok
  } catch {
    return false
  }
}

function ladeBild(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const bild = new Image()
    bild.onload = () => resolve(bild)
    bild.onerror = () => reject(new Error('bild'))
    bild.src = src
  })
}

/** Schneidet das Foto wie auf der Seite: cover plus Fokuspunkt. */
async function qrAufBild(
  ctx: CanvasRenderingContext2D,
  qrSrc: string,
  breite: number,
  hoehe: number,
): Promise<void> {
  if (!qrSrc) return
  const qr = await ladeBild(qrSrc)
  const groesse = Math.round(breite * 0.18)
  const rand = Math.round(breite * 0.04)
  const pad = 10
  ctx.fillStyle = '#fffaf4'
  ctx.fillRect(breite - groesse - rand - pad, hoehe - groesse - rand - pad, groesse + pad * 2, groesse + pad * 2)
  ctx.drawImage(qr, breite - groesse - rand, hoehe - groesse - rand, groesse, groesse)
}

export async function antonioSocialBildSpeichern(
  src: string,
  fokus: AntonioFotoFokus,
  format: AntonioSocialFormat,
  dateiname: string,
  qrSrc = '',
): Promise<boolean> {
  if (!src || typeof document === 'undefined') return false
  try {
    const bild = await ladeBild(src)
    const breite = 1080
    const hoehe = format === 'story' ? 1920 : 1080
    const canvas = document.createElement('canvas')
    canvas.width = breite
    canvas.height = hoehe
    const ctx = canvas.getContext('2d')
    if (!ctx) return false
    const skala = Math.max(breite / bild.width, hoehe / bild.height)
    const zeichBreite = bild.width * skala
    const zeichHoehe = bild.height * skala
    const x = (breite - zeichBreite) * (fokus.x / 100)
    const y = (hoehe - zeichHoehe) * (fokus.y / 100)
    ctx.drawImage(bild, x, y, zeichBreite, zeichHoehe)
    await qrAufBild(ctx, qrSrc, breite, hoehe)
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((wert) => resolve(wert), 'image/jpeg', 0.88)
    })
    if (!blob) return false
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = dateiname
    a.click()
    URL.revokeObjectURL(url)
    return true
  } catch {
    return false
  }
}

export async function antonioSocialProfilOeffnen(url: string): Promise<'kopiert' | 'geoeffnet' | 'fehlt'> {
  const sauber = antonioSocialUrlSauber(url)
  if (!sauber) return 'fehlt'
  if (antonioSocialBleibtAmMac()) {
    const ok = await antonioSocialTextKopieren(sauber)
    return ok ? 'kopiert' : 'fehlt'
  }
  window.open(sauber, '_blank', 'noopener,noreferrer')
  return 'geoeffnet'
}
