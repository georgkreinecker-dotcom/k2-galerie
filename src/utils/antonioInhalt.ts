/**
 * Ristorante Antonio – gespeicherter Stand für Admin und Kundenseite.
 * Eigene Keys, niemals K2-/ök2-/VK2-Daten.
 * Texte liegen in localStorage. Fotos liegen in antonioFotos.ts.
 * Laden schreibt nichts zurück. Speichern nur nach Klick.
 */

import {
  ANTONIO,
  ANTONIO_ANGEBOTE_START,
  ANTONIO_KARTE,
  antonioAngebotArt,
  antonioIstAlteGedruckteKarte,
  antonioIstAlteOeffnungszeiten,
  antonioIstPlatzhalterKarte,
  type AntonioAngebot,
  type AntonioGericht,
  type AntonioKartenBlock,
  type AntonioSondertag,
  type AntonioSondertagArt,
} from '../config/ristoranteAntonio'
import { antonioTelefonNorm } from './antonioKunden'

export const ANTONIO_INHALT_KEY = 'ristorante-antonio-inhalt'
export const ANTONIO_INHALT_EVENT = 'antonio-inhalt-updated'

export type AntonioSlot = { von: string; bis: string; name: string }

export type AntonioTeamMitglied = {
  id: string
  name: string
  telefon: string
  admin: boolean
  handy: boolean
}

/** Die beiden Pächter. Sie betreiben die App. Eine Quelle für Standard und leeres Team. */
export const ANTONIO_PAECHTER: AntonioTeamMitglied[] = [
  { id: 'paechter-duli', name: 'Duli', telefon: '0664 5576297', admin: true, handy: true },
  { id: 'paechter-toni', name: 'Toni', telefon: '0660 6650560', admin: true, handy: true },
]

export function antonioPaechterTeam(): AntonioTeamMitglied[] {
  return ANTONIO_PAECHTER.map((person) => ({ ...person }))
}

/** Welche Pächter-Nummer gehört zu diesem Handy. */
export function antonioPaechterVonHandy(
  telefon: string,
  team: AntonioTeamMitglied[],
): AntonioTeamMitglied | null {
  const norm = antonioTelefonNorm(telefon)
  if (!norm) return null
  return team.find((person) => antonioTelefonNorm(person.telefon) === norm) ?? null
}

export type AntonioInhalt = {
  name: string
  tagline: string
  wirte: string
  einladungText: string
  flyerText: string
  tischkarteTitel: string
  tischkarteText: string
  address: string
  city: string
  phoneDisplay: string
  phoneTel: string
  facebook: string
  instagram: string
  lizenzKontoinhaber: string
  lizenzIban: string
  lizenzBic: string
  ruhetag: number
  slots: AntonioSlot[]
  urlaube: AntonioSondertag[]
  karte: AntonioKartenBlock[]
  angebote: AntonioAngebot[]
  team: AntonioTeamMitglied[]
}

export function antonioStandardInhalt(): AntonioInhalt {
  return {
    name: ANTONIO.name,
    tagline: ANTONIO.tagline,
    wirte: ANTONIO.wirte,
    einladungText: ANTONIO.einladungText,
    flyerText: ANTONIO.flyerText,
    tischkarteTitel: ANTONIO.tischkarteTitel,
    tischkarteText: ANTONIO.tischkarteText,
    address: ANTONIO.address,
    city: ANTONIO.city,
    phoneDisplay: ANTONIO.phoneDisplay,
    phoneTel: ANTONIO.phoneTel,
    facebook: '',
    instagram: '',
    lizenzKontoinhaber: '',
    lizenzIban: '',
    lizenzBic: '',
    ruhetag: ANTONIO.ruhetag,
    slots: ANTONIO.slots.map((s) => ({ von: s.von, bis: s.bis, name: s.name })),
    urlaube: [],
    team: antonioPaechterTeam(),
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
        bis: text(s?.bis, standard.slots[i]?.bis ?? '14:00'),
        name: text(s?.name, standard.slots[i]?.name ?? 'Zeit'),
      }))
    : standard.slots
  const slotsAktuell = antonioIstAlteOeffnungszeiten(slots) ? standard.slots : slots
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
  const karte = antonioIstPlatzhalterKarte(karteRoh) || antonioIstAlteGedruckteKarte(karteRoh)
    ? standard.karte
    : karteRoh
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
  const angeboteAktuell = angebote.map((a) => {
    if (a.id === 'empf-110' && a.preis === '7,50 €') return { ...a, preis: '11,50 €' }
    if (a.id === 'empf-122' && a.preis === '9,50 €') return { ...a, preis: '14,50 €' }
    if (a.id === 'spez-123' && a.preis === '9,50 €') return { ...a, preis: '15,50 €' }
    return a
  })
  const teamRoh = Array.isArray(d.team)
    ? d.team
        .map((person, i) => ({
          id: text(person?.id, '') || `team-${i + 1}`,
          name: text(person?.name, ''),
          telefon: text(person?.telefon, ''),
          admin: true,
          handy: true,
        }))
        .filter((person) => person.name.trim() || person.telefon.trim())
    : []
  const hatPaechter = teamRoh.some((person) => (
    person.id === 'paechter-duli'
    || person.id === 'paechter-toni'
    || person.name.trim() === 'Duli'
    || person.name.trim() === 'Toni'
  ))
  const team = hatPaechter ? teamRoh : standard.team
  return {
    name: text(d.name, standard.name) || standard.name,
    tagline: text(d.tagline, standard.tagline),
    wirte: text(d.wirte, standard.wirte) || standard.wirte,
    einladungText: text(d.einladungText, standard.einladungText) || standard.einladungText,
    flyerText: text(d.flyerText, standard.flyerText) || standard.flyerText,
    tischkarteTitel: text(d.tischkarteTitel, standard.tischkarteTitel) || standard.tischkarteTitel,
    tischkarteText: text(d.tischkarteText, standard.tischkarteText) || standard.tischkarteText,
    address: text(d.address, standard.address) || standard.address,
    city: text(d.city, standard.city) || standard.city,
    phoneDisplay: text(d.phoneDisplay, standard.phoneDisplay) || standard.phoneDisplay,
    phoneTel: text(d.phoneTel, standard.phoneTel) || standard.phoneTel,
    facebook: text(d.facebook, ''),
    instagram: text(d.instagram, ''),
    lizenzKontoinhaber: text(d.lizenzKontoinhaber, ''),
    lizenzIban: text(d.lizenzIban, ''),
    lizenzBic: text(d.lizenzBic, ''),
    ruhetag,
    slots: slotsAktuell,
    urlaube,
    karte,
    angebote: angeboteAktuell,
    team,
  }
}

/** WhatsApp an die Handys der Pächter. Die Lokalnummer ist Festnetz und bleibt außen vor. */
export function antonioHandyZiele(inhalt: Pick<AntonioInhalt, 'team' | 'phoneTel'>): { name: string; telefon: string }[] {
  const festnetz = antonioTelefonNorm(inhalt.phoneTel)
  const gesehen = new Set<string>()
  const ziele: { name: string; telefon: string }[] = []
  for (const person of inhalt.team) {
    const telefon = person.telefon.trim()
    if (!telefon) continue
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

export function antonioInhaltNorm(roh: unknown): AntonioInhalt {
  return mergeInhalt(roh)
}

/** Server-Inhalt nur übernehmen, wenn wirklich ein gespeicherter Stand da ist. Leeres Objekt darf lokalen Stand nicht ersetzen. */
export function antonioInhaltBrauchbar(roh: unknown): boolean {
  if (!roh || typeof roh !== 'object') return false
  const d = roh as Partial<AntonioInhalt>
  return typeof d.name === 'string' && d.name.trim().length > 0 && Array.isArray(d.karte) && d.karte.length > 0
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

function schreibeAntonioInhaltLokal(inhalt: AntonioInhalt): void {
  const sauber = mergeInhalt(inhalt)
  localStorage.setItem(ANTONIO_INHALT_KEY, JSON.stringify(sauber))
  window.dispatchEvent(new Event(ANTONIO_INHALT_EVENT))
}

function behalteKontoWennFehlt(next: AntonioInhalt, roh: unknown, bisher: AntonioInhalt): AntonioInhalt {
  if (!roh || typeof roh !== 'object') return next
  const d = roh as Partial<AntonioInhalt>
  return {
    ...next,
    lizenzKontoinhaber: 'lizenzKontoinhaber' in d ? next.lizenzKontoinhaber : bisher.lizenzKontoinhaber,
    lizenzIban: 'lizenzIban' in d ? next.lizenzIban : bisher.lizenzIban,
    lizenzBic: 'lizenzBic' in d ? next.lizenzBic : bisher.lizenzBic,
  }
}

/** Vom gemeinsamen Stand übernehmen. Schreibt nur einen brauchbaren Inhalt, nie leer. */
export function applyAntonioInhaltLokal(roh: unknown): boolean {
  if (!antonioInhaltBrauchbar(roh)) return false
  const bisher = loadAntonioInhalt()
  schreibeAntonioInhaltLokal(behalteKontoWennFehlt(mergeInhalt(roh), roh, bisher))
  return true
}

export function saveAntonioInhalt(inhalt: AntonioInhalt): void {
  schreibeAntonioInhaltLokal(inhalt)
  if (typeof window === 'undefined') return
  void import('./antonioStand').then((m) => {
    m.merkeAntonioStandLokal()
    return m.sendeAntonioStand()
  }).catch(() => {})
}

export function telefonZuTel(anzeige: string): string {
  const ziffern = anzeige.replace(/\D/g, '')
  if (!ziffern) return ANTONIO.phoneTel
  if (ziffern.startsWith('43')) return `+${ziffern}`
  if (ziffern.startsWith('0')) return `+43${ziffern.slice(1)}`
  return `+${ziffern}`
}
