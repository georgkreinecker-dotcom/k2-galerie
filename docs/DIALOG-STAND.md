# Dialog-Stand

**Was wir JETZT tun:** Ristorante Antonio – lokalen Stand auf Vercel bringen. Kundeseite bleibt öffentlich zu.

**Einordnung:** Georg: Benützungsgebühr 2 % auf Bestellung und 10 Cent pro Platz. Offene Antonio-Änderungen committen und pushen. Handy beim Öffnen soll denselben Stand wie der Server holen.

**Nächster Schritt:** Nach Deploy Ready prüft Georg am Handy: App öffnen, Stand-Label muss zum Server passen. Kundeseite /antonio bleibt „Noch nicht geöffnet“.

**Daneben offen:** Mac und Handy teilen Reservierung und Bestellung noch nicht. Georgs Reservierung (georg, 06641046337, 2026-12-31 12:30) nicht anfassen.

**Was zuletzt gemacht:**
- Benützungsgebühr 01.01.27: eine Quelle `antonioLizenz.ts` – 2 % auf bestätigte Bestellung, 10 Cent pro Platz ohne Bestellung. Admin, Rechnung und Marketing lesen dieselben Texte. Tests 1013 grün, Build grün.
- Bestellen 31.12.26: Mitnehmen und Vorbestellung zeigen eine Gerichtegruppe. Bereiche und Zurück/Weiter wechseln die Gruppe. Auswahl bleibt.
- Öffnungszeiten 31.12.26: Mittag 11:30–14:00, Abend 17:30–22:00, Mittwoch Ruhetag.
- Alltag, Handy-Menü, Speisekarte aus dem PDF, neues App-Symbol, Vorbestellung-Hinweis: lokal fertig, gehen mit diesem Push auf Vercel.
- Sammel-APIs wieder live: gallery-data HTTP 200. Commit 1dee52e1. Stand 31.12.26 09:52.
