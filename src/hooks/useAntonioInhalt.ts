import { useEffect, useState } from 'react'
import { ANTONIO_BILDER, type AntonioFotoSlot } from '../config/ristoranteAntonio'
import {
  ANTONIO_INHALT_EVENT,
  loadAntonioFotos,
  loadAntonioInhalt,
  type AntonioInhalt,
} from '../utils/antonioInhalt'

export function useAntonioInhalt(): {
  inhalt: AntonioInhalt
  bilder: Record<AntonioFotoSlot, string>
} {
  const [inhalt, setInhalt] = useState<AntonioInhalt>(() => loadAntonioInhalt())
  const [bilder, setBilder] = useState<Record<AntonioFotoSlot, string>>({ ...ANTONIO_BILDER })

  useEffect(() => {
    let aktiv = true
    const laden = () => {
      setInhalt(loadAntonioInhalt())
      void loadAntonioFotos().then((fotos) => {
        if (aktiv) setBilder(fotos)
      })
    }
    laden()
    window.addEventListener(ANTONIO_INHALT_EVENT, laden)
    window.addEventListener('storage', laden)
    return () => {
      aktiv = false
      window.removeEventListener(ANTONIO_INHALT_EVENT, laden)
      window.removeEventListener('storage', laden)
    }
  }, [])

  return { inhalt, bilder }
}
