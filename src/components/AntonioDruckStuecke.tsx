/**
 * Ristorante Antonio – Drucksorten als eine Quelle.
 * Dieselben Stücke für Öffnen und drucken und für die Muster im Bedienerhandbuch.
 */

import {
  ANTONIO_FOTO_HINWEIS,
  antonioGerichtZeile,
  antonioSondertagText,
  antonioStundenKurz,
  type AntonioFotoSlot,
  type AntonioSondertag,
} from '../config/ristoranteAntonio'
import { antonioFotoPosition, type AntonioFotoFokus } from '../utils/antonioFotos'
import type { AntonioInhalt } from '../utils/antonioInhalt'
import type { AntonioSocialBeitrag } from '../utils/antonioSocial'
import AntonioAngeboteListe from './AntonioAngeboteListe'
import AntonioKundenQr from './AntonioKundenQr'
import AntonioSpeisekarteListe from './AntonioSpeisekarteListe'

type Bilder = Record<AntonioFotoSlot, string>
type Fokus = Record<AntonioFotoSlot, AntonioFotoFokus>

export function AntonioDruckEinladung({
  inhalt,
  bilder,
  fotoFokus,
  qr,
  sondertage,
}: {
  inhalt: AntonioInhalt
  bilder: Bilder
  fotoFokus: Fokus
  qr: string
  sondertage: readonly AntonioSondertag[]
}) {
  return (
    <div className="antonio-blatt">
      <img className="hero" src={bilder.druckEinladung} alt="Einladung" style={{ objectPosition: antonioFotoPosition(fotoFokus.druckEinladung, 'druckEinladung') }} />
      <div className="innen" style={{ textAlign: 'center' }}>
        <p style={{ letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: '0.78rem', color: '#c45c26', fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontWeight: 700 }}>Einladung</p>
        <h1>{inhalt.name}</h1>
        <p>{inhalt.einladungText}</p>
        <p>{inhalt.tagline}</p>
        <p>{inhalt.wirte}</p>
        <p><strong>{inhalt.address}, {inhalt.city}</strong></p>
        <p>Telefon {inhalt.phoneDisplay}</p>
        <p>{antonioStundenKurz(inhalt)}</p>
        {sondertage.map((eintrag, i) => (
          <p key={`einladung-${eintrag.von}-${i}`}>{antonioSondertagText(eintrag)}</p>
        ))}
        <AntonioKundenQr qr={qr} mitte />
        <p className="antonio-fuss">{ANTONIO_FOTO_HINWEIS}</p>
      </div>
    </div>
  )
}

export function AntonioDruckFlyer({
  inhalt,
  bilder,
  fotoFokus,
  qr,
  sondertage,
}: {
  inhalt: AntonioInhalt
  bilder: Bilder
  fotoFokus: Fokus
  qr: string
  sondertage: readonly AntonioSondertag[]
}) {
  return (
    <div className="antonio-blatt">
      <img className="hero" src={bilder.druckFlyer} alt="Flyer" style={{ objectPosition: antonioFotoPosition(fotoFokus.druckFlyer, 'druckFlyer') }} />
      <div className="innen">
        <h1>{inhalt.name}</h1>
        <p>{inhalt.tagline}</p>
        <p>{inhalt.wirte}</p>
        <p>{inhalt.flyerText}</p>
        <p><strong>{inhalt.address}, {inhalt.city}</strong><br />Telefon {inhalt.phoneDisplay}</p>
        <p>{antonioStundenKurz(inhalt)}</p>
        {sondertage.map((eintrag, i) => (
          <p key={`flyer-${eintrag.von}-${i}`}>{antonioSondertagText(eintrag)}</p>
        ))}
        <AntonioKundenQr qr={qr} />
        <p className="antonio-fuss">{ANTONIO_FOTO_HINWEIS}</p>
      </div>
    </div>
  )
}

export function AntonioDruckSpeisekarte({
  inhalt,
  bilder,
  fotoFokus,
  qr,
}: {
  inhalt: AntonioInhalt
  bilder: Bilder
  fotoFokus: Fokus
  qr: string
}) {
  return (
    <div className="antonio-blatt">
      <img className="hero" src={bilder.druckSpeisekarte} alt="Speisekarte" style={{ objectPosition: antonioFotoPosition(fotoFokus.druckSpeisekarte, 'druckSpeisekarte') }} />
      <div className="innen">
        <h1>Speisekarte</h1>
        <p>{inhalt.name}</p>
        {inhalt.karte.map((block, i) => (
          <div key={`${block.titel}-${i}`}>
            <h2>{block.titel}</h2>
            <ul>
              {block.gerichte.map((g, gi) => (
                <li key={`${g.nr}-${g.name}-${gi}`}><strong>{antonioGerichtZeile(g)}</strong>{g.note ? ` – ${g.note}` : ''}</li>
              ))}
            </ul>
            {block.hinweis ? <p>{block.hinweis}</p> : null}
          </div>
        ))}
        <AntonioKundenQr qr={qr} />
        <p className="antonio-fuss">{inhalt.address}, {inhalt.city} · {inhalt.phoneDisplay}</p>
        <p className="antonio-fuss">{ANTONIO_FOTO_HINWEIS}</p>
      </div>
    </div>
  )
}

export function AntonioDruckTischkarte({
  inhalt,
  bilder,
  fotoFokus,
  qr,
}: {
  inhalt: AntonioInhalt
  bilder: Bilder
  fotoFokus: Fokus
  qr: string
}) {
  return (
    <div className="antonio-blatt">
      <img className="hero" src={bilder.druckTischkarte} alt="Tischkarte" style={{ objectPosition: antonioFotoPosition(fotoFokus.druckTischkarte, 'druckTischkarte') }} />
      <div className="innen" style={{ textAlign: 'center' }}>
        <h1>{inhalt.name}</h1>
        <p>{inhalt.tischkarteTitel}</p>
        <AntonioKundenQr qr={qr} mitte />
        <p>{inhalt.tischkarteText}</p>
        <p>Telefonisch erreichen Sie uns unter {inhalt.phoneDisplay}.</p>
        <p className="antonio-fuss">{inhalt.address}, {inhalt.city} · {ANTONIO_FOTO_HINWEIS}</p>
      </div>
    </div>
  )
}

export function AntonioDruckSocialMuster({
  inhalt,
  bilder,
  fotoFokus,
  qr,
  beitraege,
}: {
  inhalt: AntonioInhalt
  bilder: Bilder
  fotoFokus: Fokus
  qr: string
  beitraege: readonly AntonioSocialBeitrag[]
}) {
  return (
    <div className="antonio-blatt">
      <div className="innen">
        <h1>Social Media</h1>
        <p>Fertige Beiträge aus dem aktuellen Stand vom Lokal. Die App postet nicht selbst.</p>
        <AntonioKundenQr qr={qr} />
        <p className="antonio-fuss">{ANTONIO_FOTO_HINWEIS}</p>
      </div>
      <div className="antonio-social">
        {beitraege.map((beitrag) => (
          <div className="antonio-social-karte" key={beitrag.id}>
            <h2>{beitrag.titel}</h2>
            <p>{beitrag.zweck}</p>
            <div className={`antonio-social-bild ${beitrag.format}`}>
              <img
                src={bilder[beitrag.slot]}
                alt={beitrag.titel}
                style={{ objectPosition: antonioFotoPosition(fotoFokus[beitrag.slot], beitrag.slot) }}
              />
            </div>
            <p className="antonio-social-text">{beitrag.text}</p>
          </div>
        ))}
      </div>
      <p className="antonio-fuss" style={{ padding: '0 1rem 1rem' }}>{inhalt.name}</p>
    </div>
  )
}

/** Musterseite: Speisekarte und Angebote, so wie der Gast sie sieht. */
export function AntonioMusterKarteAngebote({
  inhalt,
  qr,
}: {
  inhalt: AntonioInhalt
  qr: string
}) {
  return (
    <div className="antonio-blatt">
      <div className="innen">
        <h1>Speisekarte und Angebote</h1>
        <p>{inhalt.name} · {inhalt.city}</p>
        <h2>Aktionen, Spezialangebote, Empfehlungen</h2>
        <AntonioAngeboteListe angebote={inhalt.angebote} />
        <h2>Speisekarte</h2>
        <AntonioSpeisekarteListe karte={inhalt.karte} />
        <AntonioKundenQr qr={qr} />
        <p className="antonio-fuss">{inhalt.address}, {inhalt.city} · {inhalt.phoneDisplay}</p>
      </div>
    </div>
  )
}
