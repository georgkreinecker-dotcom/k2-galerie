/**
 * Ristorante Antonio – gespeicherter Stand für Admin und Kundenseite.
 * Eigene Keys, niemals K2-/ök2-/VK2-Daten.
 * Fotos liegen in IndexedDB, Texte in localStorage.
 * Laden schreibt nichts zurück. Speichern nur nach Klick.
 */

import {
  ANTONIO,
  ANTONIO_ANGEBOTE_START,
  ANTONIO_BILDER,
  ANTONIO_KARTE,
  antonioAngebotArt,
  antonioIstPlatzhalterKarte,
  type AntonioAngebot,
  type AntonioFotoSlot,
  type AntonioGericht,
  type AntonioKartenBlock,
  type AntonioSondertag,
  type AntonioSondertagArt,
} from '../config/ristoranteAntonio'
import { antonioTelefonNorm } from './antonioKunden'

export const ANTONIO_INHALT_KEY = 'ristorante-antonio-inhalt'
export const ANTONIO_INHALT_EVENT = 'antonio-inhalt-updated'

const FOTO_DB = 'ristorante-antonio'
const FOTO_STORE = 'fotos'

export type AntonioSlot = { von: string; bis: string; name: string }

export type AntonioTeamMitglied = {
  id: string
  name: string
  telefon: string
  admin: boolean
  handy: boolean
}

export type AntonioInhalt = {
  name: string
  tagline: string
  address: string
  city: string
  phoneDisplay: string
  phoneTel: string
  ruhetag: number
  slots: AntonioSlot[]
  urlaube: AntonioSondertag[]
  karte: AntonioKartenBlock[]
  angebote: AntonioAngebot[]
  team: AntonioTeamMitglied[]
}

const memoryFotos: Partial<Record<AntonioFotoSlot, string>> = {}

export function antonioStandardInhalt(): AntonioInhalt {
  return {
    name: ANTONIO.name,
    tagline: ANTONIO.tagline,
    address: ANTONIO.address,
    city: ANTONIO.city,
    phoneDisplay: ANTONIO.phoneDisplay,
    phoneTel: ANTONIO.phoneTel,
    ruhetag: ANTONIO.ruhetag,
    slots: ANTONIO.slots.map((s) => ({ von: s.von, bis: s.bis, name: s.name })),
    urlaube: [],
    team: [],
    angebote: ANTONIO_ANGEBOTE_START.map((a) => ({ ...a })),
    karte: ANTONIO_KARTE.map((block) => ({
      titel: block.titel,
      hinweis: block.hinweis ?? '',
      gerichte: block.gerichte.map((g) => ({
        nr: g.nr,
        name: g.name,
        note: g.note,
        preis: g.preis,
        menge: g.menge,
      })),
    })),
  }
}

function text(wert: unknown, fallback: string): string {
  return typeof wert === 'string' ? wert : fallback
}

function mergeInhalt(roh: unknown): AntonioInhalt {
  const standard = antonioStandardInhalt()
  if (!roh || typeof roh !== 'object') return standard
  const d = roh as Partial<AntonioInhalt>
  const slots = Array.isArray(d.slots) && d.slots.length > 0
    ? d.slots.map((s, i) => ({
        von: text(s?.von, standard.slots[i]?.von ?? '11:30'),
        bis: text(s?.bis, standard.slots[i]?.bis ?? '13:30'),
        name: text(s?.name, standard.slots[i]?.name ?? 'Zeit'),
      }))
    : standard.slots
  const karteRoh = Array.isArray(d.karte) && d.karte.length > 0
    ? d.karte.map((block) => ({
        titel: text(block?.titel, 'Karte'),
        hinweis: text(block?.hinweis, '').startsWith('Auf dem Foto') ? '' : text(block?.hinweis, ''),
        gerichte: Array.isArray(block?.gerichte)
          ? block.gerichte.map((g) => ({
              nr: text(g?.nr, ''),
              name: text(g?.name, ''),
              note: text(g?.note, ''),
              preis: text(g?.preis, ''),
              menge: text(g?.menge, ''),
            }))
          : [],
      }))
    : standard.karte
  const karte = antonioIstPlatzhalterKarte(karteRoh) ? standard.karte : karteRoh
  const ruhetag = typeof d.ruhetag === 'number' && d.ruhetag >= 0 && d.ruhetag <= 6 ? d.ruhetag : standard.ruhetag
  const urlaube = Array.isArray(d.urlaube)
    ? d.urlaube.map((e) => ({
        von: text(e?.von, ''),
        bis: text(e?.bis, '') || text(e?.von, ''),
        art: sondertagArt(e?.art),
        text: text(e?.text, ''),
      }))
    : standard.urlaube
  const angebote = Array.isArray(d.angebote)
    ? d.angebote.map((a, i) => ({
        id: text(a?.id, '') || `anb-${i + 1}`,
        art: antonioAngebotArt(a?.art),
        titel: text(a?.titel, ''),
        text: text(a?.text, ''),
        preis: text(a?.preis, ''),
        von: text(a?.von, ''),
        bis: text(a?.bis, ''),
        aktiv: a?.aktiv !== false,
      }))
    : standard.angebote
  const team = Array.isArray(d.team)
    ? d.team
        .map((person, i) => ({
          id: text(person?.id, '') || `team-${i + 1}`,
          name: text(person?.name, ''),
          telefon: text(person?.telefon, ''),
          admin: person?.admin === true,
          handy: person?.handy === true,
        }))
        .filter((person) => person.name.trim() || person.telefon.trim())
    : standard.team
  return {
    name: text(d.name, standard.name) || standard.name,
    tagline: text(d.tagline, standard.tagline),
    address: text(d.address, standard.address) || standard.address,
    city: text(d.city, standard.city) || standard.city,
    phoneDisplay: text(d.phoneDisplay, standard.phoneDisplay) || standard.phoneDisplay,
    phoneTel: text(d.phoneTel, standard.phoneTel) || standard.phoneTel,
    ruhetag,
    slots,
    urlaube,
    karte,
    angebote,
    team,
  }
}

export function antonioNeuesTeamId(): string {
  return `team-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

/** WhatsApp nur an Handys im Team. Die Lokalnummer ist Festnetz und bleibt außen vor. */
export function antonioHandyZiele(inhalt: Pick<AntonioInhalt, 'team' | 'phoneTel'>): { name: string; telefon: string }[] {
  const festnetz = antonioTelefonNorm(inhalt.phoneTel)
  const gesehen = new Set<string>()
  const ziele: { name: string; telefon: string }[] = []
  for (const person of inhalt.team) {
    const telefon = person.telefon.trim()
    if (!telefon) continue
    if (!person.admin && !person.handy) continue
    const norm = antonioTelefonNorm(telefon)
    if (!norm || (festnetz && norm === festnetz) || gesehen.has(norm)) continue
    gesehen.add(norm)
    ziele.push({ name: person.name.trim() || telefon, telefon })
  }
  return ziele
}

function sondertagArt(wert: unknown): AntonioSondertagArt {
  return wert === 'feiertag' || wert === 'hinweis' || wert === 'urlaub' ? wert : 'urlaub'
}

export function loadAntonioInhalt(): AntonioInhalt {
  try {
    const raw = localStorage.getItem(ANTONIO_INHALT_KEY)
    if (!raw) return antonioStandardInhalt()
    return mergeInhalt(JSON.parse(raw))
  } catch {
    return antonioStandardInhalt()
  }
}

export function saveAntonioInhalt(inhalt: AntonioInhalt): void {
  const sauber = mergeInhalt(inhalt)
  localStorage.setItem(ANTONIO_INHALT_KEY, JSON.stringify(sauber))
  window.dispatchEvent(new Event(ANTONIO_INHALT_EVENT))
}

export function telefonZuTel(anzeige: string): string {
  const ziffern = anzeige.replace(/\D/g, '')
  if (!ziffern) return ANTONIO.phoneTel
  if (ziffern.startsWith('43')) return `+${ziffern}`
  if (ziffern.startsWith('0')) return `+43${ziffern.slice(1)}`
  return `+${ziffern}`
}

function oeffneFotoDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(FOTO_DB, 1)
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

export async function loadAntonioFotos(): Promise<Record<AntonioFotoSlot, string>> {
  const bilder = { ...ANTONIO_BILDER }
  const db = await oeffneFotoDb()
  if (!db) {
    return { ...bilder, ...memoryFotos }
  }
  const gelesen = await new Promise<Partial<Record<AntonioFotoSlot, string>>>((resolve) => {
    try {
      const tx = db.transaction(FOTO_STORE, 'readonly')
      const store = tx.objectStore(FOTO_STORE)
      const out: Partial<Record<AntonioFotoSlot, string>> = {}
      const slots = Object.keys(ANTONIO_BILDER) as AntonioFotoSlot[]
      let offen = slots.length
      if (offen === 0) {
        resolve(out)
        return
      }
      slots.forEach((slot) => {
        const req = store.get(slot)
        req.onsuccess = () => {
          if (typeof req.result === 'string' && req.result.startsWith('data:image/')) out[slot] = req.result
          offen -= 1
          if (offen === 0) resolve(out)
        }
        req.onerror = () => {
          offen -= 1
          if (offen === 0) resolve(out)
        }
      })
    } catch {
      resolve({})
    }
  })
  db.close()
  return { ...bilder, ...memoryFotos, ...gelesen }
}

export async function saveAntonioFoto(slot: AntonioFotoSlot, dataUrl: string): Promise<void> {
  if (!dataUrl.startsWith('data:image/')) return
  memoryFotos[slot] = dataUrl
  const db = await oeffneFotoDb()
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(FOTO_STORE, 'readwrite')
        tx.objectStore(FOTO_STORE).put(dataUrl, slot)
        tx.oncomplete = () => resolve()
        tx.onerror = () => resolve()
      } catch {
        resolve()
      }
    })
    db.close()
  }
  window.dispatchEvent(new Event(ANTONIO_INHALT_EVENT))
}
