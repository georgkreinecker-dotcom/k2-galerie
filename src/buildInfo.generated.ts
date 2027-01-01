// Automatisch beim Build erzeugt – nicht von Hand ändern
export const BUILD_LABEL = '01.01.27 09:24'
export const BUILD_TIMESTAMP = 1798791846276

/** QR-URL mit Stand (Cache-Busting) – Scan liefert immer aktuellen Build */
export function urlWithBuildVersion(url: string): string {
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${BUILD_TIMESTAMP}`
}
