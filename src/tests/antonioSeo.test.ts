import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ANTONIO, ANTONIO_KUNDENSEITE_OFFEN } from '../config/ristoranteAntonio'
import { antonioRestaurantJsonLd, getPageMeta } from '../config/seoPageMeta'
import { ANTONIO_KUNDENSEITE_OFFEN as SCHALTER } from '../../api/_lib/antonioKundenseiteOffen.js'
import { robotsTxt, sitemapXml } from '../../api/_lib/antonioSeoPublic.js'

describe('Antonio SEO: organisch, Kundenseite zu bis zum Schalter', () => {
  it('Schalter in App und Server ist dieselbe Quelle und bleibt zu', () => {
    expect(ANTONIO_KUNDENSEITE_OFFEN).toBe(false)
    expect(SCHALTER).toBe(false)
  })

  it('Gastseiten tragen Antonio-Titel, nie K2 Galerie', () => {
    for (const pfad of ['/antonio', '/projects/ristorante-antonio/kunde', '/projects/ristorante-antonio/speisekarte']) {
      const m = getPageMeta(pfad)
      expect(m.title).toMatch(/Ristorante Antonio/)
      expect(m.title).not.toMatch(/K2 Galerie/)
      expect(m.description).toContain('Schlossergasse 1a')
      expect(m.description).toContain('Eferding')
      expect(m.description).not.toMatch(/Martina und Georg/)
    }
  })

  it('solange zu: noindex, kein JSON-LD, Canonical auf /antonio', () => {
    const m = getPageMeta('/antonio')
    expect(m.robots).toBe('noindex, nofollow')
    expect(m.jsonLd).toBeNull()
    expect(m.canonical).toBe('https://k2-galerie.vercel.app/antonio')
    expect(m.ogImage).toContain('/ristorante-antonio/img/hero.jpg')
  })

  it('Admin und Druck bleiben noindex', () => {
    expect(getPageMeta('/projects/ristorante-antonio/admin').robots).toBe('noindex, nofollow')
    expect(getPageMeta('/projects/ristorante-antonio/marketing').robots).toBe('noindex, nofollow')
    expect(getPageMeta('/projects/ristorante-antonio/druck').robots).toBe('noindex, nofollow')
  })

  it('JSON-LD Restaurant nur echte Stammdaten, keine Bewertung', () => {
    const ld = antonioRestaurantJsonLd()
    expect(ld['@type']).toBe('Restaurant')
    expect(ld.name).toBe('Ristorante Antonio')
    expect(ld.telephone).toBe('+43727220656')
    expect(ld.address).toMatchObject({
      streetAddress: 'Schlossergasse 1a',
      postalCode: '4070',
      addressLocality: 'Eferding',
      addressCountry: 'AT',
    })
    expect(JSON.stringify(ld)).not.toMatch(/aggregateRating|reviewCount|ratingValue/)
    const zeiten = ld.openingHoursSpecification as Array<{ opens: string; closes: string; dayOfWeek: string[] }>
    expect(zeiten[0].opens).toBe(ANTONIO.slots[0].von)
    expect(zeiten[0].closes).toBe('14:00')
    expect(zeiten[1].opens).toBe('17:30')
    expect(zeiten[1].closes).toBe('22:00')
    expect(zeiten[0].dayOfWeek).not.toContain('Wednesday')
  })

  it('Sitemap und robots lassen /antonio zu, solange der Schalter aus ist', () => {
    const sitemap = sitemapXml(false)
    expect(sitemap).toContain('https://k2-galerie.vercel.app/galerie')
    expect(sitemap).not.toContain('/antonio')
    expect(sitemap).not.toContain('ristorante-antonio')
    const robots = robotsTxt(false)
    expect(robots).toContain('Disallow: /antonio')
    expect(robots).toContain('Disallow: /projects/ristorante-antonio')
  })

  it('beim Öffnen: Sitemap und robots geben Gästeseiten frei, Admin bleibt zu', () => {
    const sitemap = sitemapXml(true)
    expect(sitemap).toContain('https://k2-galerie.vercel.app/antonio')
    expect(sitemap).toContain('/projects/ristorante-antonio/speisekarte')
    expect(sitemap).not.toContain('/admin')
    const robots = robotsTxt(true)
    expect(robots).not.toContain('Disallow: /antonio\n')
    expect(robots).toContain('Disallow: /projects/ristorante-antonio/admin')
  })

  it('öffentliche Dateien folgen dem Schalter', () => {
    const robots = readFileSync(join(process.cwd(), 'public', 'robots.txt'), 'utf8')
    const sitemap = readFileSync(join(process.cwd(), 'public', 'sitemap.xml'), 'utf8')
    expect(robots).toBe(robotsTxt())
    expect(sitemap).toBe(sitemapXml())
  })

  it('K2 Galerie Meta bleibt unverändert', () => {
    const m = getPageMeta('/galerie')
    expect(m.title).toMatch(/K2 Galerie/)
    expect(m.robots).toBeUndefined()
    expect(m.jsonLd).toBeUndefined()
  })
})
