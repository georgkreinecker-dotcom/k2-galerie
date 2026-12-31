/**
 * Eine Serverless-Hülle: öffentliche Pfade bleiben, intern ruft dieselbe Handler-Logik.
 * Vercel Hobby zählt nur Dateien direkt in api/ (ohne _-Ordner).
 * CommonJS, weil Vercel .js ohne "type": "module" als CommonJS lädt.
 * Die Meta-URL von ES-Modulen ist dort verboten und hat gallery/stripe/misc/pilot/upload live abstürzen lassen.
 */
const path = require('node:path')
const { pathToFileURL } = require('node:url')

function k2routeFromReq(req) {
  const q = req && req.query ? req.query.k2route : ''
  if (typeof q === 'string' && q.trim()) return q.trim()
  if (Array.isArray(q) && typeof q[0] === 'string') return q[0].trim()
  return ''
}

function handlerPfad(relPath) {
  if (typeof relPath !== 'string' || !relPath) return relPath
  if (relPath.startsWith('file:')) return relPath
  if (path.isAbsolute(relPath)) return pathToFileURL(relPath).href
  return pathToFileURL(path.join(__dirname, relPath)).href
}

async function ladeHandler(relPath) {
  const href = handlerPfad(relPath)
  try {
    const mod = await import(href)
    if (typeof mod.default === 'function') return mod.default
    if (typeof mod.default?.default === 'function') return mod.default.default
    if (typeof mod === 'function') return mod
  } catch (_) {
    /* CJS-Handler weiter unten. */
  }
  const abs = href.startsWith('file:') ? path.normalize(new URL(href).pathname) : relPath
  const cjs = require(abs)
  if (typeof cjs === 'function') return cjs
  if (typeof cjs?.default === 'function') return cjs.default
  throw new Error('Handler fehlt: ' + relPath)
}

async function dispatchK2Route(req, res, routes) {
  const route = k2routeFromReq(req)
  const rel = routes[route]
  if (!rel) {
    return res.status(404).json({ error: 'Unbekannte API-Route' })
  }
  try {
    const handler = await ladeHandler(rel)
    return handler(req, res)
  } catch (err) {
    console.error('dispatchK2Route:', route, err)
    return res.status(500).json({ error: 'API-Start fehlgeschlagen' })
  }
}

module.exports = { k2routeFromReq, ladeHandler, dispatchK2Route }
