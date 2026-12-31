/**
 * Galerie- und Kassa-Daten: eine Function, öffentliche Pfade per Rewrite.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  'gallery-data': './handlers/gallery-data-get.js',
  'gallery-data-get': './handlers/gallery-data-get.js',
  'gallery-data-legacy': './handlers/gallery-data.js',
  'write-gallery-data': './handlers/write-gallery-data.js',
  'kassa-data': './handlers/kassa-data-get.js',
  'kassa-data-get': './handlers/kassa-data-get.js',
  'write-kassa-data': './handlers/write-kassa-data.js',
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
