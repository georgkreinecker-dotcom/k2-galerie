import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { applyPageMeta, getPageMeta } from '../config/seoPageMeta'

/** Browser-Titel und SEO für Gäste: Lokalname, nicht K2 Galerie. Dieselbe Quelle wie getPageMeta. */
export function useAntonioGastTitel(seite?: string) {
  const location = useLocation()
  useEffect(() => {
    const meta = getPageMeta(location.pathname)
    if (seite) meta.title = `${seite} · Ristorante Antonio`
    applyPageMeta(meta)
  }, [seite, location.pathname])
}
