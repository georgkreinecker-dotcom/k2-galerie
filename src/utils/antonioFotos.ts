/**
 * Ristorante Antonio – Fotobibliothek.
 * Eine Quelle für Speicherung und Position.
 * Bilder liegen als Datei in IndexedDB, der Fokuspunkt daneben.
 * Alte Textbilder werden weiter gelesen. Laden schreibt nichts zurück.
 * Eigene Datenbank, niemals K2-/ök2-/VK2-Keys.
 */

import {
  ANTONIO_BILDER,
  ANTONIO_FOTO_FOKUS,
  type AntonioFotoSlot,
} from '../config/ristoranteAntonio'
import { ANTONIO_INHALT_EVENT } from './antonioInhalt'

const FOTO_DB = 'ristorante-antonio'
const FOTO_STORE = 'fotos'
const FOTO_DB_VERSION = 2
const FOTO_GELOESCHT_KEY = 'ristorante-antonio-foto-geloescht'

export type AntonioFotoFokus = { x: number; y: number }

export type AntonioFotoBibliothek = {
  bilder: Record<AntonioFotoSlot, string>
  fokus: Record<AntonioFotoSlot, AntonioFotoFokus>
  eigen: Record<AntonioFotoSlot, boolean>
}

type AntonioFotoSatz = {
  blob?: Blob
  dataUrl?: string
  fokusX?: number
  fokusY?: number
}

const memorySaetze: Partial<Record<AntonioFotoSlot, AntonioFotoSatz>> = {}
const objektUrls: Partial<Record<AntonioFotoSlot, string>> = {}

function slots(): AntonioFotoSlot[] {
  return Object.keys(ANTONIO_BILDER) as AntonioFotoSlot[]
}

function loadGeloescht(): AntonioFotoSlot[] {
  try {
    const raw = localStorage.getItem(FOTO_GELOESCHT_KEY)
    const liste = raw ? JSON.parse(raw) : []
    if (!Array.isArray(liste)) return []
    return liste.filter((slot): slot is AntonioFotoSlot => slots().includes(slot))
  } catch {
    return []
  }
}

function schreibeGeloescht(liste: AntonioFotoSlot[]): void {
  try {
    localStorage.setItem(FOTO_GELOESCHT_KEY, JSON.stringify([...new Set(liste)]))
  } catch {
    /* Speicher voll: Löschmerkmal fehlt, lokales Foto bleibt trotzdem weg. */
  }
}

export function merkeAntonioFotoGeloescht(slot: AntonioFotoSlot): void {
  schreibeGeloescht([...loadGeloescht(), slot])
}

export function merkeAntonioFotoWiederDa(slot: AntonioFotoSlot): void {
  schreibeGeloescht(loadGeloescht().filter((eintrag) => eintrag !== slot))
}

export function loadAntonioFotoGeloescht(): AntonioFotoSlot[] {
  return loadGeloescht()
}

function klemme(wert: number): number {
  if (!Number.isFinite(wert)) return 50
  return Math.max(0, Math.min(100, Math.round(wert)))
}

export function antonioFotoFokusNorm(roh: Partial<AntonioFotoFokus> | null | undefined, slot: AntonioFotoSlot): AntonioFotoFokus {
  const standard = ANTONIO_FOTO_FOKUS[slot]
  return {
    x: klemme(roh?.x ?? standard.x),
    y: klemme(roh?.y ?? standard.y),
  }
}

export function antonioFotoStandardFokus(): Record<AntonioFotoSlot, AntonioFotoFokus> {
  const fokus = {} as Record<AntonioFotoSlot, AntonioFotoFokus>
  for (const slot of slots()) fokus[slot] = { ...ANTONIO_FOTO_FOKUS[slot] }
  return fokus
}

/** CSS für den Ausschnitt: cover plus Fokuspunkt. */
export function antonioFotoPosition(fokus: AntonioFotoFokus | undefined, slot: AntonioFotoSlot): string {
  const stand = antonioFotoFokusNorm(fokus, slot)
  return `${stand.x}% ${stand.y}%`
}

function dataUrlZuBlob(dataUrl: string): Blob {
  const komma = dataUrl.indexOf(',')
  const kopf = komma >= 0 ? dataUrl.slice(0, komma) : ''
  const b64 = komma >= 0 ? dataUrl.slice(komma + 1) : ''
  const mime = /data:(.*?);/.exec(kopf)?.[1] || 'image/jpeg'
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

async function blobZuAnzeige(blob: Blob): Promise<string> {
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    return URL.createObjectURL(blob)
  }
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

function merkeAnzeige(slot: AntonioFotoSlot, url: string): string {
  const alt = objektUrls[slot]
  if (alt && alt.startsWith('blob:') && alt !== url && typeof URL !== 'undefined') {
    URL.revokeObjectURL(alt)
  }
  objektUrls[slot] = url
  return url
}

function satzAusRoh(roh: unknown): AntonioFotoSatz | null {
  if (typeof roh === 'string' && roh.startsWith('data:image/')) return { dataUrl: roh }
  if (!roh || typeof roh !== 'object') return null
  const satz = roh as AntonioFotoSatz
  const blob = satz.blob instanceof Blob ? satz.blob : undefined
  const dataUrl = typeof satz.dataUrl === 'string' && satz.dataUrl.startsWith('data:image/') ? satz.dataUrl : undefined
  if (!blob && !dataUrl && satz.fokusX == null && satz.fokusY == null) return null
  return {
    blob,
    dataUrl,
    fokusX: typeof satz.fokusX === 'number' ? satz.fokusX : undefined,
    fokusY: typeof satz.fokusY === 'number' ? satz.fokusY : undefined,
  }
}

function oeffneFotoDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(FOTO_DB, FOTO_DB_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(FOTO_STORE)) db.createObjectStore(FOTO_STORE)
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

async function leseSatz(slot: AntonioFotoSlot, db: IDBDatabase | null): Promise<AntonioFotoSatz | null> {
  if (memorySaetze[slot]) return memorySaetze[slot] ?? null
  if (!db) return null
  return await new Promise((resolve) => {
    try {
      const tx = db.transaction(FOTO_STORE, 'readonly')
      const req = tx.objectStore(FOTO_STORE).get(slot)
      req.onsuccess = () => resolve(satzAusRoh(req.result))
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

async function schreibeSatz(slot: AntonioFotoSlot, satz: AntonioFotoSatz): Promise<void> {
  memorySaetze[slot] = satz
  const db = await oeffneFotoDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(FOTO_STORE, 'readwrite')
      tx.objectStore(FOTO_STORE).put(satz, slot)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
  db.close()
}

async function anzeigeVonSatz(slot: AntonioFotoSlot, satz: AntonioFotoSatz | null): Promise<string> {
  if (satz?.blob) return merkeAnzeige(slot, await blobZuAnzeige(satz.blob))
  if (satz?.dataUrl) return merkeAnzeige(slot, satz.dataUrl)
  return ANTONIO_BILDER[slot]
}

function satzIstEigen(satz: AntonioFotoSatz | null): boolean {
  return Boolean(satz && (satz.blob || satz.dataUrl || satz.fokusX != null || satz.fokusY != null))
}

async function loescheSatz(slot: AntonioFotoSlot): Promise<void> {
  delete memorySaetze[slot]
  const alt = objektUrls[slot]
  if (alt && alt.startsWith('blob:') && typeof URL !== 'undefined') {
    URL.revokeObjectURL(alt)
  }
  delete objektUrls[slot]
  const db = await oeffneFotoDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(FOTO_STORE, 'readwrite')
      tx.objectStore(FOTO_STORE).delete(slot)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
  db.close()
}

export async function loadAntonioFotoBibliothek(): Promise<AntonioFotoBibliothek> {
  const bilder = { ...ANTONIO_BILDER } as Record<AntonioFotoSlot, string>
  const fokus = antonioFotoStandardFokus()
  const eigen = {} as Record<AntonioFotoSlot, boolean>
  const db = await oeffneFotoDb()
  for (const slot of slots()) {
    const satz = await leseSatz(slot, db)
    bilder[slot] = await anzeigeVonSatz(slot, satz)
    eigen[slot] = satzIstEigen(satz)
    if (satz && (satz.fokusX != null || satz.fokusY != null)) {
      fokus[slot] = antonioFotoFokusNorm({ x: satz.fokusX, y: satz.fokusY }, slot)
    }
  }
  db?.close()
  return { bilder, fokus, eigen }
}

export async function loadAntonioFotos(): Promise<Record<AntonioFotoSlot, string>> {
  return (await loadAntonioFotoBibliothek()).bilder
}

function nachFotoGemeinsam(): void {
  if (typeof window === 'undefined') return
  void import('./antonioStand').then((m) => {
    m.merkeAntonioStandLokal()
    return m.sendeAntonioStand()
  }).catch(() => {})
}

async function blobZuDataUrl(blob: Blob): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function saveAntonioFoto(slot: AntonioFotoSlot, dataUrl: string): Promise<void> {
  if (!dataUrl.startsWith('data:image/')) return
  const vorher = memorySaetze[slot] ?? (await (async () => {
    const db = await oeffneFotoDb()
    const satz = await leseSatz(slot, db)
    db?.close()
    return satz
  })())
  const fokus = antonioFotoFokusNorm(
    vorher ? { x: vorher.fokusX, y: vorher.fokusY } : ANTONIO_FOTO_FOKUS[slot],
    slot,
  )
  await schreibeSatz(slot, {
    blob: dataUrlZuBlob(dataUrl),
    fokusX: fokus.x,
    fokusY: fokus.y,
  })
  merkeAntonioFotoWiederDa(slot)
  window.dispatchEvent(new Event(ANTONIO_INHALT_EVENT))
  nachFotoGemeinsam()
}

export async function saveAntonioFotoFokus(slot: AntonioFotoSlot, x: number, y: number): Promise<void> {
  const fokus = antonioFotoFokusNorm({ x, y }, slot)
  const vorher = memorySaetze[slot] ?? (await (async () => {
    const db = await oeffneFotoDb()
    const satz = await leseSatz(slot, db)
    db?.close()
    return satz
  })())
  await schreibeSatz(slot, {
    blob: vorher?.blob,
    dataUrl: vorher?.blob ? undefined : vorher?.dataUrl,
    fokusX: fokus.x,
    fokusY: fokus.y,
  })
  window.dispatchEvent(new Event(ANTONIO_INHALT_EVENT))
  nachFotoGemeinsam()
}

async function blobVonSlot(slot: AntonioFotoSlot): Promise<Blob | null> {
  const db = await oeffneFotoDb()
  const satz = await leseSatz(slot, db)
  db?.close()
  if (satz?.blob) return satz.blob
  if (satz?.dataUrl) return dataUrlZuBlob(satz.dataUrl)
  const pfad = ANTONIO_BILDER[slot]
  if (!pfad || typeof fetch === 'undefined') return null
  try {
    const antwort = await fetch(pfad)
    if (!antwort.ok) return null
    return await antwort.blob()
  } catch {
    return null
  }
}

/** Foto vom Lokal auf eine Drucksorte legen. Dieselbe Bibliothek, eigener Platz. */
export async function uebernehmeAntonioFoto(von: AntonioFotoSlot, nach: AntonioFotoSlot): Promise<void> {
  const blob = await blobVonSlot(von)
  if (!blob) return
  const db = await oeffneFotoDb()
  const quelle = await leseSatz(von, db)
  db?.close()
  const fokus = antonioFotoFokusNorm(
    quelle ? { x: quelle.fokusX, y: quelle.fokusY } : ANTONIO_FOTO_FOKUS[von],
    nach,
  )
  await schreibeSatz(nach, {
    blob,
    fokusX: fokus.x,
    fokusY: fokus.y,
  })
  merkeAntonioFotoWiederDa(nach)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ANTONIO_INHALT_EVENT))
  }
  nachFotoGemeinsam()
}

/** Eigenes Foto und Ausschnitt weg. Danach gilt wieder das bisherige Bild vom Lokal. */
export async function deleteAntonioFoto(slot: AntonioFotoSlot): Promise<void> {
  await loescheSatz(slot)
  merkeAntonioFotoGeloescht(slot)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ANTONIO_INHALT_EVENT))
  }
  nachFotoGemeinsam()
}

export type AntonioFotoStandSatz = {
  eigen: boolean
  geloescht?: boolean
  fokusX?: number
  fokusY?: number
  dataUrl?: string
}

/** Fotos für den gemeinsamen Stand. Eine Quelle bleibt diese Datei. */
export async function exportAntonioFotosFuerStand(): Promise<Record<AntonioFotoSlot, AntonioFotoStandSatz>> {
  const paket = {} as Record<AntonioFotoSlot, AntonioFotoStandSatz>
  const db = await oeffneFotoDb()
  for (const slot of slots()) {
    const satz = await leseSatz(slot, db)
    if (!satzIstEigen(satz)) {
      paket[slot] = loadGeloescht().includes(slot) ? { eigen: false, geloescht: true } : { eigen: false }
      continue
    }
    let dataUrl = satz?.dataUrl
    if (!dataUrl && satz?.blob) dataUrl = await blobZuDataUrl(satz.blob)
    paket[slot] = {
      eigen: Boolean(dataUrl),
      fokusX: satz?.fokusX,
      fokusY: satz?.fokusY,
      dataUrl: dataUrl && dataUrl.startsWith('data:image/') ? dataUrl : undefined,
    }
  }
  db?.close()
  return paket
}

/**
 * Gemeinsamen Foto-Stand übernehmen.
 * Fehlender Slot lässt das lokale Foto stehen. Nur ausdrücklich gelöscht nimmt das eigene Foto weg.
 */
export async function applyAntonioFotosAusStand(
  fotos: Partial<Record<AntonioFotoSlot, AntonioFotoStandSatz>> | null | undefined,
): Promise<void> {
  if (!fotos || typeof fotos !== 'object') return
  for (const slot of slots()) {
    const satz = fotos[slot]
    if (!satz || typeof satz !== 'object') continue
    if (satz.geloescht === true) {
      await loescheSatz(slot)
      merkeAntonioFotoGeloescht(slot)
      continue
    }
    if (satz.eigen === false) continue
    if (typeof satz.dataUrl === 'string' && satz.dataUrl.startsWith('data:image/')) {
      const fokus = antonioFotoFokusNorm({ x: satz.fokusX, y: satz.fokusY }, slot)
      await schreibeSatz(slot, {
        blob: dataUrlZuBlob(satz.dataUrl),
        fokusX: fokus.x,
        fokusY: fokus.y,
      })
      merkeAntonioFotoWiederDa(slot)
      continue
    }
    if (satz.fokusX != null || satz.fokusY != null) {
      const vorher = memorySaetze[slot] ?? (await (async () => {
        const db = await oeffneFotoDb()
        const lokal = await leseSatz(slot, db)
        db?.close()
        return lokal
      })())
      const fokus = antonioFotoFokusNorm({ x: satz.fokusX, y: satz.fokusY }, slot)
      await schreibeSatz(slot, {
        blob: vorher?.blob,
        dataUrl: vorher?.blob ? undefined : vorher?.dataUrl,
        fokusX: fokus.x,
        fokusY: fokus.y,
      })
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ANTONIO_INHALT_EVENT))
  }
}
