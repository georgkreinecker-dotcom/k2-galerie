/**
 * Kassa-Snapshot vom Blob lesen (GET). Query: tenantId, optional vk2PilotId
 * Blob 403: kein 500. Vorhandene Datei wenn da, sonst geschützter Status. Nie leer schreiben.
 */
import { leseKassaDatenMitFallback } from '../blobLesenMitFallback.js'

function isSafeTenantId(id) {
  if (!id || typeof id !== 'string') return false
  return /^[a-z0-9-]{1,64}$/.test(id)
}

function parseTenantIdOrNull(rawValue) {
  const raw = String(rawValue ?? '').toLowerCase().trim()
  if (!raw) return null
  if (raw === 'k2' || raw === 'oeffentlich' || raw === 'vk2') return raw
  if (isSafeTenantId(raw)) return raw
  return null
}

function isSafePilotId(id) {
  if (!id || typeof id !== 'string') return false
  return /^\d{1,8}$/.test(id)
}

function getBlobPath(tenantId, vk2PilotId) {
  if (tenantId === 'k2') return 'kassa-data-k2.json'
  if (tenantId === 'oeffentlich') return 'kassa-data-oeffentlich.json'
  if (tenantId === 'vk2' && vk2PilotId && isSafePilotId(vk2PilotId)) {
    return `kassa-data-vk2-pilot-${vk2PilotId}.json`
  }
  if (tenantId === 'vk2') return 'kassa-data-vk2.json'
  if (isSafeTenantId(tenantId)) return `kassa-data-${tenantId}.json`
  return 'kassa-data-k2.json'
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0')
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    return res.status(200).end()
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Nur GET erlaubt' })
  }

  const q = req.query || {}
  const tenantId = parseTenantIdOrNull(q.tenantId ?? q.tenant)
  if (!tenantId) {
    return res.status(400).json({ error: 'tenantId fehlt oder ist ungültig' })
  }
  const pilotRaw = q.vk2PilotId != null ? String(q.vk2PilotId).replace(/\D/g, '').slice(0, 8) : ''
  const pathname = getBlobPath(tenantId, pilotRaw && tenantId === 'vk2' ? pilotRaw : null)

  try {
    const gelesen = await leseKassaDatenMitFallback({ req, tenantId, blobPfad: pathname })
    if (!gelesen?.buffer) {
      return res.status(503).json({
        error: 'Kassa-Stand gerade nicht lesbar',
        hint: 'Lokaler Kassa-Stand bleibt. Bitte später erneut.',
      })
    }
    res.setHeader('Content-Type', 'application/json')
    return res.end(gelesen.buffer)
  } catch (err) {
    const msg = (err?.message || String(err)).trim()
    if (/not found|404|No blob/i.test(msg)) {
      return res.status(404).json({ error: 'Noch kein Kassa-Stand' })
    }
    console.error('kassa-data-get GET:', err)
    return res.status(503).json({
      error: 'Kassa-Stand gerade nicht lesbar',
      hint: 'Lokaler Kassa-Stand bleibt. Bitte später erneut.',
    })
  }
}
