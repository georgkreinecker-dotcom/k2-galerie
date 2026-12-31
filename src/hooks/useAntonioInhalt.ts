import { useEffect, useState } from 'react'
import { ANTONIO_BILDER, type AntonioFotoSlot } from '../config/ristoranteAntonio'
import {
  ANTONIO_INHALT_EVENT,
  loadAntonioInhalt,
  type AntonioInhalt,
} from '../utils/antonioInhalt'
import {
  antonioFotoStandardFokus,
  loadAntonioFotoBibliothek,
  type AntonioFotoFokus,
} from '../utils/antonioFotos'
import { zieheAntonioStand } from '../utils/antonioStand'

export function useAntonioInhalt(): {
  inhalt: AntonioInhalt
  bilder: Record<AntonioFotoSlot, string>
  fotoFokus: Record<AntonioFotoSlot, AntonioFotoFokus>
} {
  const [inhalt, setInhalt] = useState<AntonioInhalt>(() => loadAntonioInhalt())
  const [bilder, setBilder] = useState<Record<AntonioFotoSlot, string>>({ ...ANTONIO_BILDER })
  const [fotoFokus, setFotoFokus] = useState<Record<AntonioFotoSlot, AntonioFotoFokus>>(() => antonioFotoStandardFokus())

  useEffect(() => {
    let aktiv = true
    const laden = () => {
      setInhalt(loadAntonioInhalt())
      void loadAntonioFotoBibliothek().then((stand) => {
        if (!aktiv) return
        setBilder(stand.bilder)
        setFotoFokus(stand.fokus)
      })
    }
    const vomServer = () => {
      void zieheAntonioStand({ serverGewinnt: true }).then(() => {
        if (aktiv) laden()
      })
    }
    laden()
    vomServer()
    const takt = window.setInterval(vomServer, 4000)
    window.addEventListener(ANTONIO_INHALT_EVENT, laden)
    window.addEventListener('storage', laden)
    return () => {
      aktiv = false
      window.clearInterval(takt)
      window.removeEventListener(ANTONIO_INHALT_EVENT, laden)
      window.removeEventListener('storage', laden)
    }
  }, [])

  return { inhalt, bilder, fotoFokus }
}
