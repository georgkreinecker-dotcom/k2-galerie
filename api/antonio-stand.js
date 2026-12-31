/**
 * Ristorante Antonio – gemeinsamer Admin-Stand lesen und schreiben.
 * GET: aktuellen Stand. POST: nach bewusstem Speichern.
 * Vercel Blob, eigener Pfad. Niemals gallery-data.json.
 */
import { get, put, list } from '@vercel/blob'
import {
  ANTONIO_STAND_BLOB,
  ANTONIO_STAND_MAX_BYTES,
  antonioStandDarfErstesSchreiben,
  antonioStandDarfSchreiben,
  antonioStandIstHochbringen,
  antonioStandPaketNorm,
  antonioStandPaketOhneKonto,
  antonioStandSchutzOk,
} from './_lib/antonioStandShared.js'

async function leseBlobJson() {
  try {
    const listed = await list({ prefix: ANTONIO_STAND_BLOB, limit: 20 })
    const blob = (listed?.blobs || []).find((eintrag) => eintrag.pathname === ANTONIO_STAND_BLOB)
    if (blob?.url) {
      const trenner = blob.url.includes('?') ? '&' : '?'
      const stand = blob.uploadedAt instanceof Date ? blob.uploadedAt.getTime() : Date.now()
      const antwort = await fetch(`${blob.url}${trenner}v=${stand}`, { cache: 'no-store' })
      if (antwort.ok) {
        const text = await antwort.text()
        if (text) return JSON.parse(text)
      }
    }
  } catch {
    /* Fallback: get, falls list gerade nicht geht. */
  }
  const result = await get(ANTONIO_STAND_BLOB, { access: 'public', useCache: false })
  if (!result || result.statusCode !== 200 || !result.stream) return null
  const chunks = []
  for await (const chunk of result.stream) chunks.push(chunk)
  const text = Buffer.concat(chunks).toString('utf8')
  if (!text) return null
  return JSON.parse(text)
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Antonio-Schluessel, X-Antonio-Hochbringen')
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0')
  if (req.method === 'OPTIONS') return res.status(200).end()

  if (req.method === 'GET') {
    const pruefen = String(req.url || '').includes('pruefen=1')
    if (pruefen && !antonioStandSchutzOk(req.headers)) {
      return res.status(401).json({ error: 'Alltag-Schlüssel fehlt oder stimmt nicht.' })
    }
    try {
      const stand = await leseBlobJson()
      const paket = antonioStandPaketNorm(stand)
      if (!paket) return res.status(404).json({ error: 'Noch kein gemeinsamer Stand' })
      const darfKonto = antonioStandSchutzOk(req.headers)
      return res.status(200).json(darfKonto ? paket : antonioStandPaketOhneKonto(paket))
    } catch (err) {
      const msg = (err?.message || String(err)).trim()
      if (/not found|404|No blob/i.test(msg)) {
        return res.status(404).json({ error: 'Noch kein gemeinsamer Stand' })
      }
      return res.status(500).json({ error: 'Laden fehlgeschlagen', hint: msg.substring(0, 200) })
    }
  }

  if (!antonioStandSchutzOk(req.headers)) {
    return res.status(401).json({ error: 'Alltag-Schlüssel fehlt oder stimmt nicht.' })
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Nur GET oder POST erlaubt' })
  }

  let body = ''
  for await (const chunk of req) body += chunk
  if (!body || body.length > ANTONIO_STAND_MAX_BYTES) {
    return res.status(400).json({ error: 'Daten zu groß oder leer' })
  }

  let parsed
  try {
    parsed = JSON.parse(body)
  } catch {
    return res.status(400).json({ error: 'Ungültiges JSON' })
  }

  const paket = antonioStandPaketNorm(parsed)
  if (!paket) {
    return res.status(400).json({ error: 'Stand unvollständig. Speisekarte und Name müssen da sein.' })
  }

  try {
    let bisher = null
    try {
      bisher = antonioStandPaketNorm(await leseBlobJson())
    } catch {
      bisher = null
    }
    if (!antonioStandDarfErstesSchreiben(bisher, antonioStandIstHochbringen(req.headers))) {
      return res.status(409).json({ error: 'Zuerst den Stand vom Mac hochbringen.' })
    }
    if (!antonioStandDarfSchreiben(paket, bisher)) {
      return res.status(400).json({ error: 'Leerer Stand überschreibt den vorhandenen nicht.' })
    }
    paket.updatedAt = new Date().toISOString()
    await put(ANTONIO_STAND_BLOB, JSON.stringify(paket), {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    })
    return res.status(200).json({ success: true, updatedAt: paket.updatedAt })
  } catch (err) {
    const msg = (err?.message || String(err)).trim()
    return res.status(500).json({ error: 'Speichern fehlgeschlagen', hint: msg.substring(0, 300) })
  }
}
