/**
 * Sitemap, Rückmeldungen, Marketing-Zuordnung: eine Function.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  sitemap: './handlers/sitemap.js',
  'user-wishes': './handlers/user-wishes.js',
  'marketing-attribution': './handlers/marketing-attribution.js',
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
