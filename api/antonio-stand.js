/**
 * Ristorante Antonio – gemeinsamer Admin-Stand lesen und schreiben.
 * GET: aktuellen Stand. POST: nach bewusstem Speichern.
 * Vercel Blob, eigener Pfad. Niemals gallery-data.json.
 * Blob 403: vorhandene Fallback-Datei ausliefern, niemals leer schreiben.
 * Schreiben bei Blob 403: vorhandenen Stand behalten, dann Blob oder GitHub.
 */
import { list, put } from '@vercel/blob'
import {
  antonioStandDatenBrauchbar,
  istBlobZugriffFehler,
  jsonAusBuffer,
  leseAntonioStandMitFallback,
  leseBlobAlsBuffer,
} from './_lib/blobLesenMitFallback.js'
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
import {
  antonioStandNeueresPaket,
  leseAntonioStandVonGithubRoh,
  schreibeAntonioStandNachGithub,
} from './_lib/antonioStandGithub.js'

async function leseStandMitQuelle(req) {
  try {
    const listed = await list({ prefix: ANTONIO_STAND_BLOB, limit: 20 })
    const blob = (listed?.blobs || []).find((eintrag) => eintrag.pathname === ANTONIO_STAND_BLOB)
    if (blob?.url) {
      const trenner = blob.url.includes('?') ? '&' : '?'
      const stand = blob.uploadedAt instanceof Date ? blob.uploadedAt.getTime() : Date.now()
      const antwort = await fetch(`${blob.url}${trenner}v=${stand}`, { cache: 'no-store' })
      if (antwort.ok) {
        const text = await antwort.text()
        if (text) {
          const roh = JSON.parse(text)
          if (antonioStandDatenBrauchbar(Buffer.from(JSON.stringify(roh)))) {
            return { roh, quelle: 'blob' }
          }
        }
      }
    }
  } catch {
    /* Fallback: get, GitHub, Datei, Host. */
  }
  const gelesen = await leseAntonioStandMitFallback({ req, blobPfad: ANTONIO_STAND_BLOB })
  const dateiPaket = antonioStandPaketNorm(jsonAusBuffer(gelesen?.buffer))
  const githubPaket = await leseAntonioStandVonGithubRoh()
  const gewaehlt = antonioStandNeueresPaket(githubPaket, dateiPaket)
  if (gewaehlt && githubPaket && gewaehlt === githubPaket && (!dateiPaket || githubPaket.updatedAt !== dateiPaket.updatedAt)) {
    return { roh: githubPaket, quelle: 'github' }
  }
  if (dateiPaket) {
    return { roh: dateiPaket, quelle: gelesen?.quelle || 'datei' }
  }
  if (githubPaket) return { roh: githubPaket, quelle: 'github' }
  if (!gelesen?.buffer) return null
  const roh = jsonAusBuffer(gelesen.buffer)
  if (!roh) return null
  return { roh, quelle: gelesen.quelle || 'blob' }
}

async function leseBisherFuerSchreiben(req) {
  try {
    const blob = await leseBlobAlsBuffer(ANTONIO_STAND_BLOB)
    const ausBlob = antonioStandPaketNorm(jsonAusBuffer(blob))
    if (ausBlob) return ausBlob
  } catch (err) {
    console.error('antonio blob lesen beim Schreiben:', String(err?.message || err).slice(0, 200))
  }
  const gelesen = await leseStandMitQuelle(req)
  return antonioStandPaketNorm(gelesen?.roh)
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Antonio-Schluessel, X-Antonio-Hochbringen')
  res.setHeader('Access-Control-Expose-Headers', 'X-Antonio-Stand-Quelle')
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0')
  if (req.method === 'OPTIONS') return res.status(200).end()

  if (req.method === 'GET') {
    const pruefen = String(req.url || '').includes('pruefen=1')
    if (pruefen && !antonioStandSchutzOk(req.headers)) {
      return res.status(401).json({ error: 'Alltag-Schlüssel fehlt oder stimmt nicht.' })
    }
    try {
      const gelesen = await leseStandMitQuelle(req)
      const paket = antonioStandPaketNorm(gelesen?.roh)
      if (!paket) return res.status(404).json({ error: 'Noch kein gemeinsamer Stand' })
      if (gelesen.quelle && gelesen.quelle !== 'blob') {
        res.setHeader('X-Antonio-Stand-Quelle', gelesen.quelle)
      }
      const darfKonto = antonioStandSchutzOk(req.headers)
      return res.status(200).json(darfKonto ? paket : antonioStandPaketOhneKonto(paket))
    } catch (err) {
      const msg = (err?.message || String(err)).trim()
      if (/not found|404|No blob/i.test(msg)) {
        return res.status(404).json({ error: 'Noch kein gemeinsamer Stand' })
      }
      return res.status(503).json({
        error: 'Stand gerade nicht lesbar',
        hint: 'Lokaler Stand bleibt. Vorhandener Stand wird nicht überschrieben.',
      })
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

  if (parsed?.dryRun === true) {
    let blobLesen = false
    try {
      await list({ prefix: ANTONIO_STAND_BLOB, limit: 1 })
      blobLesen = true
    } catch (err) {
      blobLesen = false
      console.error('antonio dryRun blob:', String(err?.message || err).slice(0, 200))
    }
    const bisher = await leseBisherFuerSchreiben(req)
    return res.status(200).json({
      success: true,
      dryRun: true,
      blobLesen,
      vorhandenerStand: Boolean(bisher),
      karte: Array.isArray(bisher?.inhalt?.karte) ? bisher.inhalt.karte.length : 0,
    })
  }

  const paket = antonioStandPaketNorm(parsed)
  if (!paket) {
    return res.status(400).json({ error: 'Stand unvollständig. Speisekarte und Name müssen da sein.' })
  }

  try {
    const bisher = await leseBisherFuerSchreiben(req)
    if (!antonioStandDarfErstesSchreiben(bisher, antonioStandIstHochbringen(req.headers))) {
      return res.status(409).json({ error: 'Zuerst den Stand vom Mac hochbringen.' })
    }
    if (!antonioStandDarfSchreiben(paket, bisher)) {
      return res.status(400).json({ error: 'Leerer Stand überschreibt den vorhandenen nicht.' })
    }
    paket.updatedAt = new Date().toISOString()
    let blobOk = false
    let blobFehler = ''
    try {
      await put(ANTONIO_STAND_BLOB, JSON.stringify(paket), {
        access: 'public',
        contentType: 'application/json',
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: 60,
      })
      blobOk = true
    } catch (err) {
      blobFehler = String(err?.message || err).trim()
      console.error('antonio blob schreiben:', blobFehler.slice(0, 200))
    }
    const github = await schreibeAntonioStandNachGithub(paket)
    if (!blobOk && !github.ok) {
      const blobHinweis = istBlobZugriffFehler({ message: blobFehler }) || /403|Forbidden/i.test(blobFehler)
        ? 'Blob gerade nicht beschreibbar.'
        : (blobFehler || 'Blob speichern fehlgeschlagen.')
      return res.status(503).json({
        error: 'Speichern fehlgeschlagen',
        hint: `${blobHinweis} ${github.grund || ''} Vorhandener Stand bleibt.`.trim().substring(0, 300),
      })
    }
    return res.status(200).json({
      success: true,
      updatedAt: paket.updatedAt,
      quelle: blobOk ? 'blob' : 'github',
    })
  } catch (err) {
    const msg = (err?.message || String(err)).trim()
    return res.status(503).json({
      error: 'Speichern fehlgeschlagen',
      hint: `Vorhandener Stand bleibt. ${msg}`.substring(0, 300),
    })
  }
}
