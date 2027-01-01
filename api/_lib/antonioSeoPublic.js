/**
 * Öffentliche Sitemap- und robots-Texte.
 * Antonio-Gästeseiten nur, wenn der Schalter ANTONIO_KUNDENSEITE_OFFEN an ist.
 */
import { ANTONIO_KUNDENSEITE_OFFEN } from './antonioKundenseiteOffen.js'

const BASIS = 'https://k2-galerie.vercel.app'

const K2_SITEMAP_PFADE = [
  '/entdecken',
  '/agb',
  '/galerie',
  '/projects/k2-galerie/galerie',
  '/projects/k2-galerie/galerie-oeffentlich',
  '/projects/k2-galerie/shop',
  '/projects/k2-galerie/virtueller-rundgang',
  '/projects/k2-galerie/vita/martina',
  '/projects/k2-galerie/vita/georg',
]

/** Gästeseiten für die Sitemap. Kein Admin, kein Druck, keine doppelte Homepage. */
export const ANTONIO_SITEMAP_PFADE = [
  '/antonio',
  '/projects/ristorante-antonio/speisekarte',
  '/projects/ristorante-antonio/galerie',
  '/projects/ristorante-antonio/abholen',
  '/projects/ristorante-antonio/tisch',
]

export function antonioKundenseiteOeffentlich() {
  return ANTONIO_KUNDENSEITE_OFFEN === true
}

export function sitemapXml(offen = antonioKundenseiteOeffentlich()) {
  const pfade = offen ? [...K2_SITEMAP_PFADE, ...ANTONIO_SITEMAP_PFADE] : K2_SITEMAP_PFADE
  const urls = pfade.map((p) => `<url><loc>${BASIS}${p}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}

export function robotsTxt(offen = antonioKundenseiteOeffentlich()) {
  const zeilen = ['User-agent: *', 'Allow: /']
  if (!offen) {
    zeilen.push('Disallow: /antonio')
    zeilen.push('Disallow: /projects/ristorante-antonio')
  } else {
    zeilen.push('Disallow: /projects/ristorante-antonio$')
    zeilen.push('Disallow: /projects/ristorante-antonio/admin')
    zeilen.push('Disallow: /projects/ristorante-antonio/marketing')
    zeilen.push('Disallow: /projects/ristorante-antonio/druck')
  }
  zeilen.push('')
  zeilen.push('# Sitemap für Suchmaschinen (Sichtbarkeit – Internet gefunden werden)')
  zeilen.push(`Sitemap: ${BASIS}/sitemap.xml`)
  zeilen.push('')
  return zeilen.join('\n')
}
