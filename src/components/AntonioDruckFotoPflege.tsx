import { ANTONIO_BILDER, ANTONIO_FOTO_SLOTS, antonioFotoHatBild, type AntonioFotoSlot } from '../config/ristoranteAntonio'
import { compressImageForStorage } from '../utils/compressImageForStorage'
import {
  antonioFotoPosition,
  deleteAntonioFoto,
  saveAntonioFoto,
  saveAntonioFotoFokus,
  uebernehmeAntonioFoto,
  type AntonioFotoFokus,
} from '../utils/antonioFotos'

type Props = {
  slot: AntonioFotoSlot
  titel: string
  bilder: Record<AntonioFotoSlot, string>
  fokus: Record<AntonioFotoSlot, AntonioFotoFokus>
  eigen: boolean
  onStand: (text: string) => void
  onFehler: (text: string) => void
  onNeuLaden: () => Promise<void>
}

/** Foto einer Drucksorte: Ausschnitt, Lokal-Foto, fotografieren, wählen, löschen. */
export default function AntonioDruckFotoPflege({
  slot,
  titel,
  bilder,
  fokus,
  eigen,
  onStand,
  onFehler,
  onNeuLaden,
}: Props) {
  const src = bilder[slot] || ANTONIO_BILDER[slot]
  const lokalFotos = ANTONIO_FOTO_SLOTS.filter((eintrag) => antonioFotoHatBild(bilder[eintrag.id]))

  async function fotoErsetzen(datei: File | undefined) {
    if (!datei) return
    onFehler('')
    onStand('Foto wird vorbereitet …')
    try {
      const dataUrl = await compressImageForStorage(datei, { context: 'pageHero' })
      await saveAntonioFoto(slot, dataUrl)
      await onNeuLaden()
      onStand('Foto gespeichert. Die Drucksorte zeigt es sofort.')
    } catch {
      onStand('')
      onFehler('Das Foto konnte nicht übernommen werden.')
    }
  }

  return (
    <div className="antonio-druck-foto">
      <div className="antonio-admin-foto-bild">
        {src ? (
          <img
            src={src}
            alt={titel}
            style={{ objectPosition: antonioFotoPosition(fokus[slot], slot) }}
            onClick={(e) => {
              const feld = e.currentTarget.getBoundingClientRect()
              const x = ((e.clientX - feld.left) / feld.width) * 100
              const y = ((e.clientY - feld.top) / feld.height) * 100
              void saveAntonioFotoFokus(slot, x, y).then(async () => {
                await onNeuLaden()
                onStand('Ausschnitt gespeichert. Die Drucksorte zeigt ihn sofort.')
              })
            }}
          />
        ) : (
          <div className="antonio-admin-foto-leer">Noch kein Foto</div>
        )}
        {src ? (
          <span
            className="antonio-foto-punkt"
            style={{ left: `${fokus[slot]?.x ?? 50}%`, top: `${fokus[slot]?.y ?? 50}%` }}
          />
        ) : null}
      </div>
      <label>
        Foto vom Lokal
        <select
          defaultValue=""
          onChange={(e) => {
            const von = e.target.value as AntonioFotoSlot
            e.target.value = ''
            if (!von) return
            void uebernehmeAntonioFoto(von, slot).then(async () => {
              await onNeuLaden()
              onStand('Foto vom Lokal übernommen. Die Drucksorte zeigt es sofort.')
            }).catch(() => {
              onFehler('Das Foto vom Lokal konnte nicht übernommen werden.')
            })
          }}
        >
          <option value="">Foto vom Lokal wählen</option>
          {lokalFotos.map((eintrag) => (
            <option key={eintrag.id} value={eintrag.id}>{eintrag.label}</option>
          ))}
        </select>
      </label>
      <div className="antonio-admin-foto-knoepfe">
        <button
          type="button"
          className="antonio-admin-neben"
          onClick={() => document.getElementById(`antonio-druck-kamera-${slot}`)?.click()}
        >
          Fotografieren
        </button>
        <button
          type="button"
          className="antonio-admin-neben"
          onClick={() => document.getElementById(`antonio-druck-wahl-${slot}`)?.click()}
        >
          Bild wählen
        </button>
        {eigen ? (
          <button
            type="button"
            className="antonio-admin-neben"
            onClick={() => {
              void deleteAntonioFoto(slot).then(async () => {
                await onNeuLaden()
                onStand('Foto gelöscht. Wieder das bisherige Bild.')
              }).catch(() => {
                onFehler('Das Foto konnte nicht gelöscht werden.')
              })
            }}
          >
            Löschen
          </button>
        ) : null}
      </div>
      <input
        id={`antonio-druck-kamera-${slot}`}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => {
          const datei = e.target.files?.[0]
          e.target.value = ''
          void fotoErsetzen(datei)
        }}
      />
      <input
        id={`antonio-druck-wahl-${slot}`}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const datei = e.target.files?.[0]
          e.target.value = ''
          void fotoErsetzen(datei)
        }}
      />
    </div>
  )
}
