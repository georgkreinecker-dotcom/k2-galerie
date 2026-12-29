import { antonioTelefonNorm } from '../utils/antonioKunden'

/** Ein Knopf: Gast oder Team am Handy anrufen. Eine Quelle für alle Antonio-Seiten. */
export default function AntonioAnrufKnopf({ telefon }: { telefon: string }) {
  const ziffern = antonioTelefonNorm(telefon)
  if (!ziffern) return null
  return (
    <a
      className="antonio-anruf"
      href={`tel:+${ziffern}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        background: '#fff',
        color: '#1c1a18',
        border: '1px solid #b54a1e',
        borderRadius: 999,
        padding: '0.55rem 0.9rem',
        fontWeight: 700,
        textDecoration: 'none',
        minHeight: 44,
        boxSizing: 'border-box',
      }}
    >
      Anrufen
    </a>
  )
}
