/**
 * Ristorante Antonio – gemeinsamer Stand über GitHub, wenn Blob 403 ist.
 * Öffentliches Repo: niemals Konto/IBAN schreiben. Niemals K2-Daten.
 * Niemals leer schreiben.
 */
import { antonioStandPaketNorm, antonioStandPaketOhneKonto } from './antonioStandShared.js'
import { antonioStandDatenBrauchbar } from './blobLesenMitFallback.js'

export const ANTONIO_STAND_GITHUB_PFAD = 'public/ristorante-antonio/stand-fallback.json'
export const ANTONIO_STAND_GITHUB_RAW =
  'https://raw.githubusercontent.com/georgkreinecker-dotcom/k2-galerie/main/public/ristorante-antonio/stand-fallback.json'

const REPO_OWNER = 'georgkreinecker-dotcom'
const REPO_NAME = 'k2-galerie'

export function antonioStandFuerOeffentlichesRepo(paket) {
  const norm = antonioStandPaketNorm(paket)
  if (!norm) return null
  return antonioStandPaketOhneKonto(norm)
}

export async function leseAntonioStandVonGithubRoh() {
  try {
    const antwort = await fetch(`${ANTONIO_STAND_GITHUB_RAW}?t=${Date.now()}`, { cache: 'no-store' })
    if (!antwort.ok) return null
    const text = await antwort.text()
    if (!text) return null
    const roh = JSON.parse(text)
    if (!antonioStandDatenBrauchbar(Buffer.from(JSON.stringify(roh)))) return null
    return antonioStandPaketNorm(roh)
  } catch {
    return null
  }
}

export async function schreibeAntonioStandNachGithub(paket) {
  const oeffentlich = antonioStandFuerOeffentlichesRepo(paket)
  if (!oeffentlich) {
    return { ok: false, grund: 'Leerer Stand wird nicht gemeinsam gespeichert.' }
  }
  const token = String(process.env.GITHUB_TOKEN || '').trim()
  if (!token) {
    return { ok: false, grund: 'GITHUB_TOKEN fehlt' }
  }
  const bodyText = JSON.stringify(oeffentlich)
  if (!antonioStandDatenBrauchbar(Buffer.from(bodyText))) {
    return { ok: false, grund: 'Leerer Stand wird nicht gemeinsam gespeichert.' }
  }
  try {
    const getRes = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${ANTONIO_STAND_GITHUB_PFAD}?ref=main`,
      { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.v3+json' } },
    )
    let sha = null
    if (getRes.ok) {
      const data = await getRes.json()
      sha = data.sha || null
    } else if (getRes.status !== 404) {
      const t = await getRes.text()
      return { ok: false, grund: `GitHub lesen ${getRes.status}: ${String(t).slice(0, 160)}` }
    }
    const putBody = {
      message: `Antonio-Stand aktualisiert (${new Date().toISOString().slice(0, 10)})`,
      content: Buffer.from(bodyText, 'utf8').toString('base64'),
      branch: 'main',
    }
    if (sha) putBody.sha = sha
    const putRes = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${ANTONIO_STAND_GITHUB_PFAD}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(putBody),
      },
    )
    if (!putRes.ok) {
      const errJson = await putRes.json().catch(() => ({}))
      const msg = errJson.message || `GitHub PUT ${putRes.status}`
      return { ok: false, grund: String(msg).slice(0, 200) }
    }
    return { ok: true, updatedAt: oeffentlich.updatedAt }
  } catch (err) {
    return { ok: false, grund: String(err?.message || err).slice(0, 200) }
  }
}

export function antonioStandNeueresPaket(a, b) {
  if (!a) return b || null
  if (!b) return a
  const za = Date.parse(a.updatedAt || '') || 0
  const zb = Date.parse(b.updatedAt || '') || 0
  return zb > za ? b : a
}
