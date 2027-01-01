/**
 * SEO: Seitentitel und Meta-Beschreibung pro Route (für Suchmaschinen).
 * Sichtbarkeit & Werbung – Punkt 1: Technik prüfen.
 * Keine Doppelungen, keine leeren Titel.
 */

import {
  ANTONIO,
  ANTONIO_BILDER,
  ANTONIO_KUNDENSEITE_OFFEN,
  ANTONIO_TEXT_ABHOLEN,
  ANTONIO_OEFFENTLICHE_BASIS,
  RISTORANTE_ANTONIO_ABHOLEN,
  RISTORANTE_ANTONIO_ADMIN,
  RISTORANTE_ANTONIO_APP,
  RISTORANTE_ANTONIO_DRUCK,
  RISTORANTE_ANTONIO_GALERIE,
  RISTORANTE_ANTONIO_HOMEPAGE,
  RISTORANTE_ANTONIO_KUNDE,
  RISTORANTE_ANTONIO_MARKETING,
  RISTORANTE_ANTONIO_ROUTE,
  RISTORANTE_ANTONIO_RUECKMELDUNG,
  RISTORANTE_ANTONIO_SPEISEKARTE,
  RISTORANTE_ANTONIO_TISCH,
  isAntonioPwaPath,
} from './ristoranteAntonio'

export interface PageMeta {
  title: string
  description: string
  canonical?: string
  robots?: string
  ogImage?: string
  ogType?: string
  jsonLd?: Record<string, unknown> | null
}

/**
 * Default = nur für Routen ohne eigenes Meta (überwiegend Galerie/Plattform).
 * K2-Familie-Routen (/familie, /projects/k2-familie/…) MÜSSEN in ROUTE_META stehen –
 * niemals DEFAULT_META nutzen (wäre fälschlich „K2 Galerie“ auf der Familien-App).
 */
const DEFAULT_META: PageMeta = {
  title: 'K2 Galerie – Kunst & Keramik',
  description: 'K2 Galerie – Entdecke die Verbindung von Malerei und Keramik. Werke von Martina und Georg Kreinecker.',
}

/** SEO pro Route: Galerie-Routen = K2 Galerie (im Netz aktiv). Plattform/Rechtliches/Demo = kgm solution. */
const ROUTE_META: { path: string | RegExp; meta: PageMeta }[] = [
  { path: '/willkommen', meta: { title: 'Willkommen – kgm solution', description: 'Willkommen bei kgm solution – K2 Galerie. Galerie ausprobieren, Lizenz anfragen oder online kaufen.' } },
  { path: '/entdecken', meta: { title: 'Entdecken – kgm solution', description: 'kgm solution – Plattform für den gesamten Markt (Ideen, Produkte). Kunstmarkt ist der Einstieg.' } },
  { path: '/agb', meta: { title: 'AGB – kgm solution', description: 'Allgemeine Geschäftsbedingungen von kgm solution – Nutzung, Lizenzen, Vertrag.' } },
  { path: '/galerie', meta: { title: 'Galerie – K2 Galerie', description: 'K2 Galerie – Werke von Martina und Georg Kreinecker. Malerei, Keramik, Grafik und Skulptur.' } },
  { path: '/projects/k2-galerie/galerie', meta: { title: 'Galerie – K2 Galerie', description: 'K2 Galerie – Werke von Martina und Georg Kreinecker. Malerei, Keramik, Grafik und Skulptur.' } },
  { path: '/projects/k2-galerie/galerie-oeffentlich', meta: { title: 'Demo-Galerie – kgm solution', description: 'Fokus gesamter Markt – Ideen und Produkte. Kunstmarkt = Einstieg. ök2 Demo. kgm solution.' } },
  { path: '/projects/k2-galerie/galerie-oeffentlich-vorschau', meta: { title: 'Demo Vorschau – kgm solution', description: 'Vorschau der Demo – Fokus gesamter Markt (Ideen, Produkte). Kunstmarkt = Einstieg. kgm solution.' } },
  { path: '/projects/k2-galerie/galerie-vorschau', meta: { title: 'Galerie Vorschau – K2 Galerie', description: 'Vorschau der K2 Galerie – so sehen Besucher die Werke.' } },
  { path: '/projects/k2-galerie/shop', meta: { title: 'Shop – K2 Galerie', description: 'Shop der K2 Galerie – Kunstwerke und Keramik.' } },
  { path: '/projects/k2-galerie/virtueller-rundgang', meta: { title: 'Virtueller Rundgang – K2 Galerie', description: 'Virtueller Rundgang durch die K2 Galerie.' } },
  { path: '/projects/k2-galerie/vita/martina', meta: { title: 'Vita Martina – K2 Galerie', description: 'Vita und Werdegang von Martina Kreinecker – K2 Galerie Kunst & Keramik.' } },
  { path: '/projects/k2-galerie/vita/georg', meta: { title: 'Vita Georg – K2 Galerie', description: 'Vita und Werdegang von Georg Kreinecker – K2 Galerie Kunst & Keramik.' } },
  { path: /^\/projects\/vk2\/galerie/, meta: { title: 'VK2 Galerie', description: 'Vereinsgalerie VK2 – für alle Vereinstypen. Kunstvereine = Einstieg. Werke und Veranstaltungen.' } },
  /** Kurz-URL nur K2 Familie – nie mit /galerie verwechselbar; PWA start_url entspricht dem Manifest. */
  { path: '/familie', meta: { title: 'K2 Familie', description: 'K2 Familie – Stammbaum, Momente und Erinnerungen gemeinsam pflegen.' } },
  /** Eigener Pfad (nicht unter /projects/k2-familie/…) – ohne Eintrag: fälschlich DEFAULT_META „K2 Galerie“. */
  {
    path: '/k2-familie-handbuch',
    meta: {
      title: 'Benutzerhandbuch – K2 Familie',
      description: 'K2 Familie – Anleitung Personenkarte, Stammbaum, Einstellungen, Rollen und Lizenz.',
    },
  },
  { path: '/projects/k2-familie', meta: { title: 'K2 Familie', description: 'K2 Familie – Stammbaum, Momente und Erinnerungen gemeinsam pflegen.' } },
]

const SCHEMA_TAGE = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const

const ANTONIO_SEITE_TITEL: Record<string, string> = {
  [RISTORANTE_ANTONIO_SPEISEKARTE]: 'Speisekarte · Ristorante Antonio',
  [RISTORANTE_ANTONIO_GALERIE]: 'Bildergalerie · Ristorante Antonio',
  [RISTORANTE_ANTONIO_ABHOLEN]: `${ANTONIO_TEXT_ABHOLEN} · Ristorante Antonio`,
  [RISTORANTE_ANTONIO_TISCH]: 'Am Tisch · Ristorante Antonio',
  [RISTORANTE_ANTONIO_RUECKMELDUNG]: 'Rückmeldung · Ristorante Antonio',
  [RISTORANTE_ANTONIO_DRUCK]: 'Druck · Ristorante Antonio',
  [RISTORANTE_ANTONIO_ADMIN]: 'Admin · Ristorante Antonio',
  [RISTORANTE_ANTONIO_MARKETING]: 'Marketing · Ristorante Antonio',
  [RISTORANTE_ANTONIO_ROUTE]: 'Admin · Ristorante Antonio',
}

function antonioPfadSauber(pathname: string): string {
  return (pathname || '/').replace(/\/$/, '') || '/'
}

function antonioIstNurIntern(pathname: string): boolean {
  const p = antonioPfadSauber(pathname)
  return (
    p === RISTORANTE_ANTONIO_ROUTE ||
    p === RISTORANTE_ANTONIO_ADMIN ||
    p === RISTORANTE_ANTONIO_MARKETING ||
    p === RISTORANTE_ANTONIO_DRUCK
  )
}

function antonioBeschreibung(): string {
  return `${ANTONIO.name} – ${ANTONIO.tagline}. ${ANTONIO.address}, ${ANTONIO.city}. ${ANTONIO.flyerText}`
}

function antonioCanonicalPfad(pathname: string): string {
  const p = antonioPfadSauber(pathname)
  if (p === RISTORANTE_ANTONIO_APP || p === RISTORANTE_ANTONIO_KUNDE || p === RISTORANTE_ANTONIO_HOMEPAGE) {
    return RISTORANTE_ANTONIO_APP
  }
  return p
}

/** JSON-LD Restaurant aus der bestehenden Quelle. Keine erfundenen Bewertungen oder Speisekarte. */
export function antonioRestaurantJsonLd(): Record<string, unknown> {
  const offenTage = SCHEMA_TAGE.filter((_, tag) => tag !== ANTONIO.ruhetag)
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: ANTONIO.name,
    description: `${ANTONIO.tagline}. ${ANTONIO.wirte}`,
    url: `${ANTONIO_OEFFENTLICHE_BASIS}${RISTORANTE_ANTONIO_APP}`,
    telephone: ANTONIO.phoneTel,
    image: `${ANTONIO_OEFFENTLICHE_BASIS}${ANTONIO_BILDER.hero}`,
    servesCuisine: 'Italian',
    address: {
      '@type': 'PostalAddress',
      streetAddress: ANTONIO.address,
      postalCode: '4070',
      addressLocality: 'Eferding',
      addressCountry: 'AT',
    },
    openingHoursSpecification: ANTONIO.slots.map((slot) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: offenTage,
      opens: slot.von,
      closes: slot.bis,
    })),
  }
}

function antonioPageMeta(pathname: string): PageMeta {
  const p = antonioPfadSauber(pathname)
  const intern = antonioIstNurIntern(p)
  const oeffentlich = ANTONIO_KUNDENSEITE_OFFEN && !intern
  const title = ANTONIO_SEITE_TITEL[p] ?? 'Ristorante Antonio · Eferding'
  const description = antonioBeschreibung()
  const meta: PageMeta = {
    title,
    description,
    robots: oeffentlich ? 'index, follow' : 'noindex, nofollow',
    canonical: `${ANTONIO_OEFFENTLICHE_BASIS}${antonioCanonicalPfad(p)}`,
    ogType: 'website',
    ogImage: `${ANTONIO_OEFFENTLICHE_BASIS}${ANTONIO_BILDER.hero}`,
    jsonLd: oeffentlich ? antonioRestaurantJsonLd() : null,
  }
  return meta
}

function matchPath(pathname: string): PageMeta {
  if (isAntonioPwaPath(pathname)) return antonioPageMeta(pathname)
  for (const { path, meta } of ROUTE_META) {
    if (typeof path === 'string') {
      if (pathname === path || pathname.startsWith(path + '/')) return meta
    } else if (path.test(pathname)) {
      return meta
    }
  }
  return DEFAULT_META
}

/**
 * Liefert Titel und Meta-Description für die aktuelle pathname.
 * Für useDocumentHead (App.tsx).
 */
export function getPageMeta(pathname: string): PageMeta {
  return matchPath(pathname)
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string | undefined): void {
  const sel = attr === 'name' ? `meta[name="${key}"]` : `meta[property="${key}"]`
  let el = document.querySelector<HTMLMetaElement>(sel)
  if (!content) {
    if (el && el.getAttribute('data-k2-seo') === '1') el.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('data-k2-seo', '1')
  el.content = content
}

function upsertCanonical(href: string | undefined): void {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!href) {
    if (el && el.getAttribute('data-k2-seo') === '1') el.remove()
    return
  }
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.setAttribute('data-k2-seo', '1')
  el.href = href
}

function upsertJsonLd(data: Record<string, unknown> | null | undefined): void {
  const id = 'k2-page-jsonld'
  let el = document.getElementById(id) as HTMLScriptElement | null
  if (!data) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('script')
    el.id = id
    el.type = 'application/ld+json'
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

/**
 * Setzt document.title und das Meta-Tag name="description" im DOM.
 * Optional Canonical, Open Graph, robots und JSON-LD – eine Quelle für alle Routen.
 * Aufruf z. B. in useEffect bei pathname-Änderung.
 */
export function applyPageMeta(meta: PageMeta): void {
  if (typeof document === 'undefined') return
  document.title = meta.title
  let el = document.querySelector<HTMLMetaElement>('meta[name="description"]')
  if (!el) {
    el = document.createElement('meta')
    el.name = 'description'
    document.head.appendChild(el)
  }
  el.content = meta.description

  upsertCanonical(meta.canonical)
  upsertMeta('name', 'robots', meta.robots)
  upsertMeta('property', 'og:title', meta.canonical || meta.robots ? meta.title : undefined)
  upsertMeta('property', 'og:description', meta.canonical || meta.robots ? meta.description : undefined)
  upsertMeta('property', 'og:url', meta.canonical)
  upsertMeta('property', 'og:type', meta.ogType)
  upsertMeta('property', 'og:image', meta.ogImage)
  upsertMeta('property', 'og:locale', meta.canonical || meta.robots ? 'de_AT' : undefined)
  upsertJsonLd(meta.jsonLd)
}
