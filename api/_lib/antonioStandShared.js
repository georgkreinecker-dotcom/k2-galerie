/**
 * Ristorante Antonio – gemeinsamer Admin-Stand.
 * Eigene Blob-/Dateipfade, niemals gallery-data oder K2-Keys.
 */

export const ANTONIO_STAND_BLOB = 'ristorante-antonio-stand.json'
export const ANTONIO_STAND_MAX_BYTES = 8 * 1024 * 1024

export function antonioStandInhaltBrauchbar(inhalt) {
  if (!inhalt || typeof inhalt !== 'object') return false
  return typeof inhalt.name === 'string' && inhalt.name.trim().length > 0
    && Array.isArray(inhalt.karte) && inhalt.karte.length > 0
}

export function antonioStandPaketNorm(roh) {
  if (!roh || typeof roh !== 'object') return null
  if (!antonioStandInhaltBrauchbar(roh.inhalt)) return null
  const fotos = roh.fotos && typeof roh.fotos === 'object' ? roh.fotos : {}
  return {
    version: 1,
    updatedAt: typeof roh.updatedAt === 'string' && roh.updatedAt ? roh.updatedAt : new Date().toISOString(),
    inhalt: roh.inhalt,
    fotos,
  }
}

/** Leere Speisekarte darf einen vorhandenen Stand nicht überschreiben. */
export function antonioStandDarfSchreiben(neu, bisher) {
  if (!neu) return false
  if (!bisher) return true
  const neuAnzahl = Array.isArray(neu.inhalt?.karte) ? neu.inhalt.karte.length : 0
  const altAnzahl = Array.isArray(bisher.inhalt?.karte) ? bisher.inhalt.karte.length : 0
  if (altAnzahl >= 2 && neuAnzahl === 0) return false
  return true
}

export const ANTONIO_STAND_SCHLUESSEL_HEADER = 'x-antonio-schluessel'
export const ANTONIO_STAND_HOCHBRINGEN_HEADER = 'x-antonio-hochbringen'

export function antonioStandSchluesselAusEnv(env = process.env) {
  return String(env?.ANTONIO_STAND_SCHLUESSEL || '').trim()
}

export function antonioStandKopfWert(headers, name) {
  if (!headers || typeof headers !== 'object') return ''
  const direkt = headers[name] ?? headers[name.toLowerCase()] ?? headers[name.toUpperCase()]
  if (typeof direkt === 'string') return direkt.trim()
  const ziel = name.toLowerCase()
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === ziel) return String(headers[key] || '').trim()
  }
  return ''
}

/** Online: ohne gesetzten Schlüssel bleibt Lesen und Schreiben zu. */
export function antonioStandSchutzOk(headers, env = process.env) {
  const erwartet = antonioStandSchluesselAusEnv(env)
  if (!erwartet) return false
  return antonioStandKopfWert(headers, ANTONIO_STAND_SCHLUESSEL_HEADER) === erwartet
}

export function antonioStandIstHochbringen(headers) {
  return antonioStandKopfWert(headers, ANTONIO_STAND_HOCHBRINGEN_HEADER) === '1'
}

/** Leerer Blob: nur bewusstes Hochbringen, nicht das erste Handy. */
export function antonioStandDarfErstesSchreiben(bisher, hochbringen) {
  if (bisher) return true
  return Boolean(hochbringen)
}
