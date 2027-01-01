/**
 * Ristorante Antonio – Kundenseite auf den Handy-Bildschirm legen.
 * Eine Quelle für Erkennung und die kurzen Hinweise. Kein zweites App-Paket.
 */

export const ANTONIO_BILDSCHIRM_KNOPF = 'App auf Bildschirm legen' as const

export const ANTONIO_BILDSCHIRM_IPHONE =
  'Unten auf Teilen tippen, dann Zum Home-Bildschirm, dann Hinzufügen.' as const

export const ANTONIO_BILDSCHIRM_IPHONE_SAFARI =
  'Bitte in Safari öffnen. Dann unten auf Teilen tippen, dann Zum Home-Bildschirm, dann Hinzufügen.' as const

export const ANTONIO_BILDSCHIRM_ANDROID =
  'Oben rechts auf das Menü tippen, dann App installieren oder Zum Startbildschirm hinzufügen.' as const

export const ANTONIO_BILDSCHIRM_SCHON_DA = 'Liegt schon auf dem Bildschirm.' as const

export const ANTONIO_BILDSCHIRM_FERTIG = 'Liegt jetzt auf dem Bildschirm.' as const

export type AntonioBildschirmArt = 'schon-da' | 'iphone' | 'android' | 'rechner'

type BildschirmFenster = {
  navigator?: {
    userAgent?: string
    platform?: string
    maxTouchPoints?: number
    standalone?: boolean
  }
  matchMedia?: (query: string) => { matches: boolean }
}

function fensterLesen(quelle?: BildschirmFenster): BildschirmFenster {
  if (quelle) return quelle
  if (typeof window === 'undefined') return {}
  return window
}

export function antonioBildschirmSchonDa(quelle?: BildschirmFenster): boolean {
  const w = fensterLesen(quelle)
  if (w.navigator?.standalone === true) return true
  try {
    if (w.matchMedia?.('(display-mode: standalone)')?.matches) return true
    if (w.matchMedia?.('(display-mode: fullscreen)')?.matches) return true
    if (w.matchMedia?.('(display-mode: minimal-ui)')?.matches) return true
    return false
  } catch {
    return false
  }
}

export function antonioIstIPhoneOderIPad(quelle?: BildschirmFenster): boolean {
  const nav = fensterLesen(quelle).navigator
  const ua = String(nav?.userAgent || '')
  if (/iPhone|iPad|iPod/i.test(ua)) return true
  return nav?.platform === 'MacIntel' && (nav.maxTouchPoints || 0) > 1
}

export function antonioIstAndroid(quelle?: BildschirmFenster): boolean {
  return /Android/i.test(String(fensterLesen(quelle).navigator?.userAgent || ''))
}

/** iPhone oft in WhatsApp, Chrome oder Instagram – Home-Bildschirm geht dort nicht. */
export function antonioIstIPhoneOhneSafari(quelle?: BildschirmFenster): boolean {
  if (!antonioIstIPhoneOderIPad(quelle)) return false
  const ua = String(fensterLesen(quelle).navigator?.userAgent || '')
  return /CriOS|FxiOS|EdgiOS|OPiOS|WhatsApp|Instagram|FBAN|FBAV|Line\//i.test(ua)
}

export function antonioBildschirmArt(quelle?: BildschirmFenster): AntonioBildschirmArt {
  if (antonioBildschirmSchonDa(quelle)) return 'schon-da'
  if (antonioIstIPhoneOderIPad(quelle)) return 'iphone'
  if (antonioIstAndroid(quelle)) return 'android'
  return 'rechner'
}

export function antonioBildschirmHinweis(art: AntonioBildschirmArt, ohneSafari = false): string {
  if (art === 'schon-da') return ANTONIO_BILDSCHIRM_SCHON_DA
  if (art === 'iphone') return ohneSafari ? ANTONIO_BILDSCHIRM_IPHONE_SAFARI : ANTONIO_BILDSCHIRM_IPHONE
  return ANTONIO_BILDSCHIRM_ANDROID
}
