import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { galleryFallbackDateipfade, kassaFallbackDateipfade } from '../../api/_lib/blobLesenMitFallback.js'
import {
  antonioStandDiagnoseOk,
  antonioStandDiagnoseZeile,
  apfAntonioDiagnoseUrl,
  apfK2DiagnoseUrls,
  istAntonioApfSeite,
} from '../utils/apfDiagnoseTrennung'

describe('APf-Diagnose: K2 und Antonio getrennt', () => {
  it('erkennt Antonio-APf-Seiten und lässt K2-Seiten bei K2', () => {
    expect(istAntonioApfSeite('ristorante-antonio')).toBe(true)
    expect(istAntonioApfSeite('ristorante-antonio-admin')).toBe(true)
    expect(istAntonioApfSeite('ristorante-antonio-marketing')).toBe(true)
    expect(istAntonioApfSeite('galerie')).toBe(false)
    expect(istAntonioApfSeite('admin')).toBe(false)
    expect(istAntonioApfSeite('desktop-leer')).toBe(false)
    expect(istAntonioApfSeite('')).toBe(false)
  })

  it('Antonio-Diagnose prüft nur antonio-stand, nie gallery-data', () => {
    const url = apfAntonioDiagnoseUrl(1)
    expect(url).toContain('/api/antonio-stand')
    expect(url).not.toContain('gallery-data')
    expect(url).not.toContain('kassa-data')
    expect(url).not.toContain('k2-artworks')
    expect(antonioStandDiagnoseOk(200)).toBe(true)
    expect(antonioStandDiagnoseOk(404)).toBe(true)
    expect(antonioStandDiagnoseOk(503)).toBe(false)
    expect(antonioStandDiagnoseOk(500)).toBe(false)
    expect(antonioStandDiagnoseZeile(404)).toContain('antonio-stand')
    expect(antonioStandDiagnoseZeile(404)).not.toContain('51')
    expect(antonioStandDiagnoseZeile(503)).not.toContain('gallery-data')
  })

  it('K2-Diagnose bleibt bei gallery-data', () => {
    const k2 = apfK2DiagnoseUrls(1)
    expect(k2.galleryData).toContain('/api/gallery-data')
    expect(k2.galleryDataJson).toContain('/gallery-data.json')
    expect(k2.writeGalleryData).toContain('/api/write-gallery-data')
    expect(k2.galleryData).not.toContain('antonio-stand')
  })

  it('APf auf Antonio zeigt keine K2-gallery-data-Diagnose und keine K2-Werke-Knöpfe', () => {
    const dev = readFileSync(join(process.cwd(), 'src/pages/DevViewPage.tsx'), 'utf8')
    expect(dev).toContain('istAntonioApfSeite')
    expect(dev).toContain('apfAntonioDiagnoseUrl')
    expect(dev).toContain('Antonio-Stand grün')
    expect(dev).toContain('Das ist kein K2-Werke-Fehler')
    expect(dev).toContain('!istAntonioApfSeite(currentPage)')
    const antonioZweig = dev.slice(dev.indexOf('if (antonioAnsicht)'), dev.indexOf('const k2 = apfK2DiagnoseUrls()'))
    expect(antonioZweig).toContain('apfAntonioDiagnoseUrl')
    expect(antonioZweig).not.toContain('gallery-data')
    expect(antonioZweig).not.toContain('write-gallery-data')
    expect(antonioZweig).not.toContain('k2-artworks')
  })

  it('Antonio-Stand liest nie gallery-data.json und nie K2-Keys', () => {
    const api = readFileSync(join(process.cwd(), 'api/antonio-stand.js'), 'utf8')
    const shared = readFileSync(join(process.cwd(), 'api/_lib/antonioStandShared.js'), 'utf8')
    const client = readFileSync(join(process.cwd(), 'src/utils/antonioStand.ts'), 'utf8')
    expect(api).toContain('ANTONIO_STAND_BLOB')
    expect(api).toContain('leseAntonioStandMitFallback')
    expect(api).not.toContain('leseGalleryDatenMitFallback')
    expect(api).not.toContain('galleryFallbackDateipfade')
    expect(api).not.toContain("leseErsteVorhandeneDatei(['public/gallery-data.json'")
    expect(shared).toContain("ANTONIO_STAND_BLOB = 'ristorante-antonio-stand.json'")
    expect(shared).not.toContain('k2-artworks')
    expect(client).toContain("ANTONIO_STAND_API = '/api/antonio-stand'")
    expect(client).not.toContain('k2-artworks')
    expect(client).not.toContain('gallery-data')
  })

  it('Blob-Fallback für K2-Werke gilt nie für Antonio', () => {
    expect(galleryFallbackDateipfade('k2')).toContain('public/gallery-data.json')
    expect(galleryFallbackDateipfade('ristorante-antonio')).toEqual([])
    expect(galleryFallbackDateipfade('antonio')).toEqual([])
    expect(kassaFallbackDateipfade('ristorante-antonio')).toEqual([])
    const gallery = JSON.parse(readFileSync(join(process.cwd(), 'public/gallery-data.json'), 'utf8')) as {
      artworks?: unknown[]
    }
    expect((gallery.artworks ?? []).length).toBeGreaterThan(0)
  })
})
