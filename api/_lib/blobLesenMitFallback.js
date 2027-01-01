/**
 * Blob lesen mit Fallback. Bei 403/Fehler vorhandene Datei ausliefern.
 * Niemals leer schreiben. Niemals K2-Daten für andere Mandanten.
 */
import { get } from '@vercel/blob'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export function blobFehlerText(err) {
  return String(err?.message || err || '').trim()
}

export function istBlobZugriffFehler(err) {
  const msg = blobFehlerText(err)
  return /403|Forbidden|401|Unauthorized|Failed to fetch blob|BlobStoreSuspended|suspended|token|BLOB_READ_WRITE|authorization/i.test(msg)
}

export async function leseBlobAlsBuffer(pathname) {
  const result = await get(pathname, { access: 'public' })
  if (!result || result.statusCode !== 200 || !result.stream) return null
  const chunks = []
  for await (const chunk of result.stream) chunks.push(chunk)
  const buffer = Buffer.concat(chunks)
  return buffer.length ? buffer : null
}

export function leseErsteVorhandeneDatei(relPfade) {
  for (const rel of relPfade) {
    if (!rel || typeof rel !== 'string') continue
    const full = join(process.cwd(), rel)
    if (!existsSync(full)) continue
    try {
      const buffer = readFileSync(full)
      if (buffer && buffer.length > 0) return buffer
    } catch {
      /* nächste Datei */
    }
  }
  return null
}

export function jsonAusBuffer(buffer) {
  if (!buffer || !buffer.length) return null
  try {
    return JSON.parse(Buffer.isBuffer(buffer) ? buffer.toString('utf8') : String(buffer))
  } catch {
    return null
  }
}

export function galleryDatenHabenWerke(buffer) {
  const daten = jsonAusBuffer(buffer)
  return Boolean(daten && Array.isArray(daten.artworks) && daten.artworks.length > 0)
}

export function kassaDatenSindJsonObjekt(buffer) {
  const daten = jsonAusBuffer(buffer)
  return Boolean(daten && typeof daten === 'object' && !Array.isArray(daten))
}

/** Nur K2 darf die vorhandene gallery-data.json als Fallback nutzen. */
export function galleryFallbackDateipfade(tenantId) {
  if (tenantId === 'k2') {
    return ['public/gallery-data.json', 'dist/gallery-data.json', 'gallery-data.json']
  }
  return []
}

export function kassaFallbackDateipfade(tenantId) {
  if (tenantId === 'k2') {
    return ['public/kassa-data-k2.json', 'dist/kassa-data-k2.json', 'kassa-data-k2.json']
  }
  return []
}

function hostAusReq(req) {
  const forwarded = req?.headers?.['x-forwarded-host']
  const host = typeof forwarded === 'string' && forwarded.trim()
    ? forwarded.split(',')[0].trim()
    : String(req?.headers?.host || '').trim()
  return host
}

export async function leseStatischesJsonVomHost(req, pfad) {
  const host = hostAusReq(req)
  if (!host || !pfad) return null
  const protoHeader = req?.headers?.['x-forwarded-proto']
  const proto = typeof protoHeader === 'string' && protoHeader.trim()
    ? protoHeader.split(',')[0].trim()
    : host.includes('localhost') || host.startsWith('127.')
      ? 'http'
      : 'https'
  const url = `${proto}://${host}${pfad.startsWith('/') ? pfad : `/${pfad}`}`
  try {
    const antwort = await fetch(url, { cache: 'no-store' })
    if (!antwort.ok) return null
    const contentType = String(antwort.headers.get('content-type') || '')
    if (/text\/html/i.test(contentType)) return null
    const buffer = Buffer.from(await antwort.arrayBuffer())
    return buffer.length ? buffer : null
  } catch {
    return null
  }
}

export async function leseGalleryDatenMitFallback({ req, tenantId, blobPfad }) {
  try {
    const blob = await leseBlobAlsBuffer(blobPfad)
    if (blob && galleryDatenHabenWerke(blob)) {
      return { buffer: blob, quelle: 'blob' }
    }
    if (blob && tenantId !== 'k2') {
      return { buffer: blob, quelle: 'blob' }
    }
  } catch (err) {
    console.error('gallery blob lesen:', blobFehlerText(err).substring(0, 200))
  }

  const datei = leseErsteVorhandeneDatei(galleryFallbackDateipfade(tenantId))
  if (datei && galleryDatenHabenWerke(datei)) {
    return { buffer: datei, quelle: 'datei' }
  }

  if (tenantId === 'k2') {
    const statisch = await leseStatischesJsonVomHost(req, '/gallery-data.json')
    if (statisch && galleryDatenHabenWerke(statisch)) {
      return { buffer: statisch, quelle: 'statisch' }
    }
  }

  return null
}

export async function leseKassaDatenMitFallback({ req, tenantId, blobPfad }) {
  try {
    const blob = await leseBlobAlsBuffer(blobPfad)
    if (blob && kassaDatenSindJsonObjekt(blob)) {
      return { buffer: blob, quelle: 'blob' }
    }
  } catch (err) {
    console.error('kassa blob lesen:', blobFehlerText(err).substring(0, 200))
  }

  const datei = leseErsteVorhandeneDatei(kassaFallbackDateipfade(tenantId))
  if (datei && kassaDatenSindJsonObjekt(datei)) {
    return { buffer: datei, quelle: 'datei' }
  }

  return null
}
