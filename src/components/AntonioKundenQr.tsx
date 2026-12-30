import { ANTONIO_KUNDEN_QR_TEXT } from '../utils/antonioQr'

/** Kunden-QR auf Karten und Drucksorten. Eine Darstellung für alle Stücke. */
export default function AntonioKundenQr({
  qr,
  mitte = false,
}: {
  qr: string
  mitte?: boolean
}) {
  return (
    <div className={`antonio-kunden-qr${mitte ? ' mitte' : ''}`}>
      <style>{`
        .antonio-kunden-qr { margin: 0.85rem 0 0.2rem; }
        .antonio-kunden-qr.mitte { text-align: center; }
        .antonio-kunden-qr img { width: 140px; height: 140px; display: block; margin: 0.45rem 0; }
        .antonio-kunden-qr.mitte img { margin-left: auto; margin-right: auto; }
        .antonio-kunden-qr p {
          margin: 0.2rem 0 0;
          font-family: ui-sans-serif, system-ui, sans-serif;
          line-height: 1.45;
        }
      `}</style>
      {qr ? <img src={qr} alt="QR zur Kundenseite" /> : <p>Die Kundenseite ist noch nicht geöffnet.</p>}
      {qr ? <p>{ANTONIO_KUNDEN_QR_TEXT}</p> : <p>Der Gast-QR kommt erst, wenn das Lokal öffnet.</p>}
    </div>
  )
}
