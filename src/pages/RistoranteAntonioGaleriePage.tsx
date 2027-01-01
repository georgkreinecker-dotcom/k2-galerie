import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ANTONIO_FOTO_HINWEIS, ANTONIO_FOTO_SLOTS, RISTORANTE_ANTONIO_KUNDE, antonioFotoHatBild, antonioGastPfad, type AntonioFotoSlot } from '../config/ristoranteAntonio'
import { useAntonioInhalt } from '../hooks/useAntonioInhalt'
import { antonioFotoPosition } from '../utils/antonioFotos'
import AntonioAlltagZurueck, { useAntonioVonAlltag } from '../components/AntonioAlltagZurueck'
import AntonioCopyrightFuss from '../components/AntonioCopyrightFuss'
import AntonioGastLeiste from '../components/AntonioGastLeiste'
import { useAntonioGastTitel } from '../hooks/useAntonioGastTitel'

/** Bildergalerie für Gäste. Liest die Fotos aus dem Admin. */
export default function RistoranteAntonioGaleriePage() {
  const { inhalt, bilder, fotoFokus } = useAntonioInhalt()
  const vonAlltag = useAntonioVonAlltag()
  const [offen, setOffen] = useState<AntonioFotoSlot | null>(null)
  useAntonioGastTitel('Bildergalerie')

  useEffect(() => {
    if (!offen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOffen(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [offen])

  const aktuell = offen ? ANTONIO_FOTO_SLOTS.find((s) => s.id === offen) : null

  return (
    <div className="antonio-gal">
      <style>{`
        .antonio-gal {
          min-height: 100vh;
          background: #1a120e;
          color: #f6efe6;
          font-family: "Palatino Linotype", Palatino, Georgia, serif;
          padding-top: env(safe-area-inset-top, 0px);
        }
        .antonio-gal-kopf {
          max-width: 58rem;
          margin: 0 auto;
          padding: 1.4rem 1.1rem 0.4rem;
          text-align: center;
        }
        .antonio-gal-kopf a {
          color: #f0dcc8;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.9rem;
        }
        .antonio-gal-kopf h1 { margin: 0.7rem 0 0.25rem; font-weight: 500; font-size: clamp(1.8rem, 4vw, 2.6rem); }
        .antonio-gal-kopf p { margin: 0; color: #f0dcc8; }
        .antonio-gal-grid {
          max-width: 58rem;
          margin: 0 auto;
          padding: 1.1rem 1.1rem 2.2rem;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 0.8rem;
        }
        .antonio-gal-karte {
          display: block;
          width: 100%;
          padding: 0;
          border: 0;
          background: #fffaf4;
          color: #1c1a18;
          border-radius: 16px;
          overflow: hidden;
          cursor: pointer;
          text-align: left;
        }
        .antonio-gal-karte img {
          width: 100%;
          height: 180px;
          object-fit: cover;
          display: block;
        }
        .antonio-gal-karte span {
          display: block;
          padding: 0.7rem 0.85rem 0.85rem;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
        }
        .antonio-gal-hinweis {
          max-width: 58rem;
          margin: 0 auto;
          padding: 0 1.1rem 0.4rem;
          color: #cbb8a4;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 0.78rem;
          text-align: center;
        }
        .antonio-gal-gross {
          position: fixed;
          inset: 0;
          background: rgba(10, 8, 6, 0.92);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 1.2rem;
          z-index: 20;
        }
        .antonio-gal-gross img {
          max-width: min(56rem, 100%);
          max-height: 78vh;
          object-fit: contain;
          border-radius: 12px;
        }
        .antonio-gal-gross p {
          margin: 0.8rem 0 0;
          font-family: ui-sans-serif, system-ui, sans-serif;
        }
        .antonio-gal-gross button {
          margin-top: 0.9rem;
          border: 0;
          border-radius: 999px;
          padding: 0.7rem 1.2rem;
          background: #f6efe6;
          color: #1a120e;
          font: 700 1rem ui-sans-serif, system-ui, sans-serif;
          cursor: pointer;
        }
      `}</style>

      <AntonioAlltagZurueck />
      <div className="antonio-gal-kopf">
        <Link to={antonioGastPfad(RISTORANTE_ANTONIO_KUNDE, vonAlltag)}>← Zurück zum Lokal</Link>
        <h1>Bildergalerie</h1>
        <p>Aufnahmen aus dem Lokal. {inhalt.name} · {inhalt.city}</p>
        <p>{inhalt.wirte}</p>
      </div>

      <div className="antonio-gal-grid">
        {ANTONIO_FOTO_SLOTS.filter((slot) => antonioFotoHatBild(bilder[slot.id])).map((slot) => (
          <button
            key={slot.id}
            type="button"
            className="antonio-gal-karte"
            onClick={() => setOffen(slot.id)}
          >
            <img src={bilder[slot.id]} alt={slot.label} loading="lazy" style={{ objectPosition: antonioFotoPosition(fotoFokus[slot.id], slot.id) }} />
            <span>{slot.label}</span>
          </button>
        ))}
      </div>
      <p className="antonio-gal-hinweis">{ANTONIO_FOTO_HINWEIS}</p>
      <AntonioCopyrightFuss />
      <AntonioGastLeiste telefon={inhalt.phoneTel} />

      {offen && aktuell ? (
        <div className="antonio-gal-gross" role="dialog" aria-modal="true" aria-label={aktuell.label} onClick={() => setOffen(null)}>
          <img src={bilder[offen]} alt={aktuell.label} onClick={(e) => e.stopPropagation()} />
          <p>{aktuell.label}</p>
          <button type="button" onClick={() => setOffen(null)}>Schließen</button>
        </div>
      ) : null}
    </div>
  )
}
