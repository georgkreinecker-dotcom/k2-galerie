/**
 * Vercel Serverless: gallery-data aus Vercel Blob lesen und ausliefern.
 * Tenantfähig: ?tenantId=k2|oeffentlich|vk2| oder beliebiger sicherer Mandant (a-z0-9-, max 64 Zeichen).
 * Mandantenzahl = nur durch Speicher begrenzt (ein Blob pro Mandant).
 * Blob 403: vorhandene gallery-data.json ausliefern, niemals leer, niemals K2 in ök2.
 */
import { leseGalleryDatenMitFallback } from '../blobLesenMitFallback.js'

const LEGACY_TENANTS = ['k2', 'oeffentlich', 'vk2']

/** Erlaubt: Kleinbuchstaben, Ziffern, Bindestrich; 1–64 Zeichen. Verhindert Path-Traversal. */
function isSafeTenantId(id) {
  if (!id || typeof id !== 'string') return false
  return /^[a-z0-9-]{1,64}$/.test(id)
}

function getBlobPath(tenantId) {
  if (tenantId === 'k2') return 'gallery-data.json'
  if (tenantId === 'oeffentlich') return 'gallery-data-oeffentlich.json'
  if (tenantId === 'vk2') return 'gallery-data-vk2.json'
  if (isSafeTenantId(tenantId)) return `gallery-data-${tenantId}.json`
  return 'gallery-data.json'
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0')
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Cache-Control, Pragma, Expires, If-None-Match, If-Modified-Since, X-Requested-With, X-Data-Version, X-Build-ID, X-Timestamp')
    res.setHeader('Access-Control-Max-Age', '86400')
    return res.status(200).end()
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Nur GET erlaubt' })
  }

  const tenantRaw = req.query?.tenantId ?? req.query?.tenant
  const tenantId = String(tenantRaw || '').toLowerCase().trim()
  const hasTenantParam = tenantRaw != null && String(tenantRaw).trim() !== ''
  if (hasTenantParam && !(LEGACY_TENANTS.includes(tenantId) || isSafeTenantId(tenantId))) {
    return res.status(400).json({ error: 'Ungültiger tenantId' })
  }
  const effectiveTenantId = hasTenantParam ? tenantId : 'k2'
  const pathname = getBlobPath(effectiveTenantId)

  try {
    const gelesen = await leseGalleryDatenMitFallback({
      req,
      tenantId: effectiveTenantId,
      blobPfad: pathname,
    })
    if (!gelesen?.buffer) {
      if (effectiveTenantId === 'k2') {
        return res.status(503).json({
          error: 'Galerie-Stand gerade nicht lesbar',
          hint: 'Vorhandene Daten bleiben. Bitte später erneut.',
        })
      }
      return res.status(404).json({ error: 'Noch keine Daten', hint: 'Zuerst am iPad/Mac „Daten an Server senden“ tippen.' })
    }
    res.setHeader('Content-Type', 'application/json')
    if (gelesen.quelle !== 'blob') {
      res.setHeader('X-K2-Gallery-Quelle', gelesen.quelle)
    }
    return res.end(gelesen.buffer)
  } catch (err) {
    console.error('gallery-data GET:', err)
    return res.status(503).json({
      error: 'Galerie-Stand gerade nicht lesbar',
      hint: 'Vorhandene Daten bleiben. Bitte später erneut.',
    })
  }
}
