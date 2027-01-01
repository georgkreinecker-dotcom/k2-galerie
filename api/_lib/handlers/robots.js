/**
 * robots.txt für Suchmaschinen.
 * Wird unter /robots.txt ausgeliefert (Rewrite in vercel.json).
 * Solange die Antonio-Kundenseite zu ist: /antonio nicht indexieren.
 */
import { robotsTxt } from '../antonioSeoPublic.js'

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=3600')
  return res.status(200).send(robotsTxt())
}
