// Automatisch beim Build erzeugt – nicht von Hand ändern
export const BUILD_LABEL = '31.12.26 09:21'
export const BUILD_TIMESTAMP = 1798705286582

/** QR-URL mit Stand (Cache-Busting) – Scan liefert immer aktuellen Build */
export function urlWithBuildVersion(url: string): string {
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${BUILD_TIMESTAMP}`
}
