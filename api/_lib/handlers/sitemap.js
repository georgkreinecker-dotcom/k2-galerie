/**
 * Sitemap für Suchmaschinen (Google Search Console).
 * Wird unter /sitemap.xml ausgeliefert (Rewrite in vercel.json).
 * Antonio-Gästeseiten nur, wenn die Kundenseite öffentlich offen ist.
 */
import { sitemapXml } from '../antonioSeoPublic.js'

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=3600')
  return res.status(200).send(sitemapXml())
}
