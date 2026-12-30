/**
 * Ristorante Antonio – Kundenseite teilen.
 * Eine Quelle für den teilbaren App-Link. Entwurf bleibt auf diesem Rechner bzw. im WLAN.
 * Nicht die öffentliche K2-Adresse, solange das Lokal nicht veröffentlicht ist.
 */

import { RISTORANTE_ANTONIO_APP, antonioGastQrDarfZeigen, antonioHandyQrBasis } from '../config/ristoranteAntonio'
import { antonioSocialTextKopieren } from './antonioSocial'
import { antonioWhatsAppBleibtAmMac } from './antonioWhatsApp'

export function antonioKundenseiteTeilUrl(basis = antonioHandyQrBasis()): string {
  if (!antonioGastQrDarfZeigen()) return ''
  return `${basis}${RISTORANTE_ANTONIO_APP}`
}

export function antonioKundenseiteTeilText(url = antonioKundenseiteTeilUrl()): string {
  return `Ristorante Antonio in Eferding\n${url}`
}

export async function antonioKundenseiteTeilen(): Promise<'geteilt' | 'kopiert' | 'fehlt'> {
  const url = antonioKundenseiteTeilUrl()
  const text = antonioKundenseiteTeilText(url)
  if (!antonioWhatsAppBleibtAmMac() && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: 'Ristorante Antonio',
        text: 'Ristorante Antonio in Eferding',
        url,
      })
      return 'geteilt'
    } catch {
      /* Abbruch oder kein Teilen: Link kopieren */
    }
  }
  const ok = await antonioSocialTextKopieren(text)
  return ok ? 'kopiert' : 'fehlt'
}
