import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const API_DIR = join(process.cwd(), 'api')

function vercelFunctionEntries(): string[] {
  return readdirSync(API_DIR)
    .filter((name) => !name.startsWith('_') && !name.startsWith('.'))
    .filter((name) => /\.(js|ts|mjs|cjs)$/.test(name))
    .sort()
}

describe('Vercel Hobby: höchstens 12 Serverless Functions', () => {
  it('zählt nur api-Einstiege ohne Unterstrich-Ordner', () => {
    const entries = vercelFunctionEntries()
    expect(entries.length, `Functions: ${entries.join(', ')}`).toBeLessThanOrEqual(12)
    expect(entries).toEqual([
      'antonio-stand.js',
      'gallery.js',
      'misc.js',
      'pilot.js',
      'stripe.js',
      'upload.js',
      'visit-and-build.js',
    ])
  })

  it('öffentliche API-Pfade bleiben per Rewrite erreichbar', () => {
    const raw = readFileSync(join(process.cwd(), 'vercel.json'), 'utf8')
    const cfg = JSON.parse(raw) as { rewrites?: Array<{ source?: string; destination?: string }> }
    const rewrites = cfg.rewrites ?? []
    const dest = (source: string) => rewrites.find((r) => r.source === source)?.destination
    expect(dest('/api/gallery-data')).toBe('/api/gallery?k2route=gallery-data-get')
    expect(dest('/api/write-gallery-data')).toBe('/api/gallery?k2route=write-gallery-data')
    expect(dest('/api/kassa-data')).toBe('/api/gallery?k2route=kassa-data-get')
    expect(dest('/api/write-kassa-data')).toBe('/api/gallery?k2route=write-kassa-data')
    expect(dest('/api/build-info')).toBe('/api/visit-and-build?k2route=build-info')
    expect(dest('/api/visit')).toBe('/api/visit-and-build?k2route=visit')
    expect(dest('/api/webhook-stripe')).toBe('/api/stripe?k2route=webhook-stripe')
    expect(dest('/api/create-checkout')).toBe('/api/stripe?k2route=create-checkout')
    expect(dest('/api/get-licence-by-session')).toBe('/api/stripe?k2route=get-licence-by-session')
    expect(dest('/api/licence-data')).toBe('/api/stripe?k2route=licence-data')
    expect(dest('/sitemap.xml')).toBe('/api/misc?k2route=sitemap')
    expect(dest('/api/send-pilot-invite')).toBe('/api/pilot?k2route=send-pilot-invite')
    expect(dest('/api/blob-handle-virtual-tour')).toBe('/api/upload?k2route=blob-handle-virtual-tour')
  })

  it('antonio-stand bleibt eigener Einstieg mit Schlüssel-Schutz', () => {
    const src = readFileSync(join(API_DIR, 'antonio-stand.js'), 'utf8')
    expect(src).toContain('antonioStandSchutzOk')
    expect(src).toContain('./_lib/antonioStandShared.js')
  })

  it('Sammel-Einstiege bleiben CommonJS ohne import.meta, sonst stürzt Vercel ab', () => {
    const dispatch = readFileSync(join(API_DIR, '_lib', 'dispatch.js'), 'utf8')
    expect(dispatch).toContain('module.exports')
    expect(dispatch).not.toContain('import.meta')
    for (const name of ['gallery.js', 'misc.js', 'pilot.js', 'stripe.js', 'upload.js']) {
      const src = readFileSync(join(API_DIR, name), 'utf8')
      expect(src, name).toContain("require('./_lib/dispatch.js')")
      expect(src, name).toContain('module.exports')
      expect(src, name).not.toContain('import.meta')
    }
  })

  it('Sammel-Einstiege laden Handler mit festem Pfad, sonst fehlen die Dateien auf Vercel', () => {
    const gallery = readFileSync(join(API_DIR, 'gallery.js'), 'utf8')
    expect(gallery).toContain("import('./_lib/handlers/gallery-data-get.js')")
    expect(gallery).toContain("import('./_lib/handlers/write-gallery-data.js')")
    const galleryGet = readFileSync(join(API_DIR, '_lib', 'handlers', 'gallery-data-get.js'), 'utf8')
    expect(galleryGet).toContain('leseGalleryDatenMitFallback')
    const misc = readFileSync(join(API_DIR, 'misc.js'), 'utf8')
    expect(misc).toContain("require('./_lib/handlers/user-wishes.js')")
    const dispatch = readFileSync(join(API_DIR, '_lib', 'dispatch.js'), 'utf8')
    expect(dispatch).not.toContain('pathToFileURL')
    expect(dispatch).not.toContain('__dirname')
  })
})
