/**
 * Stripe, Lizenz und Kündigung: eine Function, öffentliche Pfade per Rewrite.
 * Webhook braucht den Roh-Body – der Handler liest den Stream selbst.
 * Feste import()-Pfade, damit Vercel die Handler-Dateien mitpackt.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  'create-checkout': () => import('./_lib/handlers/create-checkout.js'),
  'webhook-stripe': () => import('./_lib/handlers/webhook-stripe.js'),
  'cancel-subscription': () => import('./_lib/handlers/cancel-subscription.js'),
  'get-licence-by-session': () => import('./_lib/handlers/get-licence-by-session.js'),
  'licence-data': () => import('./_lib/handlers/licence-data.js'),
  'delete-tenant-data': () => import('./_lib/handlers/delete-tenant-data.js'),
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
