/**
 * Testpilot-Einladung und Katalog: eine Function.
 */
const { dispatchK2Route } = require('./_lib/dispatch.js')

const ROUTES = {
  'send-pilot-invite': './handlers/send-pilot-invite.js',
  'pilot-invite-mail-status': './handlers/pilot-invite-mail-status.js',
  'pilot-short-invite-resolve': './handlers/pilot-short-invite-resolve.js',
  'validate-pilot-token': './handlers/validate-pilot-token.js',
  'pilot-katalog': './handlers/pilot-katalog.js',
  'send-testuser-anmeldung': './handlers/send-testuser-anmeldung.js',
}

module.exports = async function handler(req, res) {
  return dispatchK2Route(req, res, ROUTES)
}
