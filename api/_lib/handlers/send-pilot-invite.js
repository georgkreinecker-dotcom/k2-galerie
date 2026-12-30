/**
 * Vercel Serverless: Testpilot-Einladung per E-Mail (Resend) oder Antwort mit Link + mailto-Fallback.
 * POST Body: { toEmail: string, firstName: string, lastName: string, context?: 'oeffentlich'|'vk2' }
 * Legacy: { name: string } (ein Feld → Vor-/Nachname wird getrennt, wenn Vor/Nach fehlen)
 *
 * Env: PILOT_INVITE_SECRET (Pflicht), optional RESEND_API_KEY, RESEND_FROM,
 *      PILOT_INVITE_ALLOWED_ORIGINS (kommagetrennte URL-Präfixe)
 */
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'
import { buildPilotInviteEmailPlainText } from '../pilotInviteEmailBody.js'
import {
  signPilotInviteToken,
  getPilotInviteRequestOrigin,
  isPilotInviteAllowedOrigin,
  isValidPilotInviteEmail,
  getPilotInviteLinkBaseUrl,
  sendPilotInviteViaResend,
  trimPilotInviteSecret,
} from '../pilotInviteShared.js'

/**
 * Einzeiliger Kurzlink https://…/p/i/32hex statt ?t=JWT (Symbolwesen / lesbare Mail).
 * @returns {Promise<string|null>}
 */
async function tryPilotShortInviteUrl(baseNormalized, token) {
  const supabaseUrl = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceKey) return null
  const code = crypto.randomBytes(16).toString('hex')
  try {
    const supabase = createClient(supabaseUrl, serviceKey)
    const { error } = await supabase.from('pilot_short_invites').insert({ code, token })
    if (error) {
      console.warn('send-pilot-invite: pilot_short_invites', error.message)
      return null
    }
    return `${baseNormalized}/p/i/${code}`
  } catch (e) {
    console.warn('send-pilot-invite: short url', e)
    return null
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Nur POST erlaubt' })

  const origin = getPilotInviteRequestOrigin(req)
  if (!isPilotInviteAllowedOrigin(origin, process.env.PILOT_INVITE_ALLOWED_ORIGINS, req)) {
    return res.status(403).json({ error: 'Ungültiger Aufruf (Origin).' })
  }

  const secret = trimPilotInviteSecret(
    typeof process.env.PILOT_INVITE_SECRET === 'string' ? process.env.PILOT_INVITE_SECRET : '',
  )
  if (!secret) {
    console.error('send-pilot-invite: PILOT_INVITE_SECRET fehlt')
    return res.status(500).json({ error: 'Einladungssystem nicht konfiguriert (PILOT_INVITE_SECRET).' })
  }

  let body
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
  } catch {
    return res.status(400).json({ error: 'Ungültiger JSON-Body' })
  }

  const toEmail = String(body.toEmail || body.email || '').trim().toLowerCase()
  let firstName = String(body.firstName || '').trim()
  let lastName = String(body.lastName || '').trim()
  const nameLegacy = String(body.name || '').trim()
  if ((!firstName || !lastName) && nameLegacy) {
    const sp = nameLegacy.indexOf(' ')
    if (sp > 0) {
      if (!firstName) firstName = nameLegacy.slice(0, sp).trim()
      if (!lastName) lastName = nameLegacy.slice(sp + 1).trim()
    } else if (!firstName) {
      firstName = nameLegacy
    }
  }
  const context = body.context === 'vk2' ? 'vk2' : 'oeffentlich'

  if (!firstName || !lastName || !isValidPilotInviteEmail(toEmail)) {
    return res.status(400).json({ error: 'Vorname, Nachname und eine gültige E-Mail-Adresse sind Pflicht.' })
  }

  const fullName = `${firstName} ${lastName}`.trim()

  let token
  try {
    token = signPilotInviteToken({ firstName, lastName, email: toEmail, context }, secret)
  } catch (e) {
    console.error('send-pilot-invite sign', e)
    return res.status(500).json({ error: 'Token konnte nicht erstellt werden.' })
  }

  // Inline wie buildPilotEinladungUrlQuery (Vite-Dev-Import sonst ggf. veralteter Shared-Export-Cache).
  const base = getPilotInviteLinkBaseUrl(req).replace(/\/$/, '')
  const longInviteUrl = `${base}/p?t=${encodeURIComponent(token)}`
  const shortInviteUrl = await tryPilotShortInviteUrl(base, token)
  const inviteUrl = shortInviteUrl || longInviteUrl

  let signHost = ''
  try {
    signHost = new URL(origin || 'http://localhost').hostname.toLowerCase()
  } catch {
    signHost = ''
  }
  const hostHeader = (req.headers?.['x-forwarded-host'] || req.headers?.host || '').split(',')[0].trim()
  let serverHostname = ''
  try {
    serverHostname = new URL(`http://${hostHeader}`).hostname.toLowerCase()
  } catch {
    serverHostname = (hostHeader.split(':')[0] || '').toLowerCase()
  }
  const serverIsLocal =
    serverHostname === 'localhost' ||
    serverHostname === '127.0.0.1' ||
    serverHostname === '::1'
  /**
   * Nur warnen, wenn wirklich der lokale Dev-Server signiert hat, der Link aber auf Production zeigt.
   * POST von localhost → k2-galerie.vercel.app/api/…: Signatur läuft auf Vercel → keine Warnung.
   */
  const crossEnvSecretWarning =
    base.includes('k2-galerie.vercel.app') &&
    (signHost === 'localhost' || signHost === '127.0.0.1') &&
    serverIsLocal

  const contextLabel = context === 'vk2' ? 'VK2 Vereins-Demo' : 'öffentliche Demo (ök2)'

  const resendKey = (process.env.RESEND_API_KEY || '').trim()
  const mailSubject = encodeURIComponent('Deine Testpilot-Einladung – K2 Galerie')
  const mailBodyFull = encodeURIComponent(
    `${buildPilotInviteEmailPlainText({
      name: fullName,
      greetingName: firstName,
      inviteUrl,
      contextLabel,
      inviteContext: context,
    })}\n\nViel Erfolg!`,
  )
  let mailtoUrl = `mailto:${encodeURIComponent(toEmail)}?subject=${mailSubject}&body=${mailBodyFull}`
  /** mailto: hat oft ~2000 Zeichen Limit – sonst leerer Body oder Roh-Chaos in der Mail-App */
  let mailtoTruncated = false
  if (mailtoUrl.length > 2200) {
    mailtoTruncated = true
    const plainShort = [
      `Hallo ${firstName},`,
      '',
      'Der persönliche Testpilot-Link ist zu lang für „Mail-Programm öffnen“ (mailto).',
      '',
      'Bitte auf dieser Seite „Link kopieren“ nutzen und den Link in eine neue E-Mail einfügen – oder die .eml-Datei laden (siehe Button unter der Vorschau).',
      '',
      'Viel Erfolg!',
    ].join('\n')
    mailtoUrl = `mailto:${encodeURIComponent(toEmail)}?subject=${mailSubject}&body=${encodeURIComponent(plainShort)}`
  }

  if (resendKey) {
    const sendRes = await sendPilotInviteViaResend({
      toEmail,
      name: fullName,
      greetingName: firstName,
      inviteUrl,
      resendKey,
      resendFrom: process.env.RESEND_FROM,
      contextLabel,
      inviteContext: context,
    })
    if (sendRes.ok) {
      return res.status(200).json({
        ok: true,
        sent: true,
        inviteUrl,
        mailtoUrl,
        mailtoTruncated,
        crossEnvSecretWarning,
        message: 'E-Mail wurde gesendet (Resend). Posteingang prüfen; ggf. Spam.',
      })
    }
    console.warn('send-pilot-invite: Resend fehlgeschlagen', sendRes.error)
    return res.status(200).json({
      ok: true,
      sent: false,
      inviteUrl,
      mailtoUrl,
      mailtoTruncated,
      crossEnvSecretWarning,
      resendError: typeof sendRes.error === 'string' ? sendRes.error.slice(0, 400) : undefined,
      message:
        'Resend hat die E-Mail nicht angenommen – Link unten nutzen oder mailto. In Vercel: RESEND_API_KEY / RESEND_FROM prüfen (Domain bei Resend verifiziert?).',
    })
  }

  return res.status(200).json({
    ok: true,
    sent: false,
    inviteUrl,
    mailtoUrl,
    mailtoTruncated,
    crossEnvSecretWarning,
    message:
      'Kein RESEND_API_KEY auf dem Server – es wird keine E-Mail verschickt. Persönlichen Link unten kopieren oder „mailto“ öffnen. Für automatischen Versand: Vercel → RESEND_API_KEY (und RESEND_FROM) setzen.',
  })
}
