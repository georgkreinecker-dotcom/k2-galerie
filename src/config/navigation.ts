/**
 * Zentrale Navigation-Konfiguration
 * Änderungen hier werden automatisch auf allen Seiten übernommen
 */

import { PRODUCT_BRAND_NAME } from './tenantConfig'

/** Einstieg Vertriebs-Plattform (mök2) – eigener Bereich, nur indirekt mit App-Entwicklung verbunden */
export const MOK2_ROUTE = '/mok2'

/**
 * Künstlerisches Projekt „100 Generationen“ – Ausstellungskonzept Chaos & Code.
 * Eigenständig, nicht Teil der K2-Galerie-Software-Produktlinie.
 */
export const HUNDRED_GENERATION_ROUTE = '/projects/100-generation' as const

/** Parallel-Konzept für bildnerische Künstler:innen – Fläche & Code */
export const HUNDRED_GENERATION_FLAECHE_ROUTE = '/projects/100-generation/flaeche' as const

/** Arbeitsmappe: KI-Bilder + drehbare 3D-Konzeptmodelle + Notizen */
export const HUNDRED_GENERATION_ENTWURFSMAPPE_ROUTE = '/projects/100-generation/entwurfsmappe' as const

/** APf-Projekt: Yoga-Lehrgänge sichtbar (Akademie, Pilot) – Werkzeug, nicht Galerie-Kern */
export const K2_YOGA_ROUTE = '/projects/k2-yoga' as const

/** Eigenes Projekt: Entwurf für den Pächter. Keine Galerie-Daten. */
export const RISTORANTE_ANTONIO_ROUTE = '/projects/ristorante-antonio' as const
export const RISTORANTE_ANTONIO_HOMEPAGE = `${RISTORANTE_ANTONIO_ROUTE}/homepage` as const
export const RISTORANTE_ANTONIO_KUNDE = `${RISTORANTE_ANTONIO_ROUTE}/kunde` as const
export const RISTORANTE_ANTONIO_ADMIN = `${RISTORANTE_ANTONIO_ROUTE}/admin` as const
export const RISTORANTE_ANTONIO_DRUCK = `${RISTORANTE_ANTONIO_ROUTE}/druck` as const
export const RISTORANTE_ANTONIO_GALERIE = `${RISTORANTE_ANTONIO_ROUTE}/galerie` as const
export const RISTORANTE_ANTONIO_ABHOLEN = `${RISTORANTE_ANTONIO_ROUTE}/abholen` as const
export const RISTORANTE_ANTONIO_TISCH = `${RISTORANTE_ANTONIO_ROUTE}/tisch` as const
export const RISTORANTE_ANTONIO_RUECKMELDUNG = `${RISTORANTE_ANTONIO_ROUTE}/rueckmeldung` as const
export const RISTORANTE_ANTONIO_SPEISEKARTE = `${RISTORANTE_ANTONIO_ROUTE}/speisekarte` as const
export const RISTORANTE_ANTONIO_MARKETING = `${RISTORANTE_ANTONIO_ROUTE}/marketing` as const

/** Willkommensseite für Werbung/Flyer: Zugangsbereich (Anmelden / Zur Ansicht / Erster Entwurf) */
export const WILLKOMMEN_ROUTE = '/willkommen'

/** Marketing-Einstieg K2 Familie (Flyer/QR) – nicht mit {WILLKOMMEN_ROUTE} verwechseln */
export const K2_FAMILIE_WILLKOMMEN_ROUTE = '/projects/k2-familie/willkommen'

/** Allgemeine Geschäftsbedingungen – rechtliche Absicherung */
export const AGB_ROUTE = '/agb'

/** Landingpage – 3-Fragen-Flow für neue Künstler:innen */
export const ENTDECKEN_ROUTE = '/entdecken'

/**
 * Produktvorstellung-Plakat (Wegwahl mit QR) – Druck **A1** und PDF-Capture aus dem Admin
 * (Event- und Medienplanung → Plakat & Druckformate).
 */
export function entdeckenProduktvorstellungPlakatA1Url(): string {
  return `${ENTDECKEN_ROUTE}?step=q1&printPlakat=a1`
}

/**
 * Produktvorstellung fürs Teilen: quadratisches PDF (ca. 1080×1080 px) – gleicher Inhalt wie A1-Plakat.
 * Admin: Plakat & Druckformate → „Social-Quadrat PDF“.
 */
export function entdeckenProduktvorstellungPlakatSocialUrl(): string {
  return `${ENTDECKEN_ROUTE}?step=q1&printPlakat=social`
}

/**
 * Root `https://k2-galerie.vercel.app/` (Einladung, QR, Link ohne Pfad) = Besucher-Einstieg → Entdecken.
 * Localhost + Vite-Devserver: `/` bleibt APf (DevView) für Georgs Arbeitsstart am Mac.
 * Produktions-Build auf jeder anderen Origin: immer umleiten (keine Domain-Whitelist – vermeidet „falsche Seite“ bei Alias/Preview).
 */
export function shouldRedirectRootUrlToEntdecken(): boolean {
  try {
    if (typeof window === 'undefined') return false
    const h = window.location.hostname.toLowerCase()
    if (h === 'localhost' || h === '127.0.0.1') return false
    // npm run dev: bewusst APf auf / (auch bei Zugriff über LAN-IP)
    if (import.meta.env.DEV) return false
    // npm run build (Vercel, Preview, kgm.at, …): Root → Eingangstor
    return true
  } catch {
    return false
  }
}

/**
 * `/projects/k2-galerie` ohne Kennzeichen: auf Vercel/kgm **öffentlicher Einstieg** → nicht APf und nicht direkt K2-Galerie.
 * **APf** nur: localhost, oder Query `apf=1` / `dev=1`, siehe ProjectStartPage.
 * Nach einmaligem `?apf=1` bleibt die Session-APf in diesem Tab (Handy/iPad) über `k2-apf-session`.
 */
export function shouldShowK2GalerieApfProjectHub(search?: string): boolean {
  try {
    if (typeof window === 'undefined') return false
    const h = window.location.hostname.toLowerCase()
    if (h === 'localhost' || h === '127.0.0.1') return true
    const sp = new URLSearchParams(search ?? window.location.search)
    if (sp.get('apf') === '1' || sp.get('dev') === '1') {
      try {
        sessionStorage.setItem('k2-apf-session', '1')
      } catch {
        /* ignore */
      }
      return true
    }
    try {
      if (sessionStorage.getItem('k2-apf-session') === '1') return true
    } catch {
      /* ignore */
    }
    return false
  } catch {
    return false
  }
}

/** APf bewusst gewollt (Query oder Session) – auch auf Handy/iPad, nicht nur Mac. */
export function wantsApfAccess(search?: string): boolean {
  return shouldShowK2GalerieApfProjectHub(search)
}

/**
 * `/projects/k2-galerie?apf=1` ohne `page=` – generischer APf-Einstieg (Lizenz-Fallback, Lesezeichen).
 * Dann kein Resume von `k2-apf-last-page` (sonst oft sofort Tab „Galerie“ = echte K2).
 */
export function isBareK2GalerieApfHubSearch(search: string): boolean {
  try {
    const sp = new URLSearchParams(search || '')
    if (sp.get('apf') !== '1') return false
    return !(sp.get('page') || '').trim()
  } catch {
    return false
  }
}

/** Interne Links zur K2-Galerie-APf – immer mit ?apf=1 (sonst Besucher:innen landen auf Entdecken). */
export const K2_GALERIE_APF_EINSTIEG = '/projects/k2-galerie?apf=1' as const
/**
 * APf-iframe: Tab „Plattform Start“ (DevView). **Kein** Lizenz-Ziel – Lizenz LK2 ohne `tenantId` →
 * **`buildLk2GalerieLizenzAdminUrlOhneTenant`** (`/admin?context=oeffentlich`), nicht die APf.
 */
export const K2_GALERIE_APF_OHNE_MANDANT = '/projects/k2-galerie?apf=1&page=platform' as const

/**
 * Handy-QR / Smart Panel: **SPA-Route `/dev-view`** (APf).
 * Nicht `/boot/apf-entry.html` als QR-Ziel – fehlt die Datei auf Vercel → 404 (Rewrite lässt `/boot/` durch).
 * Boot-HTML bleibt optionaler Extra-Einstieg, sobald Deploy aktuell ist.
 */
export const K2_APF_HANDY_QR_PATH = '/dev-view' as const

/** Galerie-Lizenz ohne Mandanten-ID (LK2 / ök2 auf der Plattform): Admin im Demo-Kontext – nie `/admin` ohne Query (K2), nie APf. */
export function buildLk2GalerieLizenzAdminUrlOhneTenant(focusDirection?: string | null): string {
  const fd = String(focusDirection ?? 'kunst').trim() || 'kunst'
  return `/admin?context=oeffentlich&focusDirection=${encodeURIComponent(fd)}`
}

/** SessionStorage-Keys von WillkommenPage: Name + Flag „Erster Entwurf“ (in GalerieVorschauPage musterOnly auslesen) */
export const WILLKOMMEN_NAME_KEY = 'k2-willkommen-name'
export const WILLKOMMEN_ENTWURF_KEY = 'k2-willkommen-entwurf'
/** SessionStorage: Besucher kommt von WillkommenPage oder EntdeckenPage → kein Redirect zur Willkommensseite (ök2/VK2) */
export const WILLKOMMEN_FROM_KEY = 'k2-from-willkommen'

/** Basis-URL der App (für QR/Links auf Flyern – immer Produktion) */
export const BASE_APP_URL = 'https://k2-galerie.vercel.app'

/** Absolute URL für APf-Handy-QR (Smart Panel) */
export const K2_APF_HANDY_QR_URL = `${BASE_APP_URL}${K2_APF_HANDY_QR_PATH}` as const

/** Künstler-Einstieg: eigener Zugang zum Admin (Besucher sehen keinen Admin-Button). Optional Passwort. */
export const MEIN_BEREICH_ROUTE = '/mein-bereich'

/** Nur Schreiben an Michael (Begleitschreiben + Einstiegscodes) – eine URL, eine Seite, nichts anderes */
export const PILOT_SCHREIBEN_ROUTE = '/schreiben-michael'

/** Benutzerhandbuch für ök2 (Lizenznehmer:innen, Piloten) – Erste Schritte, Galerie gestalten, Admin, FAQ */
export const BENUTZER_HANDBUCH_ROUTE = '/benutzer-handbuch'
/** Eigenes Handbuch für Vereine (VK2) – Mitglieder, Galerie optional, Kassa, Druck */
export const VK2_HANDBUCH_ROUTE = '/vk2-handbuch'

/** Kreativwerkstatt = K2-Markt-Arbeitsoberfläche (Leitvision, Ablauf, Studio, Tor) – kurze URL für Homepage/Link */
export const KREATIVWERKSTATT_ROUTE = '/kreativwerkstatt'

export const PLATFORM_ROUTES = {
  home: '/',
  projects: '/projects',
  missionControl: '/mission-control',
  /** Besucher-Zeitleisten: Gesamtüberblick + Einzelprodukt (druckbar) */
  missionControlBesucherZeitleiste: '/mission-control/besucher-zeitleiste',
  /** Kontext-Texte, Projektkarten, Chat-Kontext-JSON – nicht die tägliche Steuerung */
  missionControlSystem: '/mission-control/system',
  key: '/platform/key',
  kosten: '/platform/kosten',
  licences: '/platform/licences',
  dialog: '/platform/dialog',
  githubToken: '/platform/github-token',
} as const

export const PROJECT_ROUTES = {
  'k2-galerie': {
    id: 'k2-galerie',
    name: PRODUCT_BRAND_NAME,
    home: '/projects/k2-galerie',
    galerie: '/projects/k2-galerie/galerie',
    galerieOeffentlich: '/projects/k2-galerie/galerie-oeffentlich',
    galerieOeffentlichVorschau: '/projects/k2-galerie/galerie-oeffentlich-vorschau',
    galerieVorschau: '/projects/k2-galerie/galerie-vorschau',
    shop: '/projects/k2-galerie/shop',
    /** Kassa-Einstieg: Erhalten (Shop) oder Auszahlen (Kassabuch) */
    kassa: '/projects/k2-galerie/kassa',
    /** Kassabuch – Liste, Druck, Export für Steuerberater */
    kassabuch: '/projects/k2-galerie/kassabuch',
    /** Neuer Kassausgang: Bar privat, Bar an Bank, Bar mit Beleg */
    kassabuchAusgang: '/projects/k2-galerie/kassabuch/ausgang',
    /** Buchhaltung – alle buchhaltungsrelevanten Dateien, Zeitraum drucken/versenden */
    buchhaltung: '/projects/k2-galerie/buchhaltung',
    virtuellerRundgang: '/projects/k2-galerie/virtueller-rundgang',
    controlStudio: '/projects/k2-galerie/control-studio',
    kunden: '/projects/k2-galerie/kunden',
    plan: '/projects/k2-galerie/plan',
    /**
     * APf-Tab „Plattform Start“ = Kacheln / Einstiege (PlatformStartPage).
     * Eigener Pfad – nicht mobile-connect: iframe würde sonst nur „Handy mit Mac verbinden“ laden.
     */
    plattformHub: '/projects/k2-galerie/plattform-hub',
    platformStart: '/projects/k2-galerie/plattform-hub',
    mobileConnect: '/projects/k2-galerie/mobile-connect',
    platzanordnung: '/projects/k2-galerie/platzanordnung',
    produktVorschau: '/projects/k2-galerie/produkt-vorschau',
    marketingOek2: '/projects/k2-galerie/marketing-oek2',
    /** mök2: Werbefahrplan – eigene Arbeitsfläche (Kampagnen, Zeitraum, Aktivitäten) */
    werbefahrplan: '/projects/k2-galerie/werbefahrplan',
    /** APf-only: K2 Agentur – P1/P2/P3 Kanäle Google/Meta/LinkedIn verwalten */
    k2Agentur: '/projects/k2-galerie/k2-agentur',
    /**
     * Präsentationsmappe (Kurz-URL für Flyer, mök2, Werbeunterlagen).
     * **Standard:** App leitet ohne `?view=kurz` auf `praesentationsmappeVollversion` um → **letztgültige Mappe** = Vollversion (`public/praesentationsmappe-vollversion/`).
     * Nur mit **`?view=kurz`** bleibt die alte einseitige Kurzform (Teal).
     */
    praesentationsmappe: '/projects/k2-galerie/praesentationsmappe',
    /** Präsentationsmappe Vollversion – dieselbe letztgültige Mappe; direkter Einstieg ohne Redirect. */
    praesentationsmappeVollversion: '/projects/k2-galerie/praesentationsmappe-vollversion',
    /** Promo A4 „Essenz“ – eigenständiger Flyer, nicht in der Präsentationsmappe */
    flyerOek2PromoA4: '/projects/k2-galerie/flyer-oek2-promo-a4',
    /** Prospekt K2 Kunst und Keramik – Galerieeröffnung (1 Seite, druckbar) */
    prospektGalerieeroeffnung: '/projects/k2-galerie/prospekt-galerieeroeffnung',
    /** Alias: leitet auf Flyer-Event-Bogen A3-Ableitung (ein Master, keine zweite Plakat-Seite). */
    plakatGalerieeroeffnung: '/projects/k2-galerie/plakat-galerieeroeffnung',
    /** Event-Bogen (Neuaufbau): zwei Flyer pro A4-Seite – K2 Vorderseite + Eingangstor Rückseite */
    flyerEventBogenNeu: '/projects/k2-galerie/flyer-event-bogen-neu',
    /** Nur Schreiben an Michael – gleicher Inhalt wie PILOT_SCHREIBEN_ROUTE, Redirect dorthin */
    pilotStart: '/projects/k2-galerie/pilot-start',
    softwareentwicklung: '/projects/k2-galerie/softwareentwicklung',
    /**
     * APf-only: Promo-Video-Produktion (Arbeitsplatz, Daten aus Mappe, fertiges Video in Stammdaten ök2).
     * Nicht in der öffentlichen Galerie-App eingebunden – Zugriff nur localhost / ?apf=1 / ?dev=1.
     */
    promoVideoProduktion: '/projects/k2-galerie/promo-video-produktion',
    /** APf-only: Runway-Paket ~2 Min – Texte + englische Prompts zum Kopieren */
    promoRunwayPack: '/projects/k2-galerie/promo-runway-pack',
    werbeunterlagen: '/projects/k2-galerie/werbeunterlagen',
    licences: '/projects/k2-galerie/licences',
    /** E-Mail-Einladung Testpilot – Token in URL, vereinfachter Einstieg */
    pilotEinladung: '/projects/k2-galerie/pilot-einladung',
    lizenzKaufen: '/projects/k2-galerie/lizenz-kaufen',
    empfehlungstool: '/projects/k2-galerie/empfehlungstool',
    verguetung: '/projects/k2-galerie/verguetung',
    vitaMartina: '/projects/k2-galerie/vita/martina',
    vitaGeorg: '/projects/k2-galerie/vita/georg',
    /** Öffentliches Testuser-Anmeldeformular (nur Formular – ohne Query) */
    testuserAnmeldung: '/testuser-anmeldung',
    /** Testuser-Mappe: Dokumente, Anmeldung, interner Katalog (?mappe=1 – APf / Team) */
    testuserMappe: '/testuser-anmeldung?mappe=1',
    /** Testuser: Testprotokoll-Vorlagen (Ansicht, Druck) – Hub oder ?linie=oek2|vk2|familie */
    testprotokollTestuser: '/testprotokoll-testuser',
    /** Große Arbeitsfläche: Texte wie auf dem Schreibtisch (Bereiche + Zettel, kein Listen-Navi) */
    texteSchreibtisch: '/projects/k2-galerie/texte-schreibtisch',
    /** Nur Board-Mitte – eigenes Fenster für 2. Monitor */
    texteSchreibtischBoard: '/projects/k2-galerie/texte-schreibtisch-board',
    /** Serienbrief Gruppeneinladung – Liste + Word/Druck ohne Excel-Seriendruck */
    serienbriefGruppeneinladung: '/projects/k2-galerie/serienbrief-gruppeneinladung',
    /** Georgs persönliche Notizen (Diverses, Briefe, Vermächtnis) – One-Click aus Smart Panel */
    notizen: '/projects/k2-galerie/notizen',
    /** Schreiben an August (technischer Softwarestand, Profi-Blick) */
    notizenAugustSoftwarestand: '/projects/k2-galerie/notizen/schreiben-august-softwarestand',
    notizenBriefAugust: '/projects/k2-galerie/notizen/brief-an-august',
    notizenBriefAndreas: '/projects/k2-galerie/notizen/brief-an-andreas',
    /** Einladung Freunde – Galerieeröffnung 24.–26.04.2026 (Markdown aus public/notizen-georg) */
    notizenEinladungEroeffnung24: '/projects/k2-galerie/notizen/einladung-eroeffnung-24-04',
    /** Board: Lizenznehmer, Empfehler, Abrechnung auf einen Blick (ein Klick zu Details) */
    uebersicht: '/projects/k2-galerie/uebersicht',
    /** Kampagne Marketing-Strategie – eigene Mappe (Zwischenergebnisse, Auftrag, Strategie) */
    kampagneMarketingStrategie: '/projects/k2-galerie/kampagne-marketing-strategie',
    /** K2-Welt Strategie & Portfolio – eigenständig (nicht mök2) */
    k2WeltStrategie: '/projects/k2-galerie/k2-welt-strategie',
    /** K2 Markt – Verweise auf eigenständiges Projekt (siehe PROJECT_ROUTES['k2-markt']) */
    k2Markt: '/projects/k2-markt/mappe',
    k2MarktOberflaeche: '/projects/k2-markt',
    k2MarktTor: '/projects/k2-markt/tor',
  },
  /** Ristorante Antonio – Entwurf für den Pächter. Eigenständig, keine Galerie-Daten. */
  'ristorante-antonio': {
    id: 'ristorante-antonio',
    name: 'Ristorante Antonio',
    home: RISTORANTE_ANTONIO_ROUTE,
    homepage: RISTORANTE_ANTONIO_HOMEPAGE,
    kunde: RISTORANTE_ANTONIO_KUNDE,
    admin: RISTORANTE_ANTONIO_ADMIN,
    druck: RISTORANTE_ANTONIO_DRUCK,
    galerie: RISTORANTE_ANTONIO_GALERIE,
    abholen: RISTORANTE_ANTONIO_ABHOLEN,
    tisch: RISTORANTE_ANTONIO_TISCH,
    rueckmeldung: RISTORANTE_ANTONIO_RUECKMELDUNG,
    speisekarte: RISTORANTE_ANTONIO_SPEISEKARTE,
    marketing: RISTORANTE_ANTONIO_MARKETING,
  },
  /** K2 YOGA – eigenes APf-Projekt (Lehrgang bleibt sichtbar). Nicht K2-Galerie-Kern. */
  'k2-yoga': {
    id: 'k2-yoga',
    name: 'K2 YOGA',
    home: K2_YOGA_ROUTE,
    willkommen: `${K2_YOGA_ROUTE}/willkommen`,
    admin: `${K2_YOGA_ROUTE}/admin`,
    praesentationsmappe: `${K2_YOGA_ROUTE}/praesentationsmappe`,
    /** Nach Telefonat versenden: System K2 + Akademie – fertige Mappe mit Link */
    gespraechsmappe: `${K2_YOGA_ROUTE}/gespraechsmappe`,
    detailplan: `${K2_YOGA_ROUTE}/detailplan`,
    akademie: `${K2_YOGA_ROUTE}/akademie`,
    /** Einzelner Lehrgang/Kurs – :kursId z. B. lg-wels-2026 */
    kurs: `${K2_YOGA_ROUTE}/kurs/:kursId`,
  },
  /** K2 Markt – von Beginn an eigenständiges Projekt definiert (wie K2 Familie), nicht Teil von K2 Galerie. Datenquelle: ök2 (mök2, Muster). Homepage = Arbeitsoberfläche; netzfähig wie ök2 und K2 Familie. */
  'k2-markt': {
    id: 'k2-markt',
    name: 'K2 Markt',
    /** Einstieg = Schicht (Quellen → Erzeugen → Tor). Beim Klick auf K2 Markt sofort diese Maske. */
    home: '/projects/k2-markt',
    mappe: '/projects/k2-markt/mappe',
    tor: '/projects/k2-markt/tor',
    /** Die neue Schicht – funktionierend; home zeigt diese Seite. */
    schicht: '/projects/k2-markt/schicht',
    /** Übersicht mit Kacheln (Mappe, Tor, Studio, mök2, …) – von Schicht aus verlinkt */
    uebersicht: '/projects/k2-markt/uebersicht',
  },
  vk2: {
    id: 'vk2',
    name: 'VK2 Vereinsplattform',
    home: '/projects/vk2',
    galerie: '/projects/vk2/galerie',
    galerieVorschau: '/projects/vk2/galerie-vorschau',
    mitgliedLogin: '/vk2-login',
    katalog: '/projects/vk2/katalog',
    kunden: '/projects/vk2/kunden',
    /** Vollversion = Admin-Zugang für Verein; leitet auf Admin mit context=vk2 */
    vollversion: '/projects/vk2/vollversion',
    // Rest: für TypeScript-Kompatibilität (getProjectRoutes); VK2 nutzt nur galerie, galerieVorschau, kunden, vollversion
    galerieOeffentlich: '/projects/k2-galerie/galerie-oeffentlich',
    galerieOeffentlichVorschau: '/projects/k2-galerie/galerie-oeffentlich-vorschau',
    shop: '/projects/k2-galerie/shop',
    virtuellerRundgang: '/projects/k2-galerie/virtueller-rundgang',
    controlStudio: '/projects/k2-galerie/control-studio',
    plan: '/projects/k2-galerie/plan',
    mobileConnect: '/projects/k2-galerie/mobile-connect',
    platzanordnung: '/projects/k2-galerie/platzanordnung',
    produktVorschau: '/projects/k2-galerie/produkt-vorschau',
    marketingOek2: '/projects/k2-galerie/marketing-oek2',
    werbefahrplan: '/projects/k2-galerie/werbefahrplan',
    k2Agentur: '/projects/k2-galerie/k2-agentur',
    praesentationsmappe: '/projects/k2-galerie/praesentationsmappe',
    praesentationsmappeVollversion: '/projects/k2-galerie/praesentationsmappe-vollversion',
    /** Promo A4 „Essenz“ – eigenständiger Flyer, nicht in der Präsentationsmappe */
    flyerOek2PromoA4: '/projects/k2-galerie/flyer-oek2-promo-a4',
    prospektGalerieeroeffnung: '/projects/k2-galerie/prospekt-galerieeroeffnung',
    plakatGalerieeroeffnung: '/projects/k2-galerie/plakat-galerieeroeffnung',
    flyerEventBogenNeu: '/projects/k2-galerie/flyer-event-bogen-neu',
    werbeunterlagen: '/projects/k2-galerie/werbeunterlagen',
    promoVideoProduktion: '/projects/k2-galerie/promo-video-produktion',
    promoRunwayPack: '/projects/k2-galerie/promo-runway-pack',
    licences: '/projects/k2-galerie/licences',
    /** E-Mail-Einladung Testpilot – Token in URL, vereinfachter Einstieg */
    pilotEinladung: '/projects/k2-galerie/pilot-einladung',
    lizenzKaufen: '/projects/k2-galerie/lizenz-kaufen',
    empfehlungstool: '/projects/k2-galerie/empfehlungstool',
    verguetung: '/projects/k2-galerie/verguetung',
    vitaMartina: '/projects/k2-galerie/vita/martina',
    vitaGeorg: '/projects/k2-galerie/vita/georg',
    notizen: '/projects/k2-galerie/notizen',
    uebersicht: '/projects/k2-galerie/uebersicht',
    kampagneMarketingStrategie: '/projects/k2-galerie/kampagne-marketing-strategie',
    k2WeltStrategie: '/projects/k2-galerie/k2-welt-strategie',
    k2Markt: '/projects/k2-markt/mappe',
  },
  'k2-familie': {
    id: 'k2-familie',
    name: 'K2 Familie',
    home: '/projects/k2-familie',
    /** Einstieg B – immer vor „Meine Familie“ (C); eigene Inhalte, nicht Flyer-Texte */
    einstieg: '/projects/k2-familie/einstieg',
    /** Dashboard / Stammbaum-Hub (C) – nach Einstieg B */
    meineFamilie: '/projects/k2-familie/meine-familie',
    /** Hub: Zugang, Sicherung, Lizenz, Links Handbuch/Präsentation */
    einstellungen: '/projects/k2-familie/einstellungen',
    /** Inhaber:in: alle Personen mit persönlicher Mitgliedsnummer, Drucken, Versand-Text */
    mitgliederCodes: '/projects/k2-familie/mitglieder-codes',
    /** Inhaber:in: Einladungsbriefe je Familienzweig mit echten Codes (Druck) */
    einladungGeschwisterBriefe: '/projects/k2-familie/einladung-geschwister-briefe',
    /** Marketing/Flyer: kurze Vorstellung, dann CTA zur Familien-App (ohne Galerie-/willkommen) */
    willkommen: K2_FAMILIE_WILLKOMMEN_ROUTE,
    uebersicht: '/projects/k2-familie/uebersicht',
    stammbaum: '/projects/k2-familie/stammbaum',
    grundstruktur: '/projects/k2-familie/grundstruktur',
    personen: '/projects/k2-familie/personen',
    events: '/projects/k2-familie/events',
    kalender: '/projects/k2-familie/kalender',
    geschichte: '/projects/k2-familie/geschichte',
    gedenkort: '/projects/k2-familie/gedenkort',
    handbuch: '/projects/k2-familie/handbuch',
    /** Benutzerhandbuch K2 Familie – public/k2-familie-handbuch/ */
    benutzerHandbuch: '/k2-familie-handbuch',
    /** Entwicklungsdoku-Hub – docs/K2-FAMILIE-*.md gebündelt */
    entwicklungDoku: '/projects/k2-familie/doku',
    /** Eigenständige Präsentationsmappe – public/k2-familie-praesentation/ */
    familiePraesentationsmappe: '/projects/k2-familie/praesentationsmappe',
    /** Kundenmappe – public/k2-familie-praesentation-mappe/ (ohne interne Vertriebstexte) */
    familiePraesentationsmappeKunde: '/projects/k2-familie/praesentationsmappe-kunde',
    /** USP & Marketing-Konzept – analog mök2, eigenständig für K2 Familie */
    familienMarketing: '/projects/k2-familie/marketing',
    sicherung: '/projects/k2-familie/sicherung',
    /** Lizenz erwerben – Stripe (Monat/Jahr) */
    lizenzErwerben: '/projects/k2-familie/lizenz-erwerben',
    /** Monatsabo: Kündigung über Stripe-Kundenlogin */
    lizenzKuendigen: '/projects/k2-familie/lizenz-kuendigen',
    galerie: '/projects/k2-familie',
    galerieOeffentlich: '/projects/k2-galerie/galerie-oeffentlich',
    galerieOeffentlichVorschau: '/projects/k2-galerie/galerie-oeffentlich-vorschau',
    galerieVorschau: '/projects/k2-galerie/galerie-vorschau',
    shop: '/projects/k2-galerie/shop',
    virtuellerRundgang: '/projects/k2-galerie/virtueller-rundgang',
    controlStudio: '/projects/k2-galerie/control-studio',
    plan: '/projects/k2-galerie/plan',
    mobileConnect: '/projects/k2-galerie/mobile-connect',
    platzanordnung: '/projects/k2-galerie/platzanordnung',
    produktVorschau: '/projects/k2-galerie/produkt-vorschau',
    marketingOek2: '/projects/k2-galerie/marketing-oek2',
    werbefahrplan: '/projects/k2-galerie/werbefahrplan',
    k2Agentur: '/projects/k2-galerie/k2-agentur',
    praesentationsmappe: '/projects/k2-galerie/praesentationsmappe',
    praesentationsmappeVollversion: '/projects/k2-galerie/praesentationsmappe-vollversion',
    /** Promo A4 „Essenz“ – eigenständiger Flyer, nicht in der Präsentationsmappe */
    flyerOek2PromoA4: '/projects/k2-galerie/flyer-oek2-promo-a4',
    prospektGalerieeroeffnung: '/projects/k2-galerie/prospekt-galerieeroeffnung',
    plakatGalerieeroeffnung: '/projects/k2-galerie/plakat-galerieeroeffnung',
    flyerEventBogenNeu: '/projects/k2-galerie/flyer-event-bogen-neu',
    pilotStart: '/projects/k2-galerie/pilot-start',
    softwareentwicklung: '/projects/k2-galerie/softwareentwicklung',
    werbeunterlagen: '/projects/k2-galerie/werbeunterlagen',
    promoVideoProduktion: '/projects/k2-galerie/promo-video-produktion',
    promoRunwayPack: '/projects/k2-galerie/promo-runway-pack',
    licences: '/projects/k2-galerie/licences',
    /** E-Mail-Einladung Testpilot – Token in URL, vereinfachter Einstieg */
    pilotEinladung: '/projects/k2-galerie/pilot-einladung',
    lizenzKaufen: '/projects/k2-galerie/lizenz-kaufen',
    empfehlungstool: '/projects/k2-galerie/empfehlungstool',
    verguetung: '/projects/k2-galerie/verguetung',
    vitaMartina: '/projects/k2-galerie/vita/martina',
    vitaGeorg: '/projects/k2-galerie/vita/georg',
    notizen: '/projects/k2-galerie/notizen',
    kunden: '/projects/k2-galerie/kunden',
    kampagneMarketingStrategie: '/projects/k2-galerie/kampagne-marketing-strategie',
    k2WeltStrategie: '/projects/k2-galerie/k2-welt-strategie',
    k2Markt: '/projects/k2-markt/mappe',
    k2MarktOberflaeche: '/projects/k2-markt',
    k2MarktTor: '/projects/k2-markt/tor',
  },
} as const

/** Kontext für Flyer-Event-Bogen: ein Weg – Master A5 + Ableitungen nur aus demselben Muster. */
export type FlyerEventBogenTenantContext = 'k2' | 'oeffentlich' | 'vk2'

/**
 * Einheitliche URL zum Event-Flyer (Master A5 auf einer A4-Übersicht, Variant 2) und zu Ableitungen A3/A6/Karte.
 * Nicht mit mök2-Werbetexten mischen – Inhalte kommen aus Muster-Galerie / Event / Stammdaten je Kontext.
 */
export function flyerEventBogenUrl(params: {
  mode?: 'a3' | 'a6' | 'card'
  tenant?: FlyerEventBogenTenantContext
  tenantId?: string
  /** Aus Admin/Marketing: gleiches Event wie auf der Karte (sonst nur Eröffnungs-Heuristik). */
  eventId?: string | number | null | undefined
  /**
   * Von Galerie „Aktuelles“ (öffentlich): bleibt in URL für A3/A6/Karte; Flyer-Seite nutzt ihn für
   * „Zurück zur Galerie“ statt Werbeunterlagen, und bei blockiertem Pop-up: gleicher Tab.
   */
  fromPublicGalerie?: boolean
  /**
   * Aus Admin (Eventplan, Öffentlichkeitsarbeit): A3/A6/Karte = dieselbe schlanke Ableitungs-Vorschau
   * wie von der Galerie (ohne Flyer-Master-Werkzeugleiste). Kein k2PlakatEmbed (nur Galerie-iframe).
   */
  fromAdminDerivation?: boolean
  /**
   * Lizenz-Homepage / öffentlicher Link: nur Master A5 (Vorder- und Rückseite), keine Bearbeiten-Leiste
   * und keine Hotspots (read-only). Nicht mit k2PlakatEmbed koppeln – eigener Tab.
   */
  publicMasterView?: boolean
}): string {
  const base = PROJECT_ROUTES['k2-galerie'].flyerEventBogenNeu
  const q = new URLSearchParams()
  const t = params.tenant ?? 'k2'
  const dynamicTenantId = String(params.tenantId || '').trim().toLowerCase()
  if (t === 'oeffentlich') q.set('context', 'oeffentlich')
  else if (t === 'vk2') q.set('context', 'vk2')
  else q.set('context', 'k2')
  if (dynamicTenantId) q.set('tenantId', dynamicTenantId)
  q.set('layout', 'variant2')
  if (params.mode) q.set('mode', params.mode)
  const eid = params.eventId != null ? String(params.eventId).trim() : ''
  if (eid) q.set('eventId', eid)
  if (params.publicMasterView) {
    q.set('view', 'publicMaster')
  }
  if (params.fromPublicGalerie) {
    q.set('from', 'publicGalerie')
    /** Gleiche Origin im iframe (Galerie-Overlay): main.tsx lädt sonst nur den Vorschau-Hinweis. */
    q.set('k2PlakatEmbed', '1')
  } else if (params.fromAdminDerivation && params.mode) {
    q.set('from', 'adminFlyerDerivation')
  }
  return `${base}?${q.toString()}`
}

/**
 * **Eingangstor** für neue User / Fremde (Georg): immer **`/entdecken`** (EntdeckenPage –
 * Hero mit Werbelinie, „Jetzt entdecken“, Tor-Bild, 3-Fragen-Flow → ök2-Demo).
 * Technisch: **Basis-URL** ohne Pfad (`/`) leitet auf `ENTDECKEN_ROUTE` (gleiche Seite).
 * In fremden Galerien nur sanfter Hinweis über **kgm solution** (Link); Ziel = diese Route, nicht direkt `galerie-oeffentlich`.
 */
export const OEK2_NEUER_BESUCHER_EINSTIEG_ROUTE = ENTDECKEN_ROUTE

export type ProjectId = keyof typeof PROJECT_ROUTES

/**
 * Helper: Gibt die Routen für ein Projekt zurück
 */
export function getProjectRoutes(projectId: ProjectId) {
  return PROJECT_ROUTES[projectId]
}

/**
 * Helper: Gibt alle Projekt-IDs zurück
 */
export function getAllProjectIds(): ProjectId[] {
  return Object.keys(PROJECT_ROUTES) as ProjectId[]
}

/**
 * Navigation-Labels für Breadcrumbs/Back-Links
 */
export const NAV_LABELS = {
  platform: 'Plattform',
  projects: 'Projekte',
  projectStart: 'Projekt-Start',
  back: '← Zurück',
} as const
