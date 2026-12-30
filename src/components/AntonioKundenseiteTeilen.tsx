import { useState } from 'react'
import { antonioKundenseiteTeilUrl, antonioKundenseiteTeilen } from '../utils/antonioTeilen'

/** Kundenseite als App teilen oder den Link kopieren. Eine Quelle, vorne auf der Kundenseite. */
export default function AntonioKundenseiteTeilen({ hell = false, dunkel = false }: { hell?: boolean; dunkel?: boolean }) {
  const [stand, setStand] = useState('')
  const [zeigeUrl, setZeigeUrl] = useState(false)
  const url = antonioKundenseiteTeilUrl()

  async function teilen() {
    const ergebnis = await antonioKundenseiteTeilen()
    if (ergebnis === 'geteilt') {
      setZeigeUrl(false)
      setStand('Geteilt.')
    } else if (ergebnis === 'kopiert') {
      setZeigeUrl(false)
      setStand('Link kopiert.')
    } else {
      setZeigeUrl(true)
      setStand('Bitte den Link unten markieren und kopieren.')
    }
  }

  return (
    <div className={`antonio-teilen${hell ? ' hell' : ''}${dunkel ? ' dunkel' : ''}`}>
      <style>{`
        .antonio-teilen { margin: 0.85rem 0 0; text-align: center; }
        .antonio-teilen button {
          min-height: 44px;
          padding: 0.5rem 1rem;
          border: 0;
          border-radius: 999px;
          background: #c45c26;
          color: #fff;
          font: 700 0.95rem ui-sans-serif, system-ui, sans-serif;
          cursor: pointer;
        }
        .antonio-teilen p {
          margin: 0.4rem 0 0;
          color: #5c5650;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.82rem;
        }
        .antonio-teilen code {
          display: block;
          margin: 0.45rem 0 0;
          color: #1a120e;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.82rem;
          word-break: break-all;
        }
        .antonio-teilen.dunkel p { color: #f0dcc8; }
        .antonio-teilen.dunkel code { color: #f6efe6; }
      `}</style>
      <button type="button" onClick={() => void teilen()}>Als App teilen</button>
      {stand ? <p>{stand}</p> : <p>Wir würden uns freuen, wenn Sie unsere App mit Ihren Freunden teilen.</p>}
      {zeigeUrl ? <code>{url}</code> : null}
    </div>
  )
}
