/**
 * APf-Diagnose getrennt: K2 Galerie prüft gallery-data.
 * Ristorante Antonio prüft nur /api/antonio-stand.
 * Die 51 K2-Werke gehören nie zur Antonio-Diagnose.
 */

export const APF_DIAGNOSE_BASIS = 'https://k2-galerie.vercel.app'

export function istAntonioApfSeite(pageId: string | null | undefined): boolean {
  const p = String(pageId || '').trim()
  return p === 'ristorante-antonio' || p.startsWith('ristorante-antonio-')
}

export function apfK2DiagnoseUrls(jetzt = Date.now()) {
  const t = String(jetzt)
  return {
    buildInfoJson: `${APF_DIAGNOSE_BASIS}/build-info.json?t=${t}`,
    apiBuildInfo: `${APF_DIAGNOSE_BASIS}/api/build-info?t=${t}`,
    galleryData: `${APF_DIAGNOSE_BASIS}/api/gallery-data?t=${t}`,
    galleryDataJson: `${APF_DIAGNOSE_BASIS}/gallery-data.json?t=${t}`,
    writeGalleryData: `${APF_DIAGNOSE_BASIS}/api/write-gallery-data?t=${t}`,
    videoApi: `${APF_DIAGNOSE_BASIS}/api/blob-handle-virtual-tour`,
  }
}

export function apfAntonioDiagnoseUrl(jetzt = Date.now()): string {
  return `${APF_DIAGNOSE_BASIS}/api/antonio-stand?t=${jetzt}`
}

/** 200 = Stand da. 404 = noch kein gemeinsamer Stand. Beides ist kein K2-Fehler. */
export function antonioStandDiagnoseOk(status: number): boolean {
  return status === 200 || status === 404
}

export function antonioStandDiagnoseZeile(status: number | null, statusText = ''): string {
  if (status == null) return 'api/antonio-stand: nicht erreichbar'
  if (status === 404) return 'api/antonio-stand: HTTP 404 (noch kein gemeinsamer Stand)'
  return `api/antonio-stand: HTTP ${status}${statusText ? ` (${statusText})` : ''}`
}
