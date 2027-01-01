/**
 * Ristorante Antonio – Bedienerhandbuch.
 * Eine Quelle: die Markdown-Dateien unter public/ristorante-antonio-handbuch/.
 */

export const ANTONIO_HANDBUCH_ORDNER = '/ristorante-antonio-handbuch'

/** Eine Quelle für Handbuch-Kapitel und Smart-Panel-Druck. */
export const ANTONIO_VERTRAG_DATEI = '09-VERTRAG.md'

export const ANTONIO_HANDBUCH_KAPITEL: { datei: string; titel: string }[] = [
  { datei: '00-INDEX.md', titel: 'Inhalt' },
  { datei: '01-EINSTIEG.md', titel: 'Einstieg' },
  { datei: '07-HANDY.md', titel: 'Aufs Handy' },
  { datei: '02-HEUTE.md', titel: 'Heute' },
  { datei: '03-GAESTE.md', titel: 'Gäste' },
  { datei: '04-LOKAL.md', titel: 'Lokal' },
  { datei: '05-KARTE.md', titel: 'Speisekarte' },
  { datei: '06-ZEIGEN.md', titel: 'Drucksorten' },
  { datei: '08-GOOGLE.md', titel: 'Bei Google gefunden werden' },
  { datei: '09-VERTRAG.md', titel: 'Vertrag zur Benützung' },
]

export type AntonioHandbuchKapitel = {
  datei: string
  titel: string
  text: string
}

export async function loadAntonioHandbuch(): Promise<AntonioHandbuchKapitel[]> {
  const kapitel: AntonioHandbuchKapitel[] = []
  for (const eintrag of ANTONIO_HANDBUCH_KAPITEL) {
    const antwort = await fetch(`${ANTONIO_HANDBUCH_ORDNER}/${eintrag.datei}`)
    const text = antwort.ok ? await antwort.text() : ''
    kapitel.push({ ...eintrag, text })
  }
  return kapitel
}

/** Dieselbe Datei wie im Handbuch. Kein zweiter Vertragstext. */
export async function loadAntonioHandbuchKapitel(datei: string): Promise<AntonioHandbuchKapitel | null> {
  const eintrag = ANTONIO_HANDBUCH_KAPITEL.find((k) => k.datei === datei)
  if (!eintrag) return null
  const antwort = await fetch(`${ANTONIO_HANDBUCH_ORDNER}/${eintrag.datei}`)
  const text = antwort.ok ? await antwort.text() : ''
  return { ...eintrag, text }
}

function escapeHtml(wert: string): string {
  return wert
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function zeileHtml(zeile: string): string {
  const sicher = escapeHtml(zeile)
  return sicher
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '$1')
    .replace(/([¹²³])/g, '<sup>$1</sup>')
}

/** Einfache Lesefassung: Überschrift, Absatz, Liste. Dateipfade erscheinen nicht. */
export function antonioHandbuchHtml(markdown: string): string {
  const zeilen = markdown.replace(/\r\n/g, '\n').split('\n')
  const teile: string[] = []
  let liste: string[] = []
  const listeZu = () => {
    if (liste.length === 0) return
    teile.push(`<ul>${liste.map((z) => `<li>${z}</li>`).join('')}</ul>`)
    liste = []
  }
  for (const roh of zeilen) {
    const zeile = roh.trim()
    if (!zeile || zeile === '---') {
      listeZu()
      continue
    }
    if (zeile.startsWith('# ')) {
      listeZu()
      teile.push(`<h1>${zeileHtml(zeile.slice(2))}</h1>`)
      continue
    }
    if (zeile.startsWith('## ')) {
      listeZu()
      teile.push(`<h2>${zeileHtml(zeile.slice(3))}</h2>`)
      continue
    }
    if (zeile === '[SEITENUMBRUCH]') {
      listeZu()
      teile.push('<div class="antonio-seitenumbruch"></div>')
      continue
    }
    if (zeile.startsWith('- ')) {
      liste.push(zeileHtml(zeile.slice(2)))
      continue
    }
    listeZu()
    teile.push(`<p>${zeileHtml(zeile)}</p>`)
  }
  listeZu()
  return teile.join('')
}
