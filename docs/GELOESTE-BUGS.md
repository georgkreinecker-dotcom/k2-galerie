# Gelöste Bugs – Nachschlagewerk für AI (PFLICHT lesen bei Session-Start)

> **Automatische Tests:** `npm run test` (oder `npm test`) – läuft 21 Tests.
> **Tests laufen bei jedem Build automatisch** (in `npm run build` integriert).
> Test-Dateien: `src/tests/datentrennung.test.ts`, `kundendaten-schutz.test.ts`, `bild-upload.test.ts`

**Zweck:** Damit kein Bug zweimal auftaucht. Vor jeder Änderung an betroffenen Stellen: hier nachschauen.

**Einbindung in Qualitätsprozess:** Diese Liste ist Teil des Fehleranalyseprotokolls. Bei jeder Fehlermeldung von Georg prüft die KI zuerst hier (und ggf. CRASH-BEREITS-GEPRUEFT.md), ob gleicher oder ähnlicher Fehler schon vorkam. Siehe **docs/FEHLERANALYSEPROTOKOLL.md** (Abschnitt „Vergangene Fehler – Quellen“) und **.cursor/rules/qualitaet-bei-fehlermeldung.mdc**.

---

## BUG-048 · Antonio-Menüführung am Handy holprig (gelöst 31.12.26)

**Symptom:** Georg: „die menüführung ab handy ist noch sehr holprig“.

**Ursache:** Die Speisekarte zeigte 21 Bereiche als umbrechende Knöpfe. Im Alltag lagen die Reiter in zwei Spalten, Drucksorten allein darunter. Auf dem Handy war das eine Wand aus Knöpfen.

**Lösung:** Eine Wischzeile mit kurzen Namen (`AntonioKarteSprung`). Alltag: fünf Reiter in einer Zeile, Beschreibungen nur am großen Schirm. Test in `ristoranteAntonio.test.ts`.

**Status:** ✅ Lokal behoben 31.12.26. Noch nicht auf Vercel, bis Commit und Push.

---

## BUG-047 · Antonio-Alltag am Handy zu weit oben (gelöst 31.12.26)

**Symptom:** Georg: Die Seite am Handy sitzt zu weit oben, die oberen Menüpunkte sind nicht erreichbar.

**Ursache:** Die iPhone-App legt den Inhalt unter die Statusleiste. Der Alltag-Kopf hatte keinen Abstand nach oben. Die Menüpunkte lagen darunter und rutschten beim Scrollen weg.

**Lösung:** Abstand zur Statusleiste. Kopf mit Speichern und Menü bleibt oben. Beim Öffnen startet die Seite oben.

**Status:** ✅ Lokal behoben 31.12.26. Noch nicht auf Vercel, bis Commit und Push.

---

## BUG-046 · Vercel-Diagnose immer rot: gallery-data HTTP 500 (gelöst 31.12.26)

**Symptom:** Georg sah in der APf immer die rote Meldung „Nicht aktuell: Push fehlt“ und die Vercel-Diagnose: `api/gallery-data` HTTP 500, `write-gallery-data (POST)` nicht erreichbar bzw. 500. `build-info` und `gallery-data.json` waren grün.

**Ursache:** Nach dem Zusammenlegen auf 7 Hobby-Functions lud Vercel `api/gallery.js` und `api/_lib/dispatch.js` als CommonJS. `dispatch.js` nutzte `import.meta.url`. Log: `Cannot use 'import.meta' outside a module`. Die Function stürzte vor dem Handler ab. `visit-and-build.js` (CommonJS) und `antonio-stand.js` (gebündelt) liefen weiter.

**Lösung:** Sammel-Einstiege `gallery.js`, `misc.js`, `pilot.js`, `stripe.js`, `upload.js` und `dispatch.js` sind CommonJS ohne `import.meta`. Handler werden mit festem `import()`/`require()`-Pfad geladen, damit Vercel die Dateien mitpackt. Regression: `src/tests/vercelHobbyFunctions.test.ts`.

**Status:** ✅ Live 31.12.26 09:52: `/api/gallery-data` HTTP 200, Schreiben Dry-Run HTTP 200.

---

## BUG-045 · Lizenznehmer-Stammdaten/Sparte fielen nach Galerie-Rückkehr zurück (gelöst 07.05.26)

**Symptom:** Ein Lizenznehmer änderte Stammdaten und wählte z. B. **Handwerk**, aber nach **Galerie ansehen → Galerie bearbeiten** standen Stammdaten bzw. Sparte wieder auf Start-/Kunst-Werten. Eine leere Lizenznehmer-Galerie zeigte außerdem keine Muster-Erstgalerie.

**Ursache:** Der dynamische Mandanten-Lader hing noch am URL-Parameter `focusDirection`. Wenn die URL wechselte, wurde der Mandant erneut geladen und die Stammdaten wurden kurz auf Startwerte gesetzt. Außerdem war der Speicherweg nicht hart genug gegen falsche Ziele abgesichert.

**Lösung:** Dynamische Mandanten laden nur noch bei Mandantenwechsel, nicht bei bloßem URL-Spartenwechsel. Gespeicherte Blob-Sparte hat Vorrang vor altem URL-Wert. Beim Stammdaten-Speichern wird ein vollständiger aktueller Snapshot (`martina`, `georg`, `gallery`, `pageTexts`) in den eigenen Mandanten-Blob geschrieben; Ziele `k2`, `oeffentlich`, `vk2` und ungültige IDs werden vor dem Schreiben geblockt. Die öffentliche Lizenznehmer-Galerie nutzt bei leerem Blob jetzt `MUSTER_ARTWORKS` als Muster-Erstgalerie statt „Noch keine Inhalte“. Dieselbe Fehlerklasse ist zusätzlich für **VK2** und **K2 Familie** abgesichert: `saveVk2Stammdaten` bewahrt bestehende Vereinsdaten, Mitglieder und Vereins-Sparte vor leerem/Kunst-Rückfall; `familieStorage` blockt ungültige Familien-Tenants und erhält lokale Familien-Stammdaten bei leerem UI-/Server-Rückfall.

**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx`, `src/pages/GalerieTenantPage.tsx`, `src/utils/stammdatenStorage.ts`, `src/utils/familieStorage.ts`, `src/utils/familieSupabaseClient.ts`, `src/tests/dynamicTenantAdminIsolation.test.ts`, `src/tests/kundendaten-schutz.test.ts`, `src/tests/familieTenantId.test.ts`.

**Status:** ✅ Behoben und per Regressionstest abgesichert (07.05.26).

---

## BUG-044 · Lizenznehmer-Stammdaten/Sparte fielen auf K2 zurück (gelöst 07.05.26)

**Symptom:** Im dynamischen Lizenznehmer-Admin (`/admin?tenantId=galerie-*`) erschienen weiterhin K2-Stammdaten als Muster. Die in der Anmeldung gewählte oder in den Stammdaten geänderte Sparte fiel wieder zurück und ließ sich nicht zuverlässig speichern.

**Ursache:** Zwei K2-Rückfälle waren noch offen: (1) die ersten Stammdaten-States für dynamische Mandanten fielen vor dem API-Laden auf K2-Defaults zurück; (2) `saveStammdaten` und `saveAllForVorschau` behandelten `!oeffentlich && !vk2` weiter als K2 und schrieben damit Lizenznehmer-Stammdaten in `k2-stammdaten-*` bzw. nicht in den Mandanten-Blob.

**Lösung:** Dynamische Mandanten starten jetzt sofort mit leeren Lizenznehmer-Stammdaten. Eingehende K2-Altwerte werden beim Laden sanitisiert. `Stammdaten speichern`, `Speichern`, `Galerie ansehen` und `Veröffentlichen` schreiben bei `tenant.dynamicTenantId` in den eigenen Mandanten-Blob (`tenantId: galerie-*`) und nie in K2-localStorage. Die Galerie-Links nutzen die aktuell gewählte Sparte aus dem State.

**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx`, `src/tests/dynamicTenantAdminIsolation.test.ts`.

**Status:** ✅ Behoben (07.05.26).

---

## BUG-043 · VK2 Lizenz-Erfolg zeigte Galerie/ök2-Zugänge statt VK2 (gelöst 07.05.26)

**Symptom:** Nach VK2-Anmeldung erschienen auf der Erfolgsseite normale Galerie-Zugänge (`/g/galerie-*`, `/admin?tenantId=…`) statt VK2. Georg meldete: „bei vk2 haben wir das gleiche problem wie bei k2 familie gestern“.

**Ursache:** Die Lizenzkette kannte nur zwei Produktlinien: `k2_galerie` und `k2_familie`. Der VK2-Checkout schickte kein `productLine: 'vk2'`; dadurch bauten Webhook/API und Erfolgsseite automatisch Galerie-Links.

**Lösung:** VK2 ist jetzt eigene Produktlinie in der Lizenz-Erfolg-Kette. Checkout aus dem VK2-Admin sendet `productLine: 'vk2'`; Webhook/API liefern `projects/vk2/galerie` und `admin?context=vk2`; Erfolgsseite zeigt VK2-Texte. Regression in `stripeLicenceContract.test.ts`.

**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx`, `api/createCheckoutShared.js`, `api/create-checkout.js`, `api/stripeWebhookLicenceShared.js`, `api/get-licence-by-session.js`, `api/lizenzProductLineShared.js`, `src/utils/lizenzErfolgCopy.ts`, `src/pages/LizenzErfolgPage.tsx`, `src/tests/stripeLicenceContract.test.ts`.

**Status:** ✅ Behoben (07.05.26).

**Nachfix 07.05.26 – dynamischer Lizenznehmer-Admin zeigte K2-Werke:** Nach einem Galerie-Lizenzkauf führte `/admin?tenantId=galerie-*` zwar in den Mandanten-Admin, aber der Admin lud daneben lokale `k2-artworks`, K2-Design und K2-Texte als Fallback. Ergebnis: echte K2-Galerie-Werke im Lizenznehmer-Admin. **Fix:** Bei `tenant.dynamicTenantId` liest der Admin keine lokalen K2-Keys mehr, startet keinen Auto-Save und lädt nur API-Daten des konkreten Mandanten. Regression: `dynamicTenantAdminIsolation.test.ts`.

**Nachfix 07.05.26 – Galerie ansehen + Sparte im Lizenznehmer-Admin:** Der dynamische Admin zeigte oben zwar die Mandanten-ID, aber **„Galerie ansehen“** führte weiter auf die echte K2-Galerie (`/galerie`). Außerdem startete der neue Mandant mit K2-Stammdaten-Defaults und ohne die beim Lizenzkauf gewählte Sparte. **Fix:** Interne Admin-Links für dynamische Mandanten führen jetzt auf `/g/<tenantId>?focusDirection=…`; neue Mandanten starten mit leeren Stammdaten und Sparten-Auswahl; Checkout/Webhook/API tragen `focusDirection` durch. Regression: `stripeLicenceContract.test.ts` + `dynamicTenantAdminIsolation.test.ts`.

**Nachfix 07.05.26 – Design-Vorschau im Lizenznehmer-Admin zeigte K2-Texte:** Der Einstieg war richtig (`/admin?tenantId=…`), aber im Tab **Galerie gestalten → Ansehen** kamen weiter „K2 Galerie“, „Kunst & Keramik – Martina und Georg Kreinecker“ und der K2-Willkommenstext. **Ursache:** Die interne Design-Vorschau nutzte bei dynamischen Mandanten `defaultPageTexts`; diese Defaults sind K2. **Fix:** Dynamische Mandanten bekommen eigene Start-Seitentexte (`Meine Galerie`, gewählte Sparte, spartenbezogener Willkommenstext); alte K2-Defaults aus Mandanten-Blobs werden beim Anzeigen ersetzt. Regression: `dynamicTenantAdminIsolation.test.ts`.

**Nachfix 07.05.26 – Sparten zeigten immer Kunst-Kategorien:** Im Lizenznehmer-Admin war der Typ z. B. „Handwerk & Manufaktur“, aber die Kategorien waren weiter Bilder/Keramik/Grafik/Skulptur/Sonstiges. **Ursache:** Der Kategorien-Pfad prüfte noch nur `tenant.isOeffentlich`; Lizenznehmer fielen dadurch auf `ARTWORK_CATEGORIES` zurück. **Fix:** Kategorie-Dropdown, Preview-Fallback und Reset nutzen `isFocusDirectionTenant` und damit `getCategoriesForDirection`. Regression: `dynamicTenantAdminIsolation.test.ts`.

---

## BUG-042 · Echtheitszertifikat zeigte für jedes Werk nur Martina (Künstler:in falsch, Keramik/Georg) (gelöst 22.03.26)

**Symptom:** Auf dem gedruckten Echtheitszertifikat stand bei Werken, die eigentlich Georg (z. B. Keramik K2-K-…) zugeordnet sind, fälschlich „Martina“ – Datenverwechslung, von Georg zufällig entdeckt; besonders inakzeptabel wenn ök2-Demo dasselbe Muster abbilden müsste.

**Ursache:** **ZertifikatTab.tsx** setzte `artistName` einmalig aus **`loadStammdaten(..., 'martina')`** und nutzte diesen String für **jedes** Werk – unabhängig von Kategorie, Nummer (`K2-K-` vs. `K2-M-`) und der bereits existierenden Logik in **Werkkatalog/Statistik** (`resolveArtistLabelForGalerieStatistik`).

**Lösung:** Pro Werk: **`resolveArtistLabelForGalerieStatistik(artwork, readKuenstlerFallbackGalerieKarten(isOeffentlich, isVk2))`** – derselbe Standard wie Werkkatalog. VK2: `artwork.artist`. Eintrag in **ein-standard-problem.mdc** (Tabelle). Text auf dem Zertifikat neutral („entspricht den vorstehenden Angaben“).

**Betroffene Dateien:** components/tabs/ZertifikatTab.tsx, .cursor/rules/ein-standard-problem.mdc.

**Status:** ✅ Behoben (22.03.26).

---

## BUG-041 · Event-Zeiten (startTime, endTime, dailyTimes) gingen beim „Aktuellen Stand holen“ verloren (gelöst 18.03.26)

**Symptom:** Nutzer: „wieso veränderst du die zeiten im event immer wieder“ – die im Admin eingetragenen Uhrzeiten (startTime, endTime, tägliche Zeiten) verschwanden oder wurden zurückgesetzt.

**Ursache:** Beim „Aktuellen Stand holen“ (GaleriePage handleRefresh/loadData, Admin handleLoadFromServer) wurden die Events **komplett** durch die Server-Daten ersetzt. Enthielt die gallery-data.json (z. B. älterer Stand oder ein Publish ohne Zeiten) keine startTime/endTime/dailyTimes, überschrieb der Ladevorgang die lokalen Zeiten mit leeren Werten.

**Lösung:** Neue Funktion **mergeEventTimesFromLocal(serverEvents, localEvents)** in eventsStorage.ts: Für jedes Server-Event mit gleicher id wird geprüft, ob das lokale Event Zeiten hat und das Server-Event nicht. Wenn ja, werden startTime, endTime und dailyTimes vom lokalen Event in das zu speichernde Event übernommen. Angewendet in: (1) GaleriePage beim handleRefresh und loadData (beide Stellen), (2) ScreenshotExportAdmin beim Setzen von Events aus Server-Daten (dynamisches Tenant-Laden und „Aktuellen Stand holen“). So gehen Zeiten beim Laden vom Server nicht mehr verloren.

**Betroffene Dateien:** src/utils/eventsStorage.ts (mergeEventTimesFromLocal), src/pages/GaleriePage.tsx, components/ScreenshotExportAdmin.tsx.

**Status:** ✅ Behoben (18.03.26).

---

## BUG-040 · Dokumente/Events/Design beim „Laden vom Server“ überschrieben → Öffentlichkeitsarbeit, Newsletter, Design weg (gelöst 17.03.26)

**Symptom:** Nach „Aktuellen Stand holen“ / Laden vom Server waren K2-Dokumente (Öffentlichkeitsarbeit, Newsletter) und Design/Farben wieder alt oder weg – obwohl sie lokal gespeichert und mehrfach genutzt worden waren.

**Ursache:** Beim Laden vom Server (handleRefresh, loadData in GaleriePage) wurden **Dokumente** und **Events** überschrieben, sobald der Server irgendwelche Daten lieferte (`data.documents.length > 0 || !localHasDocs`). Hatte der Server einen **älteren** Stand (z. B. weil Veröffentlichen fehlgeschlagen war), ersetzte die App die **neuere** lokale Liste durch die ältere → Datenverlust. Design wurde bei leerem/fehlendem Server-Design ebenfalls überschrieben (bereits mit hasMeaningfulDesign abgesichert).

**Lösung:** (1) **Dokumente/Events (K2):** Nur überschreiben, wenn der Server **mindestens so viele** Einträge hat wie lokal (`data.documents.length >= localDocs.length` bzw. `data.events.length >= localEvents.length`). Sonst lokale Daten behalten und in der Konsole warnen. (2) **Design:** Bereits zuvor: Nur bei `hasMeaningfulDesign(data.designSettings)` überschreiben.

**Betroffene Dateien:** src/pages/GaleriePage.tsx (handleRefresh und loadData – beide Stellen für events/documents).

**Regel:** Beim „Laden vom Server“ niemals lokale Listen (Dokumente, Events) durch **weniger** Server-Daten ersetzen – sonst stiller Datenverlust.

**Status:** ✅ Behoben (17.03.26).

---

## BUG-039 · K2-Galerie zeigte VK2-Inhalte – Ursache: Auto-Save schrieb bei VK2-Kontext in K2-Keys (gelöst 15.03.26)

**Symptom:** Auf der K2-Galerie-Seite waren „oberer Text und Bild“, Impressum und „Aktuelles aus Eventplanung“ falsch bzw. von VK2 (Verein). Korrekt waren bereits „Die Kunstschaffenden“, „In die Galerie“, „Virtueller Rundgang“.

**Ursache (Datenquelle):** Galerie-Daten kommen aus genau zwei Quellen: (1) Stammdaten (k2-stammdaten-galerie etc.), (2) Galerie gestalten / Texte (k2-page-content-galerie, k2-page-texts). Der Fehler lag **nicht** an der Anzeige, sondern am **Schreiben**: **Auto-Save** (autoSave.ts) schreibt immer in **K2-Keys** (k2-page-texts, k2-stammdaten-*, k2-events, …). Der Admin startete Auto-Save aber auch bei **VK2-Kontext** (`!tenant.isOeffentlich` reichte – VK2 ist auch nicht oeffentlich). Dadurch wurde alle 5 Sekunden der aktuelle **VK2-State** (VK2-Texte, VK2-Stammdaten) in die **K2-Keys** geschrieben → K2-Galerie zeigte VK2-Inhalte.

**Lösung (an der Quelle):** Auto-Save nur starten, wenn Kontext **K2** ist. In ScreenshotExportAdmin: `startAutoSave` und `setupBeforeUnloadSave` nur aufrufen, wenn `!tenant.isOeffentlich && !tenant.isVk2`. Dependency-Array des Effects um `tenant.tenantId`, `tenant.isOeffentlich`, `tenant.isVk2` ergänzt, damit bei Kontextwechsel Auto-Save gestoppt/neu gestartet wird.

**Zusätzlich (zweite Verteidigungslinie für bereits verunreinigte Daten):** Bereinigung beim Lesen bleibt erhalten (pageContentGalerie K2 von VK2-Text/Bild, pageTexts heroTitle, GaleriePage Event-Überschrift), damit einmal korrupte Keys beim nächsten Laden bereinigt werden.

**Zusätzliche Fixes (16.03.26, Problem bestand weiter):** (1) **TenantContext:** `?context=` wird **case-insensitive** ausgewertet (`VK2`/`vk2`, `Oeffentlich`/`oeffentlich`). Vorher: `?context=VK2` fiel auf getTenantFromStorage() → evtl. tenantId = 'k2' → Auto-Save lief trotz VK2-URL. (2) **Zweite Absicherung im Admin:** Auto-Save startet nur, wenn **weder** tenant.isOeffentlich/isVk2 **noch** die URL `context=oeffentlich` oder `context=vk2` enthält (location.search, case-insensitive). So wird auch bei falschem tenant nie in K2 geschrieben, wenn die URL klar VK2/ök2 anzeigt.

**Betroffene Dateien:** components/ScreenshotExportAdmin.tsx (Auto-Save nur bei K2 + URL-Check), src/context/TenantContext.tsx (deriveTenantId + syncStorageFromUrl case-insensitive), src/utils/autoSave.ts (unverändert).

**Status:** ✅ Behoben (15.03.26, Absicherung verschärft 16.03.26).

---

## BUG-038 · K2 Galerie-Startseite zeigte VK2-Texte (Datenvermischung, gelöst 16.03.26)

**Symptom:** Auf der K2 Galerie Startseite (Kunst & Keramik) erschienen Vereins-Inhalte: „Kunstverein“, „Die Mitglieder unseres Vereins“, „VEREINSTERMINE & EVENTS“, „Vereinsräume“ (rechte Tür). Datenvermischung = eisernes No-Go.

**Ursache:** (1) localStorage `k2-page-texts` (K2) konnte durch Kontext-Wechsel mit VK2-Texten verunreinigt sein. (2) In GaleriePage wurden für K2/ök2 keine defensiven Overrides genutzt – einmal gespeicherte VK2-Texte wurden angezeigt.

**Lösung:** (1) **pageTexts.ts:** Beim Lesen von K2 (tenantId undefined) VK2-Marker in saved.galerie erkennen (Kunstverein, Vereinsräume, Mitglieder unseres Vereins, Vereinstermine & Events, Unsere Mitglieder) und mit K2-Defaults überschreiben + zurück in localStorage schreiben. (2) **GaleriePage.tsx:** Bei !vk2 niemals VK2-Texte anzeigen: welcomeSubtext „Kunstverein“ → tenantConfig.tagline; welcomeIntroText mit „Mitglieder unseres Vereins“ → K2-Intro; eventSectionHeading „Vereinstermine & Events“ → „Aktuelles aus den Eventplanungen“; virtualTourButtonText „Vereinsräume“ → „Virtueller Rundgang“.

**Betroffene Dateien:** src/config/pageTexts.ts (K2-Bereinigung in getPageTexts), src/pages/GaleriePage.tsx (Anzeige-Overrides bei !vk2).

**Status:** ✅ Behoben (16.03.26).

---

## BUG-037 · Design-Fehler Sync: Lokal überschrieb Server beim „Vom Server laden“ (gelöst 13.03.26)

**Symptom:** Nach „An Server senden“ (vom iPad) und „Aktuellen Stand holen“ (Mac/Handy) waren Daten und Fotos nicht zu 100 % gleich – lokale Versionen konnten den gerade gesendeten Server-Stand wieder überschreiben. Viele Stunden Frust.

**Ursache:** Merge-Logik bei „Vom Server laden“ ließ **Lokal den Server überschreiben**: „Mobile gewinnt“ (createdOnMobile) und „neueres updatedAt gewinnt“. Die **richtige Grundregel von Anbeginn** hätte sein müssen: Nach explizitem „An Server senden“ ist der Server beim Abholen die **einzige Wahrheit** – ein vorhandenes Server-Werk darf nie durch die lokale Version ersetzt werden.

**Lösung:** Option **serverAsSoleTruth: true** in mergeServerWithLocal (syncMerge.ts). Wenn gesetzt: Vorhandenes Server-Werk wird nie durch Lokal ersetzt. Alle Lade-Pfade (GaleriePage handleRefresh/loadData, Admin „Aktuellen Stand holen“, Supabase loadArtworksFromSupabase) übergeben diese Option. Doku: docs/LEHRE-DESIGN-FEHLER-SERVER-WAHRHEIT.md (Lehre: Bei Sync/authoritative source **zuerst** Grundregel klären, dann bauen – damit so etwas nie wieder passiert, auch bei anderen Problemen).

**Betroffene Dateien:** src/utils/syncMerge.ts, GaleriePage.tsx, ScreenshotExportAdmin.tsx, supabaseClient.ts; docs/PROZESS-VEROEFFENTLICHEN-LADEN.md, .cursor/rules/prozesssicherheit-veroeffentlichen-laden.mdc.

**Status:** ✅ Behoben (13.03.26).

---

## BUG-036 · ök2 Admin: M1/G1 blaues Fragezeichen (404), nur K1 mit Bild (gelöst 13.03.26)

**Symptom:** In „Werke verwalten“ (ök2/Admin) zeigen M1 und G1 ein blaues Fragezeichen (fehlgeschlagenes Bild), nur K1 (Keramik) zeigt ein Bild.

**Ursache:** Für alle Werke mit Nummer (inkl. M1, G1) wurde der **Vercel-Static-Fallback** gesetzt: `https://k2-galerie.vercel.app/img/k2/werk-M1.jpg` bzw. `werk-G1.jpg`. Diese Dateien existieren nicht → 404 → Browser zeigt Broken-Image (Fragezeichen). K1 zeigte ein Bild, weil es z. B. bereits imageUrl (SVG/Unsplash) aus den Musterdaten hatte oder der Fallback aus anderem Grund nicht griff.

**Lösung:** Für **ök2-Musterwerke** (M1, K1, G1, S1, O1, id muster-*) **keinen** Vercel-Fallback setzen. Dann bleibt `rawSrc` leer → `isPlaceholder` true → `getOek2DefaultArtworkImage(artwork.category)` wird genutzt (Unsplash/SVG pro Kategorie).

**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx` (Werkkarten-Liste: isOek2MusterNummer, Vercel-Fallback nur wenn nicht tenant.isOeffentlich + Musterwerk).

**Status:** ✅ Behoben (13.03.26).

---

## BUG-035 · ök2 Werke verwalten: Alle Musterwerke zeigen dasselbe Bild (Vase) (gelöst 13.03.26)

**Symptom:** In „Werke verwalten“ (ök2/Admin) zeigen alle vier Karten (M1, K1, G1, S1) dasselbe Bild (z. B. Vase) statt je Kategorie ein eigenes (Malerei, Keramik, Grafik, Skulptur).

**Ursache:** (1) **prepareArtworksForStorage:** Externe URLs (Unsplash bei Musterwerken) wurden nicht als imageRef gespeichert; stattdessen wurde IndexedDB durchsucht. (2) **getArtworkImageRefVariants** für M1, K1, G1, S1 liefert alle die Ziffer „1“ → gleiche Varianten (z. B. k2-img-1). Ein in der IndexedDB unter k2-img-1 liegendes Bild wurde allen vier Werken zugeordnet.

**Lösung:** (1) Externe URL (http/https) in prepareArtworksForStorage als imageRef speichern, keine IndexedDB-Suche. (2) In resolveArtworkImages: Musterwerke (M1, K1, G1, S1, O1, muster-*) weder per imageRef noch per Varianten aus IndexedDB befüllen – Bild bleibt leer, UI nutzt getOek2DefaultArtworkImage(category). (3) Hilfsfunktion isOek2MusterArtwork in artworkImageStore.

**Betroffene Dateien:** `src/utils/artworkImageStore.ts` (prepareArtworksForStorage, resolveArtworkImages, isOek2MusterArtwork).

**Status:** ✅ Behoben (13.03.26).

---

## BUG-033 · Admin iframe: Bilder verschwinden / nur in Bearbeiten sichtbar (gelöst 12.03.26)

**Symptom:** (1) Beim Speichern eines Werks verschwindet das Bild eines anderen. (2) „Bilder unter Nr. 30“ weg oder Liste zeigt „Kein Bild“, beim Klick auf Bearbeiten erscheint das Bild. (Wiederholung der Fehlerklasse „Admin: Bild bei Werk A verschwindet beim Speichern von Werk B“.)

**Ursachen:** (1) **iframe Strip:** data:-URLs werden in iframe gestrippt → State hat imageUrl: ''; beim nächsten setState war prev auch gestrippt → kein Bild. (2) **Liste verwarf blob:-URLs:** In der Werkkarten-Liste wurde `rawSrc.startsWith('blob:') → rawSrc = ''` gesetzt → Liste zeigte Platzhalter, Bearbeiten-Modal zeigte dasselbe Objekt mit blob → Bild nur dort sichtbar. (3) data:→blob-Conversion nur im Save-Pfad → Initial-Load und artworks-updated strippten weiter.

**Lösung:** (1) **convertDataUrlsToBlobUrlsInList** in iframe überall: Initial-Load, artworks-updated, nach Speichern (patchedWithRefs + againWithRefs). (2) **Liste:** blob:-URLs nicht mehr verwerfen (Zeile entfernt); onError zeigt bei ungültigem Blob nach Reload Platzhalter. (3) Doku: ANALYSE-ADMIN-BILD-VERSCHWINDET-BEI-SPEICHERN.md Abschnitt 10.

**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx` (convertDataUrlsToBlobUrlsInList, setAllArtworksSafe-Aufrufer, Liste rawSrc/blob).

**Status:** ✅ Behoben (12.03.26). Georg: „Hurra gelöst.“

---

## BUG-034 · Link zu Projekt-Unterseite öffnet nur APf (Wiederholung 10×, 12.03.26)

**Symptom:** Klick auf z. B. „Vollversion“ (Präsentationsmappe) oder andere Projekt-Unterseiten-Links – es öffnet sich die APf (Projekt-Startseite/DevView) statt die verlinkte Seite. Georg: „dieser Fehler passiert dir jetzt schon das 10.mal wo bleibt fehleranalyse“.

**Ursachen:** (1) **Route-Reihenfolge:** In React Router v6 gewinnt die erste passende Route. Die Route `/projects/:projectId` (APf) matcht nur zwei Segmente. Unterseiten wie `/projects/k2-galerie/praesentationsmappe-vollversion` (drei Segmente) müssen eine **spezifische** Route haben, die **vor** `/projects/:projectId` steht; sonst fällt die App auf `path="*"` → Redirect zu `/` → APf. (2) **Stiller Redirect:** Bei nicht gematchter Unterseiten-URL wurde still zu `/` umgeleitet → Nutzer sieht nur „APf“ ohne Erklärung. (3) **Deploy:** Wenn die Route im Code ergänzt, aber noch nicht gepusht wurde, kennt Vercel die Route nicht.

**Lösung:** (1) Kommentar in App.tsx: Projekt-Unterseiten-Routen **vor** `/projects/:projectId`; Verweis auf Regel und Analyse-Doku. (2) Catch-all geändert: **NotFoundOrRedirect** – bei URL mit Pfad `/projects/k2-galerie/...` (3+ Segmente), die nicht gematcht wurde, **kein** stiller Redirect, sondern Hinweis „Seite nicht gefunden. Bitte Stand aktualisieren (Commit & Push).“. (3) Fehleranalyse + Regel + Checkliste, damit bei neuer Unterseite und bei „Link öffnet APf“ sofort die richtige Prüfung läuft.

**Betroffene Dateien:** `src/App.tsx` (Route-Reihenfolge, NotFoundOrRedirect), `src/config/navigation.ts` (PROJECT_ROUTES), `components/ScreenshotExportAdmin.tsx` (Links: BASE_APP_URL + path, target="_blank").

**Absicherung:** docs/ANALYSE-LINK-OEFFNET-APF-STATT-UNTERSEITE.md, .cursor/rules/link-projekt-unterseite-nie-apf.mdc (Checkliste bei neuer Unterseite). Bei Meldung „Link öffnet APf“: zuerst diese Doku + Regel lesen.

**Status:** ✅ Behoben (12.03.26). Fehlerklasse im Fehleranalyseprotokoll ergänzt.

---

## BUG-032 · 6 Werke (0030, 0031, 0032, 0033, 0038, K2-M-0018) ohne Bild-URL trotz Fix
**Symptom:** Nach Ref-Varianten-Fix (BUG-031) blieben beim „An Server senden“ weiterhin 6 Werke ohne Bild-URL (70 Werke, 64 mit Bild).
**Ursachen:** (1) **resolveArtworkImages:** Wenn ein Werk **kein imageRef** hat (z. B. nach Merge vom Server ohne Ref), wurde nur Repo-Fallback 1–29 genutzt; für 30–39/K2-M wurde **kein** IndexedDB-Lookup per Nummer-Varianten gemacht → Bild in IndexedDB wurde nie gefunden. (2) **supabaseClient:** Beim Befüllen der Fallback-Map (Supabase) und beim Lookup wurde für K2-K-0030 `digits` aus dem ganzen String genutzt → "20030" statt "0030"/"30" (gleicher Fehler wie BUG-031).
**Lösung:** (1) In **resolveArtworkImages** im else-Zweig (kein imageRef): trotzdem **getArtworkImageRefVariants** + **getArtworkImageByRefVariants** aufrufen; Treffer → imageUrl + foundRef setzen. (2) In **resolveArtworkImageUrlsForExport**, **resolveImageUrlForSupabase** und **fillArtworkImageUrlsFromSupabase**: K2-Muster nutzen (Zifferngruppe k2[2] für 0030/30), nie "20030".
**Betroffene Dateien:** `src/utils/artworkImageStore.ts` (resolveArtworkImages), `src/utils/supabaseClient.ts` (Map-Befüllung + tryMap/getFromMap).
**Status:** ✅ Behoben (12.03.26).

---

## BUG-031 · 5 Bilder (30–33, 38) kommen beim „An Server senden“ nicht mit
**Symptom:** Bilder am iPad drin und gespeichert, aber beim Senden und „Aktuellen Stand holen“ am Mac fehlen sie (30–33, 38).
**Ursache:** **getArtworkImageRefVariants** baut Suchvarianten aus number. Bei number **"K2-K-0030"** ist `digits` = "20030" (alle Ziffern) → Varianten k2-img-0030 und k2-img-30 fehlten. Liegt das Bild unter k2-img-0030 (z. B. nach Merge/Server), fand der Export es nicht.
**Lösung:** Wenn das K2-Muster (K2-X-NNNN) matcht, die Zifferngruppe (0030, 30) explizit als Varianten hinzufügen.
**Betroffene Dateien:** `src/utils/artworkImageStore.ts` (getArtworkImageRefVariants)
**Absicherung:** Test `src/tests/artworkImageStore.test.ts` – schlägt an, wenn K2-K-0030 wieder k2-img-20030 bekommt oder k2-img-0030/30 fehlt. Warn-Kommentar im Code. Bei Änderung an getArtworkImageRefVariants: Test muss grün bleiben.
**Status:** ✅ Behoben (11.03.26).

---

## BUG-030 · Neues Werk: „nicht in Liste gefunden“ – erst zweites Speichern nötig
**Symptom:** Beim Erstellen eines neuen Werks erscheint die Meldung „Werk wurde gespeichert, aber nicht in Liste gefunden“; erst beim **zweiten** Speichern funktioniert es.
**Ursache:** Direkt nach `saveArtworks()` prüft **verifyNewInStorage()** (sofort + 1× nach 100 ms), ob das neue Werk in localStorage steht. Auf Mobile/langsamen Geräten braucht localStorage/IndexedDB nach dem Schreiben einen Moment → Verifikation liest noch die alte Liste.
**Lösung:** Mehrere Retries (bis zu 4×) mit 150 ms Abstand vor dem Alert; Fehlermeldung angepasst: „Bitte einmal erneut auf Speichern tippen – dann erscheint es.“
**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx` (verifyNewInStorage)
**Status:** ✅ Behoben (11.03.26).

---

## BUG-029 · Mac blockiert 0030–0039 trotz neuer Bilder vom iPad
**Symptom:** Georg hatte überall (auch 30–39) neue Bilder eingefügt, am iPad sichtbar und gesendet – am Mac blieben 30–39 schwarz.
**Ursache:** In **preserveLocalImageData**: Wenn **lokal** (Mac) für ein Werk kein Bild hatte (`!localHasImage`), wurde das Merged-Item immer mit `imageUrl: '', imageRef: ''` zurückgegeben – auch wenn der **Server** (vom iPad) eine echte Bild-URL lieferte. So wurden die neuen Fotos für 30–39 auf dem Mac verworfen.
**Lösung:** Nur noch dann auf „kein Bild“ setzen, wenn **sowohl** lokal **als auch** Server keine echte URL haben (`!localHasImage && !serverHasRealUrl`). Hat der Server eine https-URL, wird sie übernommen.
**Betroffene Dateien:** `src/utils/syncMerge.ts` (preserveLocalImageData)
**Status:** ✅ Behoben (11.03.26).

---

## BUG-028 · iPad sendet → Mac/Handy bekommen Gesendetes nicht (seit 2 Tagen)
**Symptom:** „Es geht niemals das weg was am iPad vorhanden ist, und es kommt niemals das an was gesendet wurde.“ Nach „An Server senden“ vom iPad zeigt Mac/Handy nach „Aktuellen Stand holen“ nicht den gerade gesendeten Stand (falsche/fehlende Bilder, alter Stand).
**Ursache:** In **preserveLocalImageData** (syncMerge.ts) galt: Server-URL nur nutzen wenn **lokal keine** echte URL hatte (`useServerUrl = serverHasRealUrl && !localHasRealUrl`). Hatte der Mac von einem früheren Sync schon eine URL, wurde die **vom iPad frisch gesendete** Server-URL verworfen und die alte lokale beibehalten → „was gesendet wurde, kommt nicht an“.
**Lösung:** Wenn der **Server** eine echte Bild-URL (https) hat → **immer** Server-URL nehmen (damit Gesendetes ankommt). Lokales Bild nur behalten, wenn der Server **keine** URL hat. Regel: `imageUrl = serverHasRealUrl ? item.imageUrl : (local.imageUrl ?? item.imageUrl)` (analog imageRef, previewUrl).
**Betroffene Dateien:** `src/utils/syncMerge.ts` (preserveLocalImageData)
**Doku:** PROZESS-VEROEFFENTLICHEN-LADEN.md, BUG-021 (Ergänzung: Server hat Vorrang wenn Server URL hat)
**Status:** ✅ Behoben (11.03.26).

---

## BUG-027 · Brief an Andreas – weiße Seite nach „Wird geladen“
**Symptom:** Brief öffnet kurz, zeigt „Wird geladen …“, dann weißer Bildschirm, Tab hängt.
**Ursache:** Endlosschleife im Markdown-Parser (renderBoldItalic): Rest wie `**` wurde nicht konsumiert → gleiche Iteration endlos. Auslöser z. B. `**→ [Link](…)**` – nach dem Link blieb `**`.
**Lösung:** Beim Abarbeiten von \*\*/\* mindestens 1 Zeichen (bzw. 2 bei `**`) konsumieren; try/catch + Fehlerzustand bei Fetch/Render.
**Betroffene Dateien:** `src/pages/BriefAnAndreasPage.tsx`
**Status:** ✅ Behoben (11.03.26).

---

## BUG-026 · „Vom Server laden“ – nach Erfolgsmeldung/Schließen keine Werke mehr sichtbar
**Symptom:** User klickt „Vom Server laden“ / „Aktuellen Stand holen“, bekommt Meldung „Daten vom Server geladen (Stand: …)“; beim Schließen oder danach sind **keine Werke mehr vorhanden** („Noch keine Werke vorhanden“).
**Ursache:** **Race:** handleRefresh setzte die Erfolgsmeldung und rief `loadArtworksResolvedForDisplay().then(setArtworksDisplay, setLoadStatus)` auf, beendete den try-Block aber sofort – **finally** setzte `setIsLoading(false)` bevor das .then() lief. Dadurch: `artworks` blieb leer, `isLoading` wurde false → useEffect „wenn leer und !isLoading“ lud erneut; in dem Moment konnte die Anzeige leer bleiben oder überschrieben werden.
**Lösung:** In **GalerieVorschauPage** handleRefresh: Nach Speichern (und in allen Zweigen wo die Anzeige aktualisiert wird) **await loadArtworksResolvedForDisplay()** und **dann** setArtworksDisplay + setLoadStatus aufrufen. So wird die Anzeige gesetzt, **bevor** finally (setIsLoading(false)) läuft – kein Race mehr.
**Betroffene Dateien:** `src/pages/GalerieVorschauPage.tsx` (handleRefresh: Erfolgszweig, Server-leer, Server-weniger, API-nicht-ok, catch, keine Werke in Datei)
**Status:** ✅ Behoben (10.03.26).

---

## BUG-023 · Sync iPad ↔ Mac: „Vom Server laden“ zeigt nicht den frisch vom iPad veröffentlichten Stand
**Symptom:** Synchronisierung der Daten zwischen iPad und Mac funktioniert weiterhin nicht – am Mac kommt nach „Vom Server laden“ nicht der Stand an, den das iPad gerade veröffentlicht hat.
**Ursache:** **Few-Works-Fallback:** Wenn die API (Blob) 200 mit wenigen Werken (≤15) lieferte, wurde die Antwort durch die **statische** `gallery-data.json` (Build-Stand) ersetzt, sobald die mehr Werke hatte. Dadurch konnte der frisch vom iPad veröffentlichte Blob-Inhalt durch den älteren Build-Stand überschrieben werden → zwei Quellen (Blob + statische Datei) vermischt.
**Lösung:** API (Blob) = **einzige** Quelle beim „Vom Server laden“. Den Fallback „API ≤15 Werke → statische Datei nutzen wenn mehr“ in **GaleriePage** (loadData) und **GalerieVorschauPage** (handleRefresh) entfernt. Kein Ersetzen der API-Antwort durch die statische Datei mehr.
**Betroffene Dateien:** `src/pages/GaleriePage.tsx`, `src/pages/GalerieVorschauPage.tsx`, `docs/PROZESS-VEROEFFENTLICHEN-LADEN.md`
**Status:** ✅ Behoben (10.03.26).

---

## BUG-024 · „Bilder 0030–0039 bereinigen“ – Bilder bleiben in der Anzeige
**Symptom:** Nach Klick auf „Bilder 0030–0039 bereinigen“ (lokal, IndexedDB, Supabase, GitHub erfolgreich gemeldet) sind die Bilder in der Galerie weiterhin sichtbar. Auch „nach dutzenden Versuchen“ (Georg).
**Ursache:** (1) **Merge:** preserveLocalImageData gab bei lokal leerem Bild unverändert das Server-Item zurück → alte Server-URL blieb erhalten. (2) **Reload nach Event:** GalerieVorschauPage lud nach `artworks-updated` aus Supabase; Race oder alter Supabase-Stand konnte den gerade gespeicherten lokalen Stand überschreiben. (3) **Admin-Fallback:** lastSavedArtworkImageRef setzte für Werke ohne/kleines imageUrl ein „zuletzt gespeichertes“ Bild ein – damit wurden auch bewusst bereinigte Werke (30–39) wieder mit einem Bild gefüllt.
**Lösung:** (1) **syncMerge.ts** preserveLocalImageData: Wenn lokal kein Bild (`!localHasImage`), Merged-Item explizit ohne Bild setzen. (2) **Nach Bereinigung:** Admin sendet `artworks-updated` mit `detail: { fromBereinigung: true }`; GalerieVorschauPage lädt nur aus localStorage. (3) **Admin:** Bei fromBereinigung lastSavedArtworkImageRef = null; beim Einsetzen des Fallback-Bildes Werke mit Nummer 30–39 nie befüllen; im Bereinigen-Button nach Speichern Ref auf null setzen.
**Ergänzung (10.03.26):** Bilder blieben weiter sichtbar. (4) **Export:** resolveImageUrlForSupabase lieferte für 30–39 noch URLs (bestehende https-URL oder Supabase-Fallback) → veröffentlichte gallery-data enthielt wieder Bilder. (5) **Admin iframe:** setAllArtworksSafe setzte im iframe-Zweig das „last saved“-Bild auch für 30–39 ein. **Zusatz-Fix:** In supabaseClient.ts resolveImageUrlForSupabase zuerst prüfen: Nummer im Bereich 30–39 → sofort undefined (kein Bild beim Export). In setAllArtworksSafe (iframe): für Werke 30–39 nie url aus last-Bild-Map einsetzen.
**Betroffene Dateien:** `src/utils/syncMerge.ts`, `src/utils/supabaseClient.ts` (resolveImageUrlForSupabase, isArtworkNumberInRange30_39), `components/ScreenshotExportAdmin.tsx` (Bereinigen-Handler, handleArtworksUpdate, storage-Listener, lastSavedArtworkImageRef-Logik, setAllArtworksSafe iframe-Zweig), `src/pages/GalerieVorschauPage.tsx` (handleArtworksUpdate)
**Doku:** docs/FEHLERANALYSEPROTOKOLL.md (Protokoll-Einträge 10.03.26)
**Status:** ✅ Behoben (10.03.26, Ergänzung 10.03.26).

---

## BUG-025 · Galerie zeigt „Kein Bild“ / viele Keramik-Bilder fehlen (trotz Bild in Werken / auf Vercel)
**Symptom:** (1) In der Galerie fehlen Fotos, die in den Werken (Admin) vorhanden sind (z. B. K2-K-0013, K2-K-0014). (2) „Viele Keramik-Bilder fehlen“ in der Galerie. (3) Folge einer längeren Fehlersuche (~5 Std).
**Ursache:** (1) **resolveArtworkImages** im catch-Zweig: Bei Fehler (z. B. IndexedDB) wurde Werk unverändert gepusht → ohne imageUrl. (2) **Fallback nur bei imageRef:** Wenn Werke **keinen** imageRef hatten (z. B. nach Merge, älterem Stand), wurde keine Vercel-URL gesetzt → nur Platzhalter. Viele Keramik-Werke haben in den Daten keinen imageRef; die Dateien (werk-K2-K-xxxx.jpg) liegen aber in public/img/k2/.
**Lösung:** (1) artworkImageStore: Im catch dieselbe Vercel-Fallback-URL für Nicht-30–39 setzen wie im try. (2) **Fallback aus number/id:** getVercelFallbackIdFromArtwork; in resolveArtworkImages im else-Zweig (kein imageRef) für Werke mit Nummer K2-X-NNNN (nicht 30–39) Vercel-URL bauen. (3) GalerieVorschauPage loadArtworksResolvedForDisplay: Fallback aus imageRef; zusätzlich Fallback aus number/id, wenn noch kein Bild.
**Betroffene Dateien:** `src/utils/artworkImageStore.ts`, `src/pages/GalerieVorschauPage.tsx`
**Doku:** docs/FEHLERANALYSE-10-03-26-GALERIE-BILDER-STAND.md
**Status:** ✅ Behoben (10.03.26).

---

## BUG-022 · ök2 Willkommensbild – Uraltbild auf erster Seite (zweites Mal)
**Symptom:** Auf der ersten Seite der ök2-Demo (Willkommen) erscheint ein altes/irrelevantes Bild („Uraltbild“), obwohl das Problem schon einmal behoben worden war.
**Ursache:** Default für das ök2-Willkommensbild war wieder ein **Repo-Dateipfad** (`/img/oeffentlich/willkommen.jpg`). Diese Datei kann veraltet sein oder ausgetauscht werden – dann sieht jeder die alte Version. Beim ersten Mal (BUG-020) ging es um Upload-Überschreibung; hier geht es um den **Default** selbst.
**Lösung:** (1) **Default = stabile URL** (Unsplash) in OEK2_WILLKOMMEN_IMAGES.welcomeImage – keine Repo-Datei mehr als Default. (2) **Legacy-Pfade:** OEK2_LEGACY_WELCOME_IMAGE_PATHS listet Pfade, die nie angezeigt werden; getOek2WelcomeImageEffective() filtert sie. (3) **Regel:** .cursor/rules/oek2-willkommensbild-nie-uraltbild.mdc (alwaysApply) – Default nie wieder auf Repo-Datei umstellen, Legacy-Liste nutzen.
**Betroffene Dateien:** `src/config/tenantConfig.ts`, `src/pages/GaleriePage.tsx`, `.cursor/rules/oek2-willkommensbild-nie-uraltbild.mdc`
**Status:** ✅ Behoben (08.03.26). **Wichtig:** Regel einhalten, sonst tritt der Fehler ein drittes Mal auf.

---

## BUG-021 · Werk-Fotos nach Freistellung/Speichern wieder weg oder Platzhalter
**Symptom:** Werk-Fotos werden teilweise nicht mehr angezeigt (Platzhalter mit ID). Freistellung funktioniert, dauert lange – danach sind die Bilder wieder wie vorher (Speicherung hält nicht).
**Ursache:** Beim Laden vom Server (gallery-data API) kommen Werke **ohne** Bilddaten (Export streicht Base64 für kleine Payloads). Der Merge (Server = Quelle) hat die Server-Version übernommen und damit **lokale imageUrl/imageRef überschrieben** → gespeicherte Fotos/Freistellungen gingen verloren.
**Lösung:** Nach dem Merge **lokale Bilddaten erhalten**, wenn die Server-Version kein Bild hat: `preserveLocalImageData(merged, localArtworks)` in `syncMerge.ts`; Aufruf in GaleriePage an beiden Stellen (handleRefresh + Initial-Load) vor `saveArtworksForContext`. So werden imageUrl, imageRef und previewUrl vom lokalen Werk übernommen, sobald der Server-Eintrag kein Bild liefert.
**Ergänzung (06.03.26):** Platzhalter blieben sichtbar, wenn Werke mit **imageRef = URL** (Supabase/Vercel) geladen wurden – `resolveArtworkImages` nutzte nur IndexedDB. Fix: In `artworkImageStore.ts` wird imageRef, sofern es mit `http://` oder `https://` beginnt, direkt als imageUrl verwendet → echte Bilder statt Platzhalter.
**Ergänzung 2 (06.03.26):** Admin-Werkliste zeigte viele „Kein Bild“: Nach GitHub-Upload wurde nur **imageUrl = url** gesetzt, nicht **imageRef**. Beim Reload/anderem Gerät blieb nur imageRef = k2-img-xxx, IndexedDB dort leer → Platzhalter. Fix: In ScreenshotExportAdmin beim Speichern nach Upload auch **imageRef = url** setzen (artworkData + updatedArtworks), damit die URL dauerhaft in den Daten steht und resolveArtworkImages sie überall nutzen kann.
**Ergänzung 3 (07.03.26):** Nach „Bilder vom Server laden“ oder Merge waren überall wieder **Originale** statt Freistellungen. Ursache: preserveLocalImageData übernahm lokale Bilder nur, wenn das gemergte Werk **kein** Bild hatte – lieferte der Server aber z. B. Original-URLs aus gallery-data, galt das als „hat Bild“ und lokale Freistellung wurde verworfen. Fix: Lokale Bilddaten **immer** übernehmen, sobald lokal ein Bild (imageUrl oder imageRef) vorhanden ist – unabhängig vom Server-Eintrag. So gehen Freistellungen bei Merge/Server-Load nicht mehr verloren.
**Betroffene Dateien:** `src/utils/syncMerge.ts` (preserveLocalImageData), `src/pages/GaleriePage.tsx` (beide Merge-Pfade), `src/utils/artworkImageStore.ts` (resolveArtworkImages), `components/ScreenshotExportAdmin.tsx` (Upload-Block: imageRef = url)
**Status:** ✅ Behoben (05.03.26, Ergänzung 06.03.26, 07.03.26)

---

## BUG-020 · Test-Foto (Michal) auf Entdecken-Seite („Katastrophe“)
**Symptom:** Beim Prüfen des Zutritts für Fremde erschien auf der Landing (/entdecken) ein Test-Foto (Michals Porträt) statt eines neutralen Bildes – gleiche Datei wie Demo-Willkommensbild.
**Ursache:** Ein Asset, zwei Zwecke: `/img/oeffentlich/willkommen.jpg` wurde sowohl von der **EntdeckenPage** (global) als auch vom **ök2-Admin-Upload** (Willkommensbild) genutzt. Upload überschrieb die Datei → alle sahen das Test-Foto.
**Lösung:** (1) EntdeckenPage nutzt nur **willkommen.svg** (fest, nie überschrieben). (2) Admin-Upload für ök2 schreibt in **willkommen-demo.jpg**, nie in willkommen.jpg. Regel: Ein Asset, ein Zweck (siehe docs/LEAK-PRUEFUNG-ASSETS.md).
**Betroffene Dateien:** `src/pages/EntdeckenPage.tsx`, `components/ScreenshotExportAdmin.tsx` (welcomeFilename), `docs/LEAK-PRUEFUNG-ASSETS.md`
**Status:** ✅ Behoben (05.03.26)

---

## BUG-019 · QR trotz Gleichstand: Musterbilder / Daten durcheinander
**Symptom:** Nach „Jetzt an Server senden“ und Gleichstand zeigt der QR-Scan auf dem Handy trotzdem Musterwerke oder falsche Daten.
**Ursache:** API-Aufruf ohne explizites tenantId → theoretisch Mehrdeutigkeit; Server-Daten wurden ohne Kontext-Check angewendet.
**Lösung:** (1) Beim Laden von gallery-data **immer** `tenantId=k2` in der URL für die K2-Galerie (`/api/gallery-data?tenantId=k2&...`). (2) Beim Anwenden der Server-Daten: Nur wenn `!musterOnly && !vk2` – sonst `data = null` und nichts in K2-Keys schreiben. So liefert der QR exakt die gleichen Daten wie der Mac; keine Muster/ök2-Daten in der K2-Ansicht.
**Betroffene Dateien:** `src/pages/GaleriePage.tsx` (loadData, handleRefresh: tenantId=k2; Guard beim Anwenden)
**Status:** ✅ Behoben (03.03.26)

---

## BUG-018 · QR / Handy zeigt immer alte Daten („nie in den Griff bekommen“)
**Symptom:** Nach „Jetzt an Server senden“ am Mac zeigt das Handy (QR-Scan oder Galerie öffnen) weiterhin alte Werke/Daten – essenzielles Problem, nie zuverlässig gelöst.
**Ursache:** In GaleriePage loadData wurde auf dem **Handy** (vercel.app) **zuerst** die **statische** Datei `/gallery-data.json` geladen (relative URL). Diese Datei kommt aus dem **Build** (dist/), nicht aus dem Blob. „Veröffentlichen“ schreibt aber in **Vercel Blob** (API write-gallery-data). Die Lese-API `/api/gallery-data` liest aus dem Blob. Wer zuerst die statische Datei lädt, bekommt immer den **alten** Build-Stand.
**Lösung:** **Immer zuerst** `GET /api/gallery-data` (Blob = aktuelle Daten). Nur bei Fehler Fallback auf `/gallery-data.json`. In loadData (Initial-Load) die Reihenfolge geändert: zuerst apiUrl für **alle** (nicht nur localhost), dann pathAndQuery nur als Fallback.
**Betroffene Dateien:** `src/pages/GaleriePage.tsx` (loadData – Reihenfolge API vor static)
**Doku:** `docs/STAND-BUILD-VS-DATEN.md` Abschnitt „ESSENZIELL: Eine Quelle = API (Blob)“
**Status:** ✅ Behoben (03.03.26)

---

## BUG-017 · „Daten an Server senden“ auf iPad zeigt nur „prüfen ob vercel.app geöffnet“, nicht den echten Fehler
**Symptom:** Beim 1. Versuch „Daten an Server senden“ auf iPad: Fehlermeldung „Daten konnten nicht an den Server gesendet werden … Prüfen ob k2-galerie.vercel.app geöffnet ist“ – der tatsächliche Grund (z. B. GITHUB_TOKEN fehlt, Zeitüberschreitung) wurde nicht angezeigt.
**Ursache:** Auf Mobil/Vercel wurde bei API-Fehler immer eine generische Alert-Meldung gezeigt, ohne `result.error` und `result.hint` einzubauen.
**Lösung:** In der Alert-Meldung für Mobil/Vercel den echten Grund anzeigen: `Grund: ${errMsg} ${hint}`. Zusätzlich Hinweis: „Steht GITHUB_TOKEN fehlt → in Vercel unter Einstellungen Token setzen.“
**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx` (publishMobile, apiPost-.then, Alert bei isMobileDevice/isVercelOrProduction)
**Status:** ✅ Behoben (28.02.26)

---

## BUG-016 · „Daten an Server senden“ auf Mobil öffnet gallery-data.json-Seite
**Symptom:** Auf dem iPad/Handy auf „📤 Daten an Server senden“ tippen → statt Erfolg oder Fehlermeldung öffnet sich eine Seite mit dem rohen JSON (gallery-data.json).
**Ursache:** Wie BUG-015: Bei API-Fehler wurde ein Fallback genutzt (Blob + Download-Link + link.click()). Auf Mobil interpretieren Browser das oft als „Seite öffnen“ → JSON wird als Seite angezeigt.
**Lösung:** Im catch von publishMobile: Wenn Gerät Mobil ist (iPhone|iPad|iPod|Android), **niemals** link.click() mit der JSON – nur eine klare Alert-Meldung anzeigen („Daten konnten nicht gesendet werden … Einfach OK – du bleibst in der App.“). Fallback-Download nur am Mac/Desktop.
**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx` (publishMobile, catch-Block, isMobileDevice-Check)
**Status:** ✅ Behoben (27.02.26)

---

## BUG-015 · Beim Klick „Werke speichern“ öffnet sich gallery-data.json in neuem Tab
**Symptom:** Auf „Werke speichern“ klicken → eine Seite mit gallery-data.json (roher JSON-Text) öffnet sich, Nutzer muss schließen und über Umwege zurück.
**Ursache:** Nach dem Speichern wird automatisch `publishMobile({ silent: true })` aufgerufen. Schlägt die API fehl, gab es einen Fallback: Blob-URL + programmatischer Klick auf einen Download-Link. Auf iPad/Safari öffnet das oft die JSON in einem neuen Tab statt sie herunterzuladen.
**Lösung:** Bei `silent === true` (automatischer Sync nach „Werke speichern“) keinen Fallback-Download mehr – weder link.click() noch neuer Tab. Nur isDeploying zurücksetzen und in der Konsole loggen. Fallback-Download nur bei explizitem „Veröffentlichen“ (nicht silent).
**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx` (publishMobile, catch-Block)
**Status:** ✅ Behoben (27.02.26)

---

## BUG-014 · In Vorschau nur „?“ statt Bild nach Werk auf iPad fotografieren
**Symptom:** Werk auf iPad fotografieren, ausfüllen, speichern → in der Vorschau erscheint nur „?“ (kaputtes Bild) statt des Fotos.
**Ursache:** Wenn das Bild als `blob:`-URL gespeichert oder angezeigt wird, ist die URL in der Vorschau oft ungültig (z. B. nach Navigation/Reload). Der Browser zeigt dann das kaputte-Bild-Symbol („?“).
**Lösung:** In GalerieVorschauPage bei der Werkkarten-Anzeige: `blob:`-URLs wie „kein Bild“ behandeln → sofort Platzhalter „Kein Bild“ anzeigen, kein `<img src="blob:...">` (dadurch kein „?“).
**Betroffene Dateien:** `src/pages/GalerieVorschauPage.tsx` (rawSrc vor displaySrc prüfen, blob: auf '' setzen)
**Status:** ✅ Behoben (27.02.26)

---

## BUG-012 · Neu angelegtes Werk (Mac, Bild aus Datei) verschwindet nach „Zur Galerie“
**Symptom:** Werk im Admin speichern (auch am Mac, Bild aus Datei) → „Zur Galerie“ klicken → Werk ist weg.
**Ursache:** GaleriePage lädt gallery-data.json und merged Server + lokal. Lokale Werke, die **nicht** auf dem Server standen, wurden nur in merged übernommen wenn `isMobileWork && isVeryNew`. Am Mac gespeicherte Werke haben `createdOnMobile: false` → kamen nur in toHistory, nicht in merged → beim Schreiben von merged in localStorage gingen sie verloren.
**Lösung:** In GaleriePage an beiden Merge-Stellen (loadData + Initial-Load): Wenn ein lokales Werk nicht auf dem Server ist, **immer** `merged.push(local)` (nicht nur bei Mobile+sehr neu). toHistory für Logging unverändert.
**Betroffene Dateien:** `src/pages/GaleriePage.tsx` (Merge mit serverArtworks)
**Commit:** (27.02.26)
**Status:** ✅ Behoben

---

## BUG-013 · Altes iPad-Werk verschwindet am iPad nach zeitverzögertem „Vom Server laden“
**Symptom:** Werk vor einiger Zeit am iPad erstellt → am Mac erscheint es (z. B. aus gallery-data.json); am iPad ist es plötzlich weg. Nutzer vermutet: „Prozess im Hintergrund zeitverzögert“.
**Ursache:** In GalerieVorschauPage läuft bei „Vom Server laden“ (handleRefresh / Stand-Badge / Aktualisieren) eine Merge-Logik: Start mit Server-Werken, lokale nur hinzufügen wenn `isMobileWork && isVeryNew` (< 10 Min). Ältere lokale Werke (nicht auf Server) landeten nur in toHistory, nicht in merged → beim Speichern von merged gingen sie am iPad verloren.
**Lösung:** Gleiche Regel wie BUG-012 (GaleriePage): Lokale Werke, die **nicht** auf dem Server sind, **immer** in merged übernehmen (nicht nur bei „very new“). In GalerieVorschauPage handleRefresh-Merge: `if (!serverArtwork) { mergedArtworks.push(localArtwork); … }`.
**Betroffene Dateien:** `src/pages/GalerieVorschauPage.tsx` (handleRefresh, Merge mit serverArtworks)
**Status:** ✅ Behoben (27.02.26)

---

## BUG-001 · Bilder in Seitengestaltung verschwinden (localStorage-Verlust)
**Symptom:** Willkommensbild, Galerie-Karte, Rundgang-Bild verschwinden nach einiger Zeit.
**Ursache:** Bilder wurden als Base64 im localStorage gespeichert. Bei vollem Speicher (QuotaExceeded) → SafeMode löscht andere Keys → Bilder weg.
**Lösung:** Nach Upload → GitHub/Vercel hochladen → Vercel-Pfad (`/img/k2/` oder `/img/oeffentlich/`) im localStorage speichern statt Base64.
**Betroffene Dateien:**
- `src/utils/githubImageUpload.ts` → `subfolder` Parameter hinzugefügt
- `components/ScreenshotExportAdmin.tsx` → `uploadPageImageToGitHub` für ök2 aktiviert, `pendingWelcomeFileRef` für ök2 aktiviert
**Commit:** c627076 · 23.02.26
**Status:** ✅ Behoben – gilt für K2 + ök2 (VK2 speichert lokal, kein GitHub-Upload)

---

## BUG-002 · VK2 Mitglieder-Vorschau zeigt K2-Werke statt Mitglieder
**Symptom:** Auf `/projects/vk2/galerie-vorschau` wurden K2-Kunstwerke angezeigt, nicht VK2-Mitglieder.
**Ursache:** `GalerieVorschauPage.tsx` hatte zwei große `useEffect`-Blöcke (Supabase + gallery-data.json) die K2-Artworks luden – ohne `if (vk2) return` Guard.
**Lösung:** Komplett neue eigenständige Komponenten `Vk2GaleriePage.tsx` + `Vk2GalerieVorschauPage.tsx` – laden NUR aus `k2-vk2-stammdaten`, keine K2/ök2-Keys.
**Betroffene Dateien:**
- `src/pages/Vk2GaleriePage.tsx` (NEU)
- `src/pages/Vk2GalerieVorschauPage.tsx` (NEU)
- `src/App.tsx` → Routen auf neue Komponenten umgestellt
**Commit:** 63b3400 · 23.02.26
**Status:** ✅ Behoben – NIEMALS wieder `<GalerieVorschauPage vk2 />` verwenden

---

## BUG-003 · VK2 Willkommensseite zeigt hardcodierten Text statt Admin-Eingaben
**Symptom:** Egal was im Admin eingegeben wurde – VK2-Willkommen zeigte immer „VK2 Vereinsplattform" und „Unsere Mitglieder".
**Ursache:** Text war in JSX hardcodiert, nicht dynamisch aus `galerieTexts` / `displayGalleryName`.
**Lösung:** Durch neue Vk2GaleriePage komplett behoben – lädt immer aus `k2-vk2-page-texts`.
**Commit:** 63b3400 · 23.02.26
**Status:** ✅ Behoben

---

## BUG-005 · Neu angelegte Werke verschwinden nach Rückkehr in die Verwaltung
**Symptom:** Zwei Werke in Galerievorschau angelegt, überall sichtbar – nach Wechsel in Admin/Verwaltung waren sie weg.
**Ursache:** (1) Beim Laden aus Supabase wurde localStorage mit Supabase-Liste überschrieben – Supabase hatte die neuen Werke noch nicht (nur lokal gespeichert). (2) Beim Laden aus localStorage wurde gefilterte Liste (Muster/VK2 raus) zurück in localStorage geschrieben und konnte Werke reduzieren. (3) Mobile-Polling (gallery-data.json) konnte mit weniger Werken überschreiben.
**Lösung:** (1) Supabase: Wenn Supabase weniger Werke liefert als aktuell in localStorage, localStorage nicht überschreiben, lokale Daten behalten. (2) Beim Laden aus localStorage gefilterte Liste nicht mehr zurückschreiben (nur Anzeige filtern, Regel „niemals still löschen“). (3) syncFromGalleryData: Nur schreiben wenn toSave.length >= localCount. (4) Admin: Werke nach 0,4 s statt 3 s laden.
**Betroffene Dateien:** `src/pages/GalerieVorschauPage.tsx`, `components/ScreenshotExportAdmin.tsx`
**Commit:** (27.02.26)
**Status:** ✅ Behoben

---

## BUG-011 · iPad-Chaos: neues Werk weg, Musterwerke wieder da, Ersetzen übernimmt nicht
**Symptom:** Am iPad: Verwaltung zeigt keine Musterbilder, Galerie schon; neues Werk erstellt → unter dem Werk öffnet sich 0001; Werk ersetzen nimmt nicht (altes bleibt); in Galerie neues Werk nicht sichtbar; zurück in Verwaltung → Musterwerke wieder da, eigenes Werk weg.
**Ursache:** (1) **Admin loadArtworks() (ök2):** Gefilterte Liste (K2-M-/K2-K- entfernt) wurde in localStorage geschrieben → beim nächsten Laden weniger Werke. (2) **GalerieVorschauPage syncFromGalleryData:** Bei „Keine Server-Daten“ / „Server nicht erreichbar“ / Fehler wurde filterK2ArtworksOnly(localArtworks) in localStorage geschrieben; wenn Filter Werke entfernt, Reduktion. (3) Regel verletzt: niemals still mit weniger Werken überschreiben.
**Lösung:** (1) Admin: Im ök2-Kontext nur Anzeige filtern, **kein** setItem nach Filter – localStorage bleibt unverändert. (2) GalerieVorschauPage: Bei „Keine Server-Daten“ und „Server nicht erreichbar“ nur setItem wenn toKeep.length >= localArtworks.length; bei Fehler-Polling gar kein setItem, nur setArtworks für Anzeige. (3) Kein automatisches Überschreiben mit weniger Werken (eine Quelle, keine stillen Löschungen).
**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx` (loadArtworks), `src/pages/GalerieVorschauPage.tsx` (syncFromGalleryData)
**Commit:** (27.02.26)
**Status:** ✅ Behoben

---

## BUG-004 · Admin-Kontext-Vergiftung (K2 sieht ök2-Daten nach Kontextwechsel)
**Symptom:** Nach Besuch von `/admin?context=oeffentlich` → nächster Admin-Aufruf ohne `?context=` → K2-Fotos wurden in ök2-Keys gespeichert.
**Ursache:** `sessionStorage['k2-admin-context']` blieb auf `'oeffentlich'` hängen.
**Lösung:** `syncAdminContextFromUrl()` löscht den Key wenn kein `?context=`-Parameter vorhanden. Außerdem: `isOeffentlichAdminContext()` prüft zuerst URL, dann sessionStorage.
**Betroffene Dateien:** `components/ScreenshotExportAdmin.tsx` Zeile 28-43
**Commit:** (in früherer Session)
**Status:** ✅ Behoben – NIEMALS sessionStorage-Kontext ohne URL-Prüfung vertrauen

---

## BUG-005 · VK2 Demo-Mitglieder ohne Fotos (leere Karten)
**Symptom:** VK2-Mitglieder-Karten zeigten nur Namen, kein Foto, kein Werkbild.
**Ursache:** `VK2_DEMO_STAMMDATEN` hatte keine `mitgliedFotoUrl` / `imageUrl`.
**Lösung:** SVG Data-URL Generatoren `_mkPortrait()` + `_mkWerk()` in `tenantConfig.ts`. `initVk2DemoStammdatenIfEmpty()` füllt Fotos nach wenn Vereinsname = „Kunstverein Muster" und Foto fehlt.
**Betroffene Dateien:** `src/config/tenantConfig.ts`
**Commit:** de75451 · 23.02.26
**Status:** ✅ Behoben

---

## BUG-006 · QR-Code auf Handy zeigt alte Version (Cache)
**Symptom:** Nach Deployment zeigt Handy via QR noch alte Version.
**Ursache:** QR-URL hatte nur lokalen BUILD_TIMESTAMP – kein Server-Stand, kein Cache-Bust.
**Lösung:** `buildQrUrlWithBust(url, useQrVersionTimestamp())` aus `src/hooks/useServerBuildTimestamp.ts` – hängt Server-Timestamp + `&_=Date.now()` an.
**Betroffene Dateien:** `src/pages/GaleriePage.tsx`, `src/pages/PlatformStartPage.tsx`, `src/pages/MobileConnectPage.tsx`
**Regel:** `.cursor/rules/stand-qr-niemals-zurueck.mdc`
**Status:** ✅ Behoben – NIEMALS nur `urlWithBuildVersion()` für QR verwenden

---

## BUG-007 · Reload-Loop → Cursor Crash (Code 5)
**Symptom:** App lädt sich selbst neu → Loop → Cursor/Preview crasht (Code 5).
**Ursache:** Automatischer Reload wenn „Server neuer als lokaler Stand" → in Cursor Preview (iframe) → Loop.
**Lösung:** Kein automatischer Reload. Nur Badge/Button anzeigen, Nutzer tippt manuell.
**Regel:** `.cursor/rules/code-5-crash-kein-auto-reload.mdc`
**Status:** ✅ Behoben – NIEMALS `setTimeout(() => location.reload(), ...)` bei Stand-Vergleich

---

## BUG-008 · Admin Input-Felder unleserlich (weiß auf hellem Hintergrund)
**Symptom:** Stammdaten-Felder im VK2-Admin waren nicht lesbar.
**Ursache:** Schriftfarbe war weiß, Hintergrund hell (WERBEUNTERLAGEN_STIL).
**Lösung:** `color: s.text` für Input-Felder im Admin.
**Regel:** `.cursor/rules/ui-kontrast-lesbarkeit.mdc`
**Status:** ✅ Behoben

---

## BUG-009 · APf zeigt falsche Seite beim Zurückkommen
**Symptom:** Beim Zurückkehren zur APf wird eine andere Seite angezeigt als zuletzt bearbeitet.
**Ursache:** `useEffect` für `pageFromUrl` feuerte auch bei leerem `pageFromUrl` (null) und überschrieb dadurch die gespeicherte Seite aus `k2-apf-last-page`.
**Lösung:** Guard `if (pageFromUrl && pageFromUrl.trim())` – nur setzen wenn wirklich ein URL-Parameter vorhanden.
**Betroffene Dateien:** `src/pages/DevViewPage.tsx` Zeile ~134
**Commit:** 9909a61 · 24.02.26
**Status:** ✅ Behoben

---

## BUG-010 · Foto in mök2/VK2 verschwindet nach Speichern
**Symptom:** Foto wird hochgeladen, kurz sichtbar, dann weg (bleibt nur in Vorschau).
**Ursache:** Base64-Komprimierung zu schwach (maxW 1200px, Qualität 0.85) → große Datenmenge → localStorage läuft voll → Foto fällt weg.
**Lösung:** Komprimierung verschärft: maxW 600px, Qualität 0.55 (Fallback 0.4). Reicht für Vorschau, passt zuverlässig in localStorage.
**Betroffene Dateien:** `src/pages/MarketingOek2Page.tsx` `compressImageAsDataUrl()`
**Commit:** 9909a61 · 24.02.26
**Status:** ✅ Behoben

---

## Checkliste bei Session-Start (PFLICHT)

- [ ] Diese Datei gelesen?
- [ ] `docs/DIALOG-STAND.md` gelesen (wo waren wir)?
- [ ] `docs/GRAFIKER-TISCH-NOTIZEN.md` gelesen (offene Wünsche)?
- [ ] Letzten Commit mit `git log --oneline -5` geprüft?

## Regel für neue Bugs

Wenn ein Bug behoben wird: **sofort hier eintragen** bevor die Antwort an Georg geht.
Format: BUG-NNN · Titel · Symptom · Ursache · Lösung · Datei · Commit · Status

**Gleiche Problemstellung = ein Standard** – verschiedene Wege für dieselbe Aufgabe sind Fehlerquellen. Siehe **.cursor/rules/ein-standard-problem.mdc** und **docs/00-INDEX.md** (Prinzipien & Regeln).
