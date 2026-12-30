import crypto from 'crypto'
import { describe, it, expect, vi } from 'vitest'
import { buildPilotInviteEmailPlainText } from '../../api/_lib/pilotInviteEmailBody.js'
import { buildPilotInviteEmailHtml } from '../../api/_lib/pilotInviteEmailHtml.js'
import {
  buildPilotEinladungUrl,
  buildPilotEinladungUrlQuery,
  getPilotInviteLinkBaseUrl,
  getPilotInviteRequestOrigin,
  isPilotInviteAllowedOrigin,
  signPilotInviteToken,
  verifyPilotInviteToken,
  verifyPilotInviteTokenWithReason,
} from '../../api/_lib/pilotInviteShared.js'

describe('pilotInviteShared – Testpilot-API Origin', () => {
  it('getPilotInviteRequestOrigin nutzt Origin-Header', () => {
    const req = { headers: { origin: 'https://k2-galerie.vercel.app' } }
    expect(getPilotInviteRequestOrigin(req as any)).toBe('https://k2-galerie.vercel.app')
  })

  it('getPilotInviteRequestOrigin: Referer wenn Origin fehlt', () => {
    const req = {
      headers: { referer: 'https://k2-galerie.vercel.app/projects/k2-galerie/licences' },
    }
    expect(getPilotInviteRequestOrigin(req as any)).toBe('https://k2-galerie.vercel.app')
  })

  it('getPilotInviteRequestOrigin: Host-Fallback (localhost)', () => {
    const req = { headers: { host: 'localhost:5177' } }
    expect(getPilotInviteRequestOrigin(req as any)).toBe('http://localhost:5177')
  })

  it('isPilotInviteAllowedOrigin: gleicher Host wie Origin (eigene Domain)', () => {
    const origin = 'https://www.beispiel-galerie.at'
    const req = { headers: { host: 'www.beispiel-galerie.at' } }
    expect(isPilotInviteAllowedOrigin(origin, '', req as any)).toBe(true)
  })

  it('isPilotInviteAllowedOrigin: fremde Origin + Vercel-Host lehnt ab', () => {
    const origin = 'https://boese.example'
    const req = { headers: { host: 'k2-galerie.vercel.app' } }
    expect(isPilotInviteAllowedOrigin(origin, '', req as any)).toBe(false)
  })

  it('isPilotInviteAllowedOrigin: www.kgm.at → API auf k2-galerie.vercel.app (Cross-Origin)', () => {
    const origin = 'https://www.kgm.at'
    const req = { headers: { host: 'k2-galerie.vercel.app' } }
    expect(isPilotInviteAllowedOrigin(origin, '', req as any)).toBe(true)
  })

  it('isPilotInviteAllowedOrigin: kgm.at ohne www erlaubt', () => {
    const origin = 'https://kgm.at'
    const req = { headers: { host: 'k2-galerie.vercel.app' } }
    expect(isPilotInviteAllowedOrigin(origin, '', req as any)).toBe(true)
  })

  it('buildPilotEinladungUrl: kurzer Pfad /p/… ohne Query', () => {
    const url = buildPilotEinladungUrl('https://k2-galerie.vercel.app', 'abc123')
    expect(url).toContain('/p/abc123')
    expect(url.includes('token=')).toBe(false)
    expect(url.includes('?t=')).toBe(false)
  })

  it('buildPilotEinladungUrlQuery: E-Mail-Links mit ?t= (robuster gegen Zeilenumbruch)', () => {
    const url = buildPilotEinladungUrlQuery('https://k2-galerie.vercel.app', 'abc.def')
    expect(url).toContain('/p?t=')
    expect(url).toContain(encodeURIComponent('abc.def'))
  })

  it('getPilotInviteLinkBaseUrl: Dev localhost → feste Production-URL für E-Mails', () => {
    const req = { headers: { host: 'localhost:5177' } }
    expect(getPilotInviteLinkBaseUrl(req as any)).toBe('https://k2-galerie.vercel.app')
  })

  it('getPilotInviteLinkBaseUrl: PILOT_INVITE_PUBLIC_BASE_URL überschreibt', () => {
    vi.stubEnv('PILOT_INVITE_PUBLIC_BASE_URL', 'http://localhost:7777')
    try {
      const req = { headers: { host: 'localhost:5177' } }
      expect(getPilotInviteLinkBaseUrl(req as any)).toBe('http://localhost:7777')
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('normalizePilotInviteToken entfernt Zeilenumbrüche (E-Mail-Client)', () => {
    const token = signPilotInviteToken(
      { firstName: 'A', lastName: 'B', email: 'a@b.c', context: 'oeffentlich' },
      'sekret',
    )
    const broken = token.slice(0, 20) + '\n' + token.slice(20)
    expect(verifyPilotInviteToken(broken, 'sekret')?.name).toBe('A B')
  })

  it('sign/verify mit kompaktem Token (v3: Vorname, Nachname, E-Mail)', () => {
    const token = signPilotInviteToken(
      { firstName: 'Georg', lastName: 'Kreinecker', email: 'g@example.com', context: 'oeffentlich' },
      'sekret',
    )
    const verified = verifyPilotInviteToken(token, 'sekret')
    expect(verified?.name).toBe('Georg Kreinecker')
    expect(verified?.firstName).toBe('Georg')
    expect(verified?.lastName).toBe('Kreinecker')
    expect(verified?.email).toBe('g@example.com')
    expect(verified?.context).toBe('oeffentlich')
    expect((verified as { licenceType?: string })?.licenceType).toBe('propplus')
  })

  it('Testpilot-Token (p:1): abgelaufenes x wird ignoriert – Link bleibt gültig', () => {
    const secret = 'sekret'
    const data = {
      v: 3,
      vn: 'A',
      nn: 'B',
      n: 'A B',
      e: 'a@b.c',
      c: 'oeffentlich',
      l: 'propplus',
      p: 1,
      x: Math.floor(Date.now() / 1000) - 86400 * 60,
    }
    const payloadStr = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url')
    const sig = crypto.createHmac('sha256', secret).update(payloadStr).digest('base64url')
    const token = `${payloadStr}.${sig}`
    const r = verifyPilotInviteTokenWithReason(token, secret)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.data.licenceType).toBe('propplus')
  })

  it('v3 ohne p: altes Ablaufdatum → expired', () => {
    const secret = 'sekret'
    const data = {
      v: 3,
      vn: 'A',
      nn: 'B',
      n: 'A B',
      e: 'a@b.c',
      c: 'oeffentlich',
      l: 'proplus',
      x: Math.floor(Date.now() / 1000) - 86400,
    }
    const payloadStr = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url')
    const sig = crypto.createHmac('sha256', secret).update(payloadStr).digest('base64url')
    const token = `${payloadStr}.${sig}`
    const r = verifyPilotInviteTokenWithReason(token, secret)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.reason).toBe('expired')
  })

  it('verifyPilotInviteTokenWithReason: falsches Secret → bad_signature', () => {
    const token = signPilotInviteToken(
      { firstName: 'A', lastName: 'B', email: 'a@b.c', context: 'oeffentlich' },
      'secret-a',
    )
    const r = verifyPilotInviteTokenWithReason(token, 'secret-b')
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.reason).toBe('bad_signature')
  })

  it('verify: altes v2-Token (nur n, ohne vn/nn/e) noch lesbar', () => {
    const secret = 'sekret'
    const data = {
      v: 2,
      n: 'Nur Ein Name',
      c: 'oeffentlich',
      x: Math.floor(Date.now() / 1000) + 86400 * 30,
    }
    const payloadStr = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url')
    const sig = crypto.createHmac('sha256', secret).update(payloadStr).digest('base64url')
    const legacyToken = `${payloadStr}.${sig}`
    const verified = verifyPilotInviteToken(legacyToken, secret)
    expect(verified?.name).toBe('Nur Ein Name')
    expect(verified?.firstName).toBe('')
    expect(verified?.lastName).toBe('')
    expect(verified?.email).toBe('')
  })

  it('buildPilotInviteEmailPlainText: Symbolzeilen, kurze URL-Zeile, ök2', () => {
    const t = buildPilotInviteEmailPlainText({
      name: 'Alex Beispiel',
      greetingName: 'Alex',
      inviteUrl: 'https://x.example/p/i/0123456789abcdef0123456789abcdef',
      contextLabel: 'öffentliche Demo (ök2)',
      inviteContext: 'oeffentlich',
    })
    expect(t).toContain('kein Passwort')
    expect(t).toContain('ök2-Demo')
    expect(t).toContain('Hallo Alex')
    expect(t).toContain('https://x.example/p/i/0123456789abcdef0123456789abcdef')
    expect(t).toContain('▶')
    expect(t).not.toContain('So gehst du vor')
  })

  it('buildPilotInviteEmailPlainText: VK2-Kurzlabel', () => {
    const t = buildPilotInviteEmailPlainText({
      name: 'Alex Beispiel',
      greetingName: 'Alex',
      inviteUrl: 'https://x.example/p/i/0123456789abcdef0123456789abcdef',
      contextLabel: 'VK2 Vereins-Demo',
      inviteContext: 'vk2',
    })
    expect(t).toContain('VK2-Demo')
    expect(t).toContain('▶')
  })

  it('buildPilotInviteEmailHtml: Hallo, Button-Text, Link escapet', () => {
    const url = 'https://x.example/p?t=abc&x=1'
    const h = buildPilotInviteEmailHtml({
      name: 'Alex Beispiel',
      greetingName: 'Alex',
      inviteUrl: url,
      contextLabel: 'öffentliche Demo (ök2)',
      inviteContext: 'oeffentlich',
    })
    expect(h).toContain('Hallo Alex')
    expect(h).toContain('Jetzt Testpilot starten')
    expect(h).toContain('#0d9488')
    expect(h).toContain('href="https://x.example/p?t=abc&amp;x=1"')
    expect(h).toContain('padding:1.25rem 1.35rem')
    expect(h).toContain('box-shadow:0 4px 24px')
    expect(h).not.toContain('<script')
  })
})
