/**
 * Sitemap, Rückmeldungen, Marketing-Zuordnung: eine Function.
 */
import { dispatchK2Route } from './_lib/dispatch.js'

const ROUTES = {
  sitemap: './handlers/sitemap.js',
  'user-wishes': './handlers/user-wishes.js',
  'marketing-attribution': './handlers/marketing-attribution.js',
}

export default async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
