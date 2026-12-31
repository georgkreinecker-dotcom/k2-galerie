/**
 * Testpilot-Einladung und Katalog: eine Function.
 * Feste import()/require()-Pfade, damit Vercel die Handler-Dateien mitpackt.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  'send-pilot-invite': () => import('./_lib/handlers/send-pilot-invite.js'),
  'pilot-invite-mail-status': () => import('./_lib/handlers/pilot-invite-mail-status.js'),
  'pilot-short-invite-resolve': () => import('./_lib/handlers/pilot-short-invite-resolve.js'),
  'validate-pilot-token': () => import('./_lib/handlers/validate-pilot-token.js'),
  'pilot-katalog': () => require('./_lib/handlers/pilot-katalog.js'),
  'send-testuser-anmeldung': () => import('./_lib/handlers/send-testuser-anmeldung.js'),
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
