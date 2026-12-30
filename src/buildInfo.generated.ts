// Automatisch beim Build erzeugt – nicht von Hand ändern
export const BUILD_LABEL = '30.12.26 18:51'
export const BUILD_TIMESTAMP = 1798653110018

/** QR-URL mit Stand (Cache-Busting) – Scan liefert immer aktuellen Build */
export function urlWithBuildVersion(url: string): string {
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${BUILD_TIMESTAMP}`
}
