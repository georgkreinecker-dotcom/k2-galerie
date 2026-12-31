/**
 * Uploads (Werkbild, Entdecken-Hero, Rundgang-Video): eine Function.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  'upload-artwork-image': './handlers/upload-artwork-image.js',
  'upload-entdecken-hero': './handlers/upload-entdecken-hero.js',
  'blob-handle-virtual-tour': './handlers/blob-handle-virtual-tour.js',
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
