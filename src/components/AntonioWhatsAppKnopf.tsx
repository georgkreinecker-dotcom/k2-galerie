import { useState } from 'react'
import { antonioWhatsAppBleibtAmMac, antonioWhatsAppSenden } from '../utils/antonioWhatsApp'

/** Ein Knopf: WhatsApp mit fertigem Text. Am Handy öffnet sich WhatsApp. Am Mac wird der Text kopiert. */
export default function AntonioWhatsAppKnopf({
  telefon,
  text,
  label,
}: {
  telefon: string
  text: string
  label: string
}) {
  const [stand, setStand] = useState('')
  const amMac = antonioWhatsAppBleibtAmMac()

  return (
    <div className="antonio-whatsapp">
      <style>{`
        .antonio-whatsapp { margin-top: 0.7rem; }
        .antonio-whatsapp button {
          background: #1f7a4d;
          color: #fff;
          border: 0;
          border-radius: 999px;
          padding: 0.7rem 1.1rem;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
          cursor: pointer;
          min-height: 44px;
        }
        .antonio-whatsapp p {
          margin: 0.45rem 0 0;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.88rem;
          color: #1c1a18;
          white-space: pre-wrap;
        }
      `}</style>
      <button
        type="button"
        onClick={() => {
          void antonioWhatsAppSenden(telefon, text).then((ergebnis) => {
            if (ergebnis === 'kopiert') setStand(text.trim() ? `Der Text wurde kopiert. Am Handy öffnet sich WhatsApp.\n\n${text}` : 'Die Nummer wurde kopiert. Am Handy öffnet sich WhatsApp.')
            else if (ergebnis === 'whatsapp') setStand('WhatsApp ist geöffnet. Bitte die Nachricht dort senden.')
            else setStand('Die Telefonnummer fehlt.')
          })
        }}
      >
        {amMac ? `${label} · Text kopieren` : label}
      </button>
      {stand ? <p>{stand}</p> : null}
    </div>
  )
}
