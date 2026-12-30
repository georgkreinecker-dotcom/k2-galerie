/**
 * Eine Serverless-Hülle: öffentliche Pfade bleiben, intern ruft dieselbe Handler-Logik.
 * Vercel Hobby zählt nur Dateien direkt in api/ (ohne _-Ordner).
 */
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

export function k2routeFromReq(req) {
  const q = req && req.query ? req.query.k2route : ''
  if (typeof q === 'string' && q.trim()) return q.trim()
  if (Array.isArray(q) && typeof q[0] === 'string') return q[0].trim()
  return ''
}

export async function ladeHandler(relPath) {
  const mod = await import(relPath)
  if (typeof mod.default === 'function') return mod.default
  if (typeof mod.default?.default === 'function') return mod.default.default
  const cjs = require(relPath.startsWith('file:') ? new URL(relPath) : relPath)
  if (typeof cjs === 'function') return cjs
  if (typeof cjs?.default === 'function') return cjs.default
  throw new Error('Handler fehlt: ' + relPath)
}

export async function dispatchK2Route(req, res, routes) {
  const route = k2routeFromReq(req)
  const rel = routes[route]
  if (!rel) {
    return res.status(404).json({ error: 'Unbekannte API-Route' })
  }
  const handler = await ladeHandler(new URL(rel, import.meta.url).href)
  return handler(req, res)
}
