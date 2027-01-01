import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  antonioStandDatenBrauchbar,
  antonioStandFallbackDateipfade,
  galleryDatenHabenWerke,
  galleryFallbackDateipfade,
  kassaFallbackDateipfade,
} from '../../api/_lib/blobLesenMitFallback.js'

describe('Blob 403: gallery-data Fallback ohne leeres Schreiben', () => {
  it('liefert vorhandene gallery-data.json mit Werken', () => {
    const buffer = readFileSync(join(process.cwd(), 'public', 'gallery-data.json'))
    expect(galleryDatenHabenWerke(buffer)).toBe(true)
    const daten = JSON.parse(buffer.toString('utf8')) as { artworks?: unknown[] }
    expect((daten.artworks ?? []).length).toBeGreaterThan(0)
  })

  it('nimmt K2-Fallback nur für k2, nie für ök2 oder andere Mandanten', () => {
    expect(galleryFallbackDateipfade('k2')).toContain('public/gallery-data.json')
    expect(galleryFallbackDateipfade('oeffentlich')).toEqual([])
    expect(galleryFallbackDateipfade('vk2')).toEqual([])
    expect(galleryFallbackDateipfade('galerie-test')).toEqual([])
    expect(kassaFallbackDateipfade('oeffentlich')).toEqual([])
  })

  it('gallery-data-get und Legacy nutzen den Fallback und schreiben nicht', () => {
    const getSrc = readFileSync(join(process.cwd(), 'api/_lib/handlers/gallery-data-get.js'), 'utf8')
    const legacySrc = readFileSync(join(process.cwd(), 'api/_lib/handlers/gallery-data.js'), 'utf8')
    const helper = readFileSync(join(process.cwd(), 'api/_lib/blobLesenMitFallback.js'), 'utf8')
    expect(getSrc).toContain('leseGalleryDatenMitFallback')
    expect(legacySrc).toContain('leseGalleryDatenMitFallback')
    expect(getSrc).not.toContain('status(500)')
    expect(legacySrc).not.toContain('status(500)')
    expect(helper).toContain("tenantId === 'k2'")
    expect(helper).toContain('/gallery-data.json')
    expect(helper).not.toContain('put(')
    expect(getSrc).not.toContain("getBlobPath('k2')")
  })

  it('kassa-data und antonio-stand bleiben bei Blob-Fehler ohne 500 und ohne leeres Überschreiben', () => {
    const kassa = readFileSync(join(process.cwd(), 'api/_lib/handlers/kassa-data-get.js'), 'utf8')
    const antonio = readFileSync(join(process.cwd(), 'api/antonio-stand.js'), 'utf8')
    expect(kassa).toContain('leseKassaDatenMitFallback')
    expect(kassa).not.toContain('status(500)')
    expect(kassa).toContain('Lokaler Kassa-Stand bleibt')
    expect(antonio).toContain('leseAntonioStandMitFallback')
    expect(antonio).toContain('istBlobZugriffFehler')
    expect(antonio).toContain('Vorhandener Stand bleibt')
    expect(antonio).toContain('status(200)')
    expect(antonio).not.toContain("status(500).json({ error: 'Laden fehlgeschlagen'")
    const fallback = readFileSync(join(process.cwd(), 'public/ristorante-antonio/stand-fallback.json'))
    expect(antonioStandDatenBrauchbar(fallback)).toBe(true)
    expect(antonioStandFallbackDateipfade()).toContain('public/ristorante-antonio/stand-fallback.json')
    expect(antonioStandFallbackDateipfade().some((p) => p.includes('gallery-data'))).toBe(false)
    const stand = JSON.parse(fallback.toString('utf8')) as { inhalt?: { lizenzIban?: string; karte?: unknown[] } }
    expect((stand.inhalt?.karte ?? []).length).toBeGreaterThan(0)
    expect(String(stand.inhalt?.lizenzIban || '').trim()).toBe('')
  })
})
