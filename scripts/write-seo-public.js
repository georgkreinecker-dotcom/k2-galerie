/**
 * Schreibt robots.txt und sitemap.xml aus dem Antonio-Schalter.
 * Nur schreiben, wenn sich der Inhalt geändert hat (kein unnötiges Reopen).
 * Läuft im Build, damit beim Öffnen der Kundenseite ein Schalter reicht.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { robotsTxt, sitemapXml } from '../api/_lib/antonioSeoPublic.js'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')

function schreibenWennAnders(datei, inhalt) {
  const ziel = path.join(root, 'public', datei)
  let alt = ''
  try {
    alt = fs.readFileSync(ziel, 'utf8')
  } catch {
    alt = ''
  }
  if (alt === inhalt) return false
  fs.writeFileSync(ziel, inhalt)
  return true
}

const robotsNeu = schreibenWennAnders('robots.txt', robotsTxt())
const sitemapNeu = schreibenWennAnders('sitemap.xml', sitemapXml())
if (robotsNeu || sitemapNeu) {
  console.log('SEO-Dateien geschrieben:', [robotsNeu && 'robots.txt', sitemapNeu && 'sitemap.xml'].filter(Boolean).join(', '))
}
