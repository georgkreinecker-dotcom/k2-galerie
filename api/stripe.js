/**
 * Stripe, Lizenz und Kündigung: eine Function, öffentliche Pfade per Rewrite.
 * Webhook braucht den Roh-Body – der Handler liest den Stream selbst.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  'create-checkout': './handlers/create-checkout.js',
  'webhook-stripe': './handlers/webhook-stripe.js',
  'cancel-subscription': './handlers/cancel-subscription.js',
  'get-licence-by-session': './handlers/get-licence-by-session.js',
  'licence-data': './handlers/licence-data.js',
  'delete-tenant-data': './handlers/delete-tenant-data.js',
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
