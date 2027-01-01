import { useEffect, useState } from 'react'
import {
  ANTONIO_BILDSCHIRM_KNOPF,
  antonioBildschirmArt,
  antonioBildschirmHinweis,
  antonioBildschirmSchonDa,
  antonioIstIPhoneOhneSafari,
} from '../utils/antonioBildschirm'

type InstallFrage = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** Ein Knopf: Kundenseite auf den Handy-Bildschirm legen. Schon installiert oder gerade gelegt: Knopf weg. */
export default function AntonioAufBildschirm({ hell = false, dunkel = false }: { hell?: boolean; dunkel?: boolean }) {
  const [schonDa, setSchonDa] = useState(() => antonioBildschirmSchonDa())
  const [art] = useState(() => antonioBildschirmArt())
  const [ohneSafari] = useState(() => antonioIstIPhoneOhneSafari())
  const [frage, setFrage] = useState<InstallFrage | null>(null)
  const [hinweis, setHinweis] = useState('')

  useEffect(() => {
    const pruefen = () => {
      if (antonioBildschirmSchonDa()) setSchonDa(true)
    }
    const aufFrage = (e: Event) => {
      e.preventDefault()
      setFrage(e as InstallFrage)
    }
    const aufFertig = () => {
      setFrage(null)
      setSchonDa(true)
    }
    pruefen()
    window.addEventListener('beforeinstallprompt', aufFrage)
    window.addEventListener('appinstalled', aufFertig)
    const medien = typeof window.matchMedia === 'function' ? window.matchMedia('(display-mode: standalone)') : null
    medien?.addEventListener?.('change', pruefen)
    return () => {
      window.removeEventListener('beforeinstallprompt', aufFrage)
      window.removeEventListener('appinstalled', aufFertig)
      medien?.removeEventListener?.('change', pruefen)
    }
  }, [])

  async function legen() {
    if (schonDa) return
    if (frage) {
      try {
        await frage.prompt()
        const wahl = await frage.userChoice
        setFrage(null)
        if (wahl.outcome === 'accepted') {
          setSchonDa(true)
          return
        }
      } catch {
        setFrage(null)
      }
    }
    setHinweis(antonioBildschirmHinweis(art, ohneSafari))
  }

  if (schonDa) return null

  return (
    <div className={`antonio-bildschirm${hell ? ' hell' : ''}${dunkel ? ' dunkel' : ''}`}>
      <style>{`
        .antonio-bildschirm { margin: 0.85rem 0 0; text-align: center; }
        .antonio-bildschirm button {
          min-height: 44px;
          padding: 0.5rem 1rem;
          border: 0;
          border-radius: 999px;
          background: #f6efe6;
          color: #1a120e;
          font: 700 0.95rem ui-sans-serif, system-ui, sans-serif;
          cursor: pointer;
        }
        .antonio-bildschirm.hell button {
          background: #c45c26;
          color: #fff;
        }
        .antonio-bildschirm p {
          margin: 0.4rem 0 0;
          color: #5c5650;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.82rem;
          line-height: 1.4;
        }
        .antonio-bildschirm.dunkel p { color: #f0dcc8; }
      `}</style>
      <button type="button" onClick={() => void legen()}>{ANTONIO_BILDSCHIRM_KNOPF}</button>
      {hinweis ? <p>{hinweis}</p> : null}
    </div>
  )
}
