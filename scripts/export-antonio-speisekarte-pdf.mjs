/**
 * Öffentliches Speisekarten-PDF für Ristorante Antonio.
 * Eine Quelle: dieselbe Druckseite wie „Drucken / PDF“ (art=speisekarte).
 * Datenwahrheit: gemeinsamer Stand /api/antonio-stand, sonst data/ristorante-antonio/stand.json.
 * Headless startet ohne localStorage – deshalb Stand vor dem Rendern setzen.
 *
 * Aufruf bei laufendem Dev-Server: node scripts/export-antonio-speisekarte-pdf.mjs
 *
 * Prüfung danach: Margherita 11,50 und Kir Royal 7,50 müssen im PDF stehen.
 * Alter Adobe-Scan 2021 hatte Margherita 7,50 – das darf nicht vorkommen.
 */
import { chromium } from 'playwright'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')
const BASE_URL = process.env.ANTONIO_PDF_BASIS || 'http://127.0.0.1:5177'
const DRUCK_PFAD = '/projects/ristorante-antonio/druck?art=speisekarte&von=gast'
const OUT_FILE = path.join(ROOT, 'public', 'ristorante-antonio', 'speisekarte.pdf')
const STAND_DATEI = path.join(ROOT, 'data', 'ristorante-antonio', 'stand.json')
const INHALT_KEY = 'ristorante-antonio-inhalt'

function karteAusPaket(paket) {
  const karte = paket?.inhalt?.karte
  return Array.isArray(karte) ? karte : []
}

function gerichtPreis(karte, nr, name) {
  for (const block of karte) {
    for (const g of block?.gerichte || []) {
      if (String(g?.nr) === nr && String(g?.name) === name) return String(g?.preis || '')
    }
  }
  return ''
}

function pruefeStand(paket, quelle) {
  const karte = karteAusPaket(paket)
  const abschnitte = karte.length
  const gerichte = karte.reduce((n, b) => n + (Array.isArray(b?.gerichte) ? b.gerichte.length : 0), 0)
  const margherita = gerichtPreis(karte, '110', 'Margherita')
  const kir = gerichtPreis(karte, '6', 'Kir Royal')
  if (abschnitte < 1 || gerichte < 1) {
    throw new Error(`Stand ${quelle} hat keine Speisekarte`)
  }
  if (margherita !== '11,50 €') {
    throw new Error(`Stand ${quelle}: Margherita ist „${margherita}“, erwartet 11,50 €`)
  }
  if (kir !== '7,50 €') {
    throw new Error(`Stand ${quelle}: Kir Royal ist „${kir}“, erwartet 7,50 €`)
  }
  return { abschnitte, gerichte, margherita, kir }
}

async function ladeStand() {
  try {
    const antwort = await fetch(`${BASE_URL}/api/antonio-stand`, { cache: 'no-store' })
    if (antwort.ok) {
      const paket = await antwort.json()
      if (paket?.inhalt?.karte) return { paket, quelle: 'api' }
    }
  } catch {
    /* Datei-Fallback */
  }
  if (!fs.existsSync(STAND_DATEI)) {
    throw new Error('Kein Antonio-Stand: weder /api/antonio-stand noch data/ristorante-antonio/stand.json')
  }
  const paket = JSON.parse(fs.readFileSync(STAND_DATEI, 'utf8'))
  return { paket, quelle: 'datei' }
}

function pdfText(datei) {
  const lauf = spawnSync(
    'python3',
    [
      '-c',
      'import sys\nfrom pypdf import PdfReader\nr=PdfReader(sys.argv[1])\nprint("\\n".join((p.extract_text() or "") for p in r.pages))',
      datei,
    ],
    { encoding: 'utf8' },
  )
  if (lauf.status !== 0) {
    throw new Error(`PDF-Text lesen fehlgeschlagen: ${lauf.stderr || lauf.stdout || 'unbekannt'}`)
  }
  return String(lauf.stdout || '')
}

function pruefePdfText(text) {
  if (!text.includes('Margherita')) throw new Error('PDF ohne Margherita')
  if (!text.includes('11,50')) throw new Error('PDF ohne aktuellen Preis 11,50')
  if (!text.includes('Kir Royal')) throw new Error('PDF ohne Kir Royal')
  if (!text.includes('7,50')) throw new Error('PDF ohne Kir Royal Preis 7,50')
  const margheritaAlt = /Margherita[\s\S]{0,80}7,50/.test(text) && !/Margherita[\s\S]{0,80}11,50/.test(text)
  if (margheritaAlt) throw new Error('PDF zeigt alten Adobe-Preis 7,50 bei Margherita')
  if (!/Margherita[\s\S]{0,120}11,50/.test(text) && !(text.includes('Margherita') && text.includes('11,50'))) {
    throw new Error('PDF: Margherita und 11,50 nicht zusammen gefunden')
  }
}

async function main() {
  const { paket, quelle } = await ladeStand()
  const stand = pruefeStand(paket, quelle)
  const inhalt = paket.inhalt

  const chromePfad = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  const browser = await chromium.launch({
    headless: true,
    ...(fs.existsSync(chromePfad) ? { executablePath: chromePfad } : {}),
  })
  const context = await browser.newContext()
  const page = await context.newPage()

  try {
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.evaluate(
      ({ key, inhaltJson }) => {
        localStorage.setItem(key, inhaltJson)
      },
      { key: INHALT_KEY, inhaltJson: JSON.stringify(inhalt) },
    )

    await page.goto(`${BASE_URL}${DRUCK_PFAD}`, { waitUntil: 'networkidle', timeout: 45000 })
    await page.waitForFunction(
      () => {
        const t = document.body?.innerText || ''
        return t.includes('Margherita') && t.includes('11,50') && t.includes('Kir Royal')
      },
      { timeout: 20000 },
    )

    const seitenText = await page.innerText('body')
    if (seitenText.includes('Noch nicht geöffnet')) {
      throw new Error('Druckseite zeigt die Sperre statt der Speisekarte')
    }
    if (!seitenText.includes('Margherita') || !seitenText.includes('11,50')) {
      throw new Error('Druckseite hat nicht die aktuelle Karte')
    }

    // Kundenseite bleibt zu: kein QR auf /antonio im öffentlichen PDF.
    await page.addStyleTag({
      content: `
        .antonio-druck-bar, .antonio-qr, .antonio-kunden-qr, .antonio-qr-hinweis { display: none !important; }
        .antonio-druck { background: #fff !important; }
      `,
    })

    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
    await page.pdf({
      path: OUT_FILE,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
    })
  } finally {
    await context.close()
    await browser.close()
  }

  const bytes = fs.statSync(OUT_FILE).size
  if (bytes < 1000) throw new Error(`PDF zu klein: ${bytes} Bytes`)
  const kopf = fs.readFileSync(OUT_FILE).subarray(0, 5).toString('utf8')
  if (kopf !== '%PDF-') throw new Error('Datei ist kein PDF')

  const text = pdfText(OUT_FILE)
  pruefePdfText(text)

  console.log(`Quelle: ${quelle}`)
  console.log(`Stand: ${stand.abschnitte} Abschnitte, ${stand.gerichte} Gerichte`)
  console.log(`Margherita ${stand.margherita} · Kir Royal ${stand.kir}`)
  console.log(`PDF: ${OUT_FILE}`)
  console.log(`Bytes: ${bytes}`)
}

main().catch((error) => {
  console.error(`FEHLER: ${error?.message || error}`)
  process.exit(1)
})
