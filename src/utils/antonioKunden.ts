/**
 * Ristorante Antonio – Kundenliste aus Anfragen und Bestellungen.
 * Eigener Key, niemals K2-/ök2-/VK2-Daten.
 * Laden schreibt nichts zurück. Speichern nur nach Klick.
 */

export const ANTONIO_KUNDEN_KEY = 'ristorante-antonio-kunden'
export const ANTONIO_KUNDEN_EVENT = 'antonio-kunden-updated'
/** Zuletzt auf diesem Gerät eingetragene Gast-Nummer. Bleibt, auch wenn die offene Anfrage zurückgesetzt wird. */
export const ANTONIO_GAST_TELEFON_KEY = 'ristorante-antonio-gast-telefon'

export type AntonioKundenArt = 'anfrage' | 'bestellung' | 'notiz' | 'feedback' | 'kontakt'

export type AntonioKundenEintrag = {
  zeit: string
  art: AntonioKundenArt
  text: string
}

export type AntonioKunde = {
  id: string
  name: string
  telefon: string
  telefonNorm: string
  email: string
  zuerst: string
  zuletzt: string
  notiz: string
  verlauf: AntonioKundenEintrag[]
}

function text(wert: unknown, fallback = ''): string {
  return typeof wert === 'string' ? wert : fallback
}

export function antonioTelefonNorm(telefon: string): string {
  const ziffern = telefon.replace(/\D/g, '')
  if (!ziffern) return ''
  if (ziffern.startsWith('43')) return ziffern
  if (ziffern.startsWith('0')) return `43${ziffern.slice(1)}`
  return ziffern
}

function mergeEintrag(roh: unknown): AntonioKundenEintrag | null {
  if (!roh || typeof roh !== 'object') return null
  const e = roh as Partial<AntonioKundenEintrag>
  const inhalt = text(e.text).trim()
  if (!inhalt) return null
  const art: AntonioKundenArt =
    e.art === 'bestellung' || e.art === 'notiz' || e.art === 'feedback' || e.art === 'kontakt' ? e.art : 'anfrage'
  return {
    zeit: text(e.zeit) || new Date().toISOString(),
    art,
    text: inhalt,
  }
}

function mergeKunde(roh: unknown): AntonioKunde | null {
  if (!roh || typeof roh !== 'object') return null
  const k = roh as Partial<AntonioKunde>
  const name = text(k.name).trim()
  const telefon = text(k.telefon).trim()
  const telefonNorm = text(k.telefonNorm) || antonioTelefonNorm(telefon)
  if (!name || !telefonNorm) return null
  const verlauf = Array.isArray(k.verlauf)
    ? k.verlauf.map(mergeEintrag).filter((e): e is AntonioKundenEintrag => e != null)
    : []
  return {
    id: text(k.id) || `ku-${telefonNorm}`,
    name,
    telefon,
    telefonNorm,
    email: text(k.email).trim(),
    zuerst: text(k.zuerst) || new Date().toISOString(),
    zuletzt: text(k.zuletzt) || new Date().toISOString(),
    notiz: text(k.notiz),
    verlauf,
  }
}

export function loadAntonioKunden(): AntonioKunde[] {
  try {
    const raw = localStorage.getItem(ANTONIO_KUNDEN_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(mergeKunde).filter((k): k is AntonioKunde => k != null)
  } catch {
    return []
  }
}

function schreiben(liste: AntonioKunde[]): void {
  localStorage.setItem(ANTONIO_KUNDEN_KEY, JSON.stringify(liste))
  window.dispatchEvent(new Event(ANTONIO_KUNDEN_EVENT))
}

export function merkeAntonioKunde(eingabe: {
  name: string
  telefon: string
  email?: string
  art: AntonioKundenArt
  text: string
  zeit?: string
}): AntonioKunde | null {
  const name = eingabe.name.trim()
  const telefon = eingabe.telefon.trim()
  const email = (eingabe.email ?? '').trim()
  const telefonNorm = antonioTelefonNorm(telefon)
  const eintragText = eingabe.text.trim()
  if (!name || !telefonNorm || !eintragText) return null
  const zeit = eingabe.zeit || new Date().toISOString()
  const liste = loadAntonioKunden()
  const vorhanden = liste.find((k) => k.telefonNorm === telefonNorm)
  const eintrag: AntonioKundenEintrag = { zeit, art: eingabe.art, text: eintragText }
  if (!vorhanden) {
    const neu: AntonioKunde = {
      id: `ku-${telefonNorm}`,
      name,
      telefon,
      telefonNorm,
      email,
      zuerst: zeit,
      zuletzt: zeit,
      notiz: '',
      verlauf: [eintrag],
    }
    schreiben([neu, ...liste])
    return neu
  }
  const next: AntonioKunde = {
    ...vorhanden,
    name,
    telefon,
    email: email || vorhanden.email,
    zuletzt: zeit,
    verlauf: [eintrag, ...vorhanden.verlauf].slice(0, 40),
  }
  schreiben([next, ...liste.filter((k) => k.id !== vorhanden.id)])
  return next
}

export function setAntonioKundeNotiz(id: string, notiz: string): void {
  const zeit = new Date().toISOString()
  const liste = loadAntonioKunden().map((k) => {
    if (k.id !== id) return k
    const textNotiz = notiz.trim()
    const verlauf = textNotiz
      ? [{ zeit, art: 'notiz' as const, text: textNotiz }, ...k.verlauf].slice(0, 40)
      : k.verlauf
    return { ...k, notiz: textNotiz, zuletzt: zeit, verlauf }
  })
  schreiben(liste)
}

export function removeAntonioKunde(id: string): void {
  schreiben(loadAntonioKunden().filter((k) => k.id !== id))
}

export function merkeAntonioGastTelefon(telefon: string, zeit = new Date().toISOString()): void {
  const nummer = telefon.trim()
  if (!antonioTelefonNorm(nummer)) return
  localStorage.setItem(ANTONIO_GAST_TELEFON_KEY, JSON.stringify({ telefon: nummer, zeit }))
  window.dispatchEvent(new Event(ANTONIO_KUNDEN_EVENT))
}

export function loadAntonioGastTelefon(): { telefon: string; zeit: string } | null {
  try {
    const raw = localStorage.getItem(ANTONIO_GAST_TELEFON_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { telefon?: unknown; zeit?: unknown }
    const telefon = typeof parsed.telefon === 'string' ? parsed.telefon.trim() : ''
    if (!antonioTelefonNorm(telefon)) return null
    return { telefon, zeit: typeof parsed.zeit === 'string' ? parsed.zeit : '' }
  } catch {
    return null
  }
}

export function antonioKundeNachTelefon(telefon: string, liste = loadAntonioKunden()): AntonioKunde | null {
  const norm = antonioTelefonNorm(telefon)
  if (!norm) return null
  return liste.find((k) => k.telefonNorm === norm) ?? null
}

export function antonioKundenSuche(liste: readonly AntonioKunde[], suche: string): AntonioKunde[] {
  const q = suche.trim().toLowerCase()
  if (!q) return [...liste]
  return liste.filter((k) =>
    [k.name, k.telefon, k.email, k.notiz, ...k.verlauf.map((e) => e.text)].some((teil) => teil.toLowerCase().includes(q)),
  )
}
