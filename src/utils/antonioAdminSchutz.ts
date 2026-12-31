/**
 * Ristorante Antonio – einfacher Alltag-Schutz.
 * Lokal und WLAN: ohne Schlüssel. Online: Schlüssel, den Georg Duli und Toni gibt.
 * Kein K2-Admin-Passwort. Eigenes Merkmal, niemals k2-*.
 */

import {
  ANTONIO_ADMIN_SCHLUESSEL_HEADER,
  ANTONIO_HOCHBRINGEN_HEADER,
  antonioStandBrauchtSchutz,
} from '../config/ristoranteAntonio'

export const ANTONIO_ADMIN_SCHLUESSEL_KEY = 'ristorante-antonio-admin-schluessel'

export function loadAntonioAdminSchluessel(): string {
  try {
    const sitzung = sessionStorage.getItem(ANTONIO_ADMIN_SCHLUESSEL_KEY) || ''
    if (sitzung) return sitzung
  } catch {
    /* Sitzung fehlt. */
  }
  try {
    return localStorage.getItem(ANTONIO_ADMIN_SCHLUESSEL_KEY) || ''
  } catch {
    return ''
  }
}

export function saveAntonioAdminSchluessel(wert: string): void {
  const sauber = String(wert || '').trim()
  try {
    if (sauber) sessionStorage.setItem(ANTONIO_ADMIN_SCHLUESSEL_KEY, sauber)
    else sessionStorage.removeItem(ANTONIO_ADMIN_SCHLUESSEL_KEY)
  } catch {
    /* Ohne Sitzung bleibt der Schlüssel im Gerät. */
  }
  try {
    if (sauber) localStorage.setItem(ANTONIO_ADMIN_SCHLUESSEL_KEY, sauber)
    else localStorage.removeItem(ANTONIO_ADMIN_SCHLUESSEL_KEY)
  } catch {
    /* Ohne Speicher bleibt der Schlüssel nur in der Eingabe. */
  }
}

export function antonioStandFetchKopf(extra?: Record<string, string>): Record<string, string> {
  const kopf: Record<string, string> = { ...(extra || {}) }
  if (!antonioStandBrauchtSchutz()) return kopf
  const schluessel = loadAntonioAdminSchluessel()
  if (schluessel) kopf[ANTONIO_ADMIN_SCHLUESSEL_HEADER] = schluessel
  return kopf
}

export function antonioHochbringenKopf(extra?: Record<string, string>): Record<string, string> {
  return antonioStandFetchKopf({ [ANTONIO_HOCHBRINGEN_HEADER]: '1', ...(extra || {}) })
}
