/**
 * Sitemap, Rückmeldungen, Marketing-Zuordnung: eine Function.
 * Feste import()/require()-Pfade, damit Vercel die Handler-Dateien mitpackt.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  sitemap: () => import('./_lib/handlers/sitemap.js'),
  robots: () => import('./_lib/handlers/robots.js'),
  'user-wishes': () => require('./_lib/handlers/user-wishes.js'),
  'marketing-attribution': () => import('./_lib/handlers/marketing-attribution.js'),
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
