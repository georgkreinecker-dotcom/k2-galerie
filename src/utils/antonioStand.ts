/**
 * Ristorante Antonio – gemeinsamer Admin-Stand.
 * Eine Quelle für Speisekarte, Fotos, Zeiten, Angebote, Drucktexte, Stammdaten.
 * Lokal: Datei über /api/antonio-stand. Später online: dieselbe API, Vercel Blob.
 * Niemals K2-/ök2-/VK2-Keys. Reservierung und Bestellung bleiben auf dem Gerät.
 * Laden schreibt nichts Leeres zurück. Server = Wahrheit nach erfolgreichem Senden.
 */

import {
  ANTONIO_INHALT_EVENT,
  antonioInhaltBrauchbar,
  applyAntonioInhaltLokal,
  loadAntonioInhalt,
  type AntonioInhalt,
} from './antonioInhalt'
import {
  applyAntonioFotosAusStand,
  exportAntonioFotosFuerStand,
  loadAntonioFotoGeloescht,
  type AntonioFotoStandSatz,
} from './antonioFotos'
import type { AntonioFotoSlot } from '../config/ristoranteAntonio'
import { antonioHochbringenKopf, antonioStandFetchKopf } from './antonioAdminSchutz'

export const ANTONIO_STAND_ZEIT_KEY = 'ristorante-antonio-stand-zeit'
export const ANTONIO_STAND_API = '/api/antonio-stand'

export type AntonioStandPaket = {
  version: 1
  updatedAt: string
  inhalt: AntonioInhalt
  fotos: Partial<Record<AntonioFotoSlot, AntonioFotoStandSatz>>
}

export type AntonioStandErgebnis = {
  ok: boolean
  gezogen: boolean
  gesendet: boolean
  hinweis: string
}

function inTest(): boolean {
  return typeof process !== 'undefined' && Boolean(process.env.VITEST)
}

function lokaleZeit(): string {
  try {
    return localStorage.getItem(ANTONIO_STAND_ZEIT_KEY) || ''
  } catch {
    return ''
  }
}

function merkeZeit(zeit: string): void {
  try {
    if (zeit) localStorage.setItem(ANTONIO_STAND_ZEIT_KEY, zeit)
  } catch {
    /* Zeitmerkmal fehlt, Inhalt bleibt trotzdem lokal. */
  }
}

/** Nach lokalem Speichern: älterer Server-Stand darf den neuen lokalen nicht zurückdrehen. */
export function merkeAntonioStandLokal(): void {
  merkeZeit(new Date().toISOString())
}

export function antonioStandPaketBrauchbar(roh: unknown): roh is AntonioStandPaket {
  if (!roh || typeof roh !== 'object') return false
  const d = roh as Partial<AntonioStandPaket>
  return antonioInhaltBrauchbar(d.inhalt)
}

export async function baueAntonioStandPaket(
  fotosServer?: Partial<Record<AntonioFotoSlot, AntonioFotoStandSatz>>,
): Promise<AntonioStandPaket> {
  const lokal = await exportAntonioFotosFuerStand()
  const geloescht = new Set(loadAntonioFotoGeloescht())
  const fotos: Partial<Record<AntonioFotoSlot, AntonioFotoStandSatz>> = { ...lokal }
  if (fotosServer && typeof fotosServer === 'object') {
    for (const slot of Object.keys(fotosServer) as AntonioFotoSlot[]) {
      const serverSatz = fotosServer[slot]
      const lokalSatz = lokal[slot]
      if (lokalSatz?.eigen && lokalSatz.dataUrl) continue
      if (geloescht.has(slot)) {
        fotos[slot] = { eigen: false, geloescht: true }
        continue
      }
      if (serverSatz?.eigen && serverSatz.dataUrl) {
        fotos[slot] = serverSatz
      }
    }
  }
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    inhalt: loadAntonioInhalt(),
    fotos,
  }
}

/** Anderes Gerät: Paket übernehmen. Leerer Inhalt lässt den lokalen Stand stehen. */
export async function wendeAntonioStandPaketAn(roh: unknown): Promise<boolean> {
  if (!antonioStandPaketBrauchbar(roh)) return false
  const paket = roh as AntonioStandPaket
  const inhaltOk = applyAntonioInhaltLokal(paket.inhalt)
  if (!inhaltOk) return false
  await applyAntonioFotosAusStand(paket.fotos)
  merkeZeit(typeof paket.updatedAt === 'string' ? paket.updatedAt : new Date().toISOString())
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ANTONIO_INHALT_EVENT))
  }
  return true
}

async function holeServerStand(): Promise<{ paket: AntonioStandPaket; quelle: string } | null> {
  if (typeof fetch === 'undefined') return null
  const antwort = await fetch(ANTONIO_STAND_API, { cache: 'no-store', headers: antonioStandFetchKopf() })
  if (antwort.status === 404) return null
  if (antwort.status === 401) throw new Error('Alltag-Schlüssel fehlt')
  if (!antwort.ok) throw new Error('Stand laden fehlgeschlagen')
  const roh = await antwort.json()
  if (!antonioStandPaketBrauchbar(roh)) return null
  const quelle = String(antwort.headers.get('X-Antonio-Stand-Quelle') || 'blob').trim() || 'blob'
  return { paket: roh, quelle }
}

export async function zieheAntonioStand(optionen?: { serverGewinnt?: boolean }): Promise<AntonioStandErgebnis> {
  if (inTest()) return { ok: true, gezogen: false, gesendet: false, hinweis: '' }
  try {
    const server = await holeServerStand()
    if (!server) {
      return { ok: true, gezogen: false, gesendet: false, hinweis: '' }
    }
    const serverZeit = server.paket.updatedAt || ''
    const lokalZeit = lokaleZeit()
    if (server.quelle !== 'blob' && server.quelle !== 'github' && lokalZeit) {
      return { ok: true, gezogen: false, gesendet: false, hinweis: '' }
    }
    if (!optionen?.serverGewinnt && lokalZeit && serverZeit && serverZeit <= lokalZeit) {
      return { ok: true, gezogen: false, gesendet: false, hinweis: '' }
    }
    const ok = await wendeAntonioStandPaketAn(server.paket)
    return {
      ok,
      gezogen: ok,
      gesendet: false,
      hinweis: ok ? 'Gemeinsamer Stand ist da.' : 'Gemeinsamer Stand war leer. Lokaler Stand bleibt.',
    }
  } catch {
    return { ok: false, gezogen: false, gesendet: false, hinweis: 'Gemeinsamer Stand gerade nicht erreichbar. Lokaler Stand bleibt.' }
  }
}

export async function sendeAntonioStand(): Promise<AntonioStandErgebnis> {
  if (inTest()) return { ok: true, gezogen: false, gesendet: false, hinweis: '' }
  if (typeof fetch === 'undefined') {
    return { ok: false, gezogen: false, gesendet: false, hinweis: 'Gemeinsamer Stand gerade nicht erreichbar. Lokal gespeichert.' }
  }
  try {
    let serverFotos: AntonioStandPaket['fotos'] | undefined
    try {
      const server = await holeServerStand()
      serverFotos = server?.paket.fotos
    } catch {
      serverFotos = undefined
    }
    const paket = await baueAntonioStandPaket(serverFotos)
    if (!antonioInhaltBrauchbar(paket.inhalt)) {
      return { ok: false, gezogen: false, gesendet: false, hinweis: 'Leerer Stand wird nicht gemeinsam gespeichert.' }
    }
    const antwort = await fetch(ANTONIO_STAND_API, {
      method: 'POST',
      headers: antonioStandFetchKopf({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(paket),
    })
    if (antwort.status === 409) {
      return { ok: true, gezogen: false, gesendet: false, hinweis: 'Lokal gespeichert. Online zuerst Stand hochbringen.' }
    }
    if (antwort.status === 401) {
      return { ok: false, gezogen: false, gesendet: false, hinweis: 'Lokal gespeichert. Alltag-Schlüssel fehlt.' }
    }
    if (!antwort.ok) {
      return { ok: false, gezogen: false, gesendet: false, hinweis: 'Lokal gespeichert. Gemeinsamer Stand gerade nicht erreichbar.' }
    }
    const rueck = await antwort.json().catch(() => ({}))
    merkeZeit(typeof rueck.updatedAt === 'string' ? rueck.updatedAt : paket.updatedAt)
    return { ok: true, gezogen: false, gesendet: true, hinweis: 'Gespeichert. Gemeinsamer Stand ist aktuell.' }
  } catch {
    return { ok: false, gezogen: false, gesendet: false, hinweis: 'Lokal gespeichert. Gemeinsamer Stand gerade nicht erreichbar.' }
  }
}

/** Einmal bewusst den Mac-Stand nach oben bringen. Nicht automatisch vom ersten Handy. */
export async function bringeAntonioStandHoch(): Promise<AntonioStandErgebnis> {
  if (inTest()) return { ok: true, gezogen: false, gesendet: false, hinweis: '' }
  if (typeof fetch === 'undefined') {
    return { ok: false, gezogen: false, gesendet: false, hinweis: 'Gemeinsamer Stand gerade nicht erreichbar. Lokal gespeichert.' }
  }
  try {
    const paket = await baueAntonioStandPaket()
    if (!antonioInhaltBrauchbar(paket.inhalt)) {
      return { ok: false, gezogen: false, gesendet: false, hinweis: 'Leerer Stand wird nicht gemeinsam gespeichert.' }
    }
    const antwort = await fetch(ANTONIO_STAND_API, {
      method: 'POST',
      headers: antonioHochbringenKopf({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(paket),
    })
    if (antwort.status === 401) {
      return { ok: false, gezogen: false, gesendet: false, hinweis: 'Alltag-Schlüssel fehlt. Stand nicht hochgebracht.' }
    }
    if (!antwort.ok) {
      return { ok: false, gezogen: false, gesendet: false, hinweis: 'Stand hochbringen gerade nicht möglich. Lokal gespeichert.' }
    }
    const rueck = await antwort.json().catch(() => ({}))
    merkeZeit(typeof rueck.updatedAt === 'string' ? rueck.updatedAt : paket.updatedAt)
    return { ok: true, gezogen: false, gesendet: true, hinweis: 'Stand ist hochgebracht. Gemeinsamer Stand ist aktuell.' }
  } catch {
    return { ok: false, gezogen: false, gesendet: false, hinweis: 'Stand hochbringen gerade nicht möglich. Lokal gespeichert.' }
  }
}
