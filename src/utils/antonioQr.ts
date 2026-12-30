/**
 * Ristorante Antonio – Kunden-QR.
 * Eine Quelle für den Code auf Karten, Drucksorten und Social-Bildern.
 * Ziel ist die Kundenseite als App. Im WLAN zeigt der Code auf den Mac.
 */

import QRCode from 'qrcode'
import { antonioKundenseiteTeilUrl } from './antonioTeilen'

export const ANTONIO_KUNDEN_QR_TEXT = 'Bitte scannen Sie den Code mit dem Handy. Die Kundenseite öffnet sich.'

export async function antonioKundenQrBild(
  url = antonioKundenseiteTeilUrl(),
  width = 280,
): Promise<string> {
  if (!url) return ''
  return QRCode.toDataURL(url, {
    width,
    margin: 1,
    color: { dark: '#1a120e', light: '#fffaf4' },
  })
}
