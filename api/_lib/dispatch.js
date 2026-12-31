/**
 * Eine Serverless-Hülle: öffentliche Pfade bleiben, intern ruft dieselbe Handler-Logik.
 * Vercel Hobby zählt nur Dateien direkt in api/ (ohne _-Ordner).
 * CommonJS, weil Vercel .js ohne "type": "module" als CommonJS lädt.
 * Handler nur über feste import()/require()-Pfade in den Einstiegen laden,
 * sonst packt Vercel die Dateien nicht mit und live kommt MODULE_NOT_FOUND.
 */

function k2routeFromReq(req) {
  const q = req && req.query ? req.query.k2route : ''
  if (typeof q === 'string' && q.trim()) return q.trim()
  if (Array.isArray(q) && typeof q[0] === 'string') return q[0].trim()
  return ''
}

async function ladeHandler(loader) {
  const loaded = typeof loader === 'function' ? await loader() : loader
  if (typeof loaded === 'function') return loaded
  if (typeof loaded?.default === 'function') return loaded.default
  if (typeof loaded?.default?.default === 'function') return loaded.default.default
  throw new Error('Handler fehlt')
}

async function dispatchK2Route(req, res, routes) {
  const route = k2routeFromReq(req)
  const loader = routes[route]
  if (!loader) {
    return res.status(404).json({ error: 'Unbekannte API-Route' })
  }
  try {
    const handler = await ladeHandler(loader)
    return handler(req, res)
  } catch (err) {
    console.error('dispatchK2Route:', route, err)
    return res.status(500).json({ error: 'API-Start fehlgeschlagen' })
  }
}

module.exports = { k2routeFromReq, ladeHandler, dispatchK2Route }
