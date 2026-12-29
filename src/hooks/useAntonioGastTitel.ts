import { useEffect } from 'react'

/** Browser-Titel für Gäste: Lokalname, nicht K2 Galerie. */
export function useAntonioGastTitel(seite?: string) {
  useEffect(() => {
    const vorher = document.title
    document.title = seite ? `${seite} · Ristorante Antonio` : 'Ristorante Antonio · Eferding'
    return () => {
      document.title = vorher
    }
  }, [seite])
}
