/**
 * Uploads (Werkbild, Entdecken-Hero, Rundgang-Video): eine Function.
 * Feste import()-Pfade, damit Vercel die Handler-Dateien mitpackt.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  'upload-artwork-image': () => import('./_lib/handlers/upload-artwork-image.js'),
  'upload-entdecken-hero': () => import('./_lib/handlers/upload-entdecken-hero.js'),
  'blob-handle-virtual-tour': () => import('./_lib/handlers/blob-handle-virtual-tour.js'),
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
