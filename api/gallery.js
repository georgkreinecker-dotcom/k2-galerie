/**
 * Galerie- und Kassa-Daten: eine Function, öffentliche Pfade per Rewrite.
 * Feste import()-Pfade, damit Vercel die Handler-Dateien mitpackt.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  'gallery-data': () => import('./_lib/handlers/gallery-data-get.js'),
  'gallery-data-get': () => import('./_lib/handlers/gallery-data-get.js'),
  'gallery-data-legacy': () => import('./_lib/handlers/gallery-data.js'),
  'write-gallery-data': () => import('./_lib/handlers/write-gallery-data.js'),
  'kassa-data': () => import('./_lib/handlers/kassa-data-get.js'),
  'kassa-data-get': () => import('./_lib/handlers/kassa-data-get.js'),
  'write-kassa-data': () => import('./_lib/handlers/write-kassa-data.js'),
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
