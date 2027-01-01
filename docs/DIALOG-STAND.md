# Dialog-Stand

**Was wir JETZT tun:** Session beendet. Kundeseite bleibt öffentlich zu.

**Einordnung:** 01.01.27 Fehlerbehebung Antonio-Stand. GET nach Fallback live 200 (Commit 26194ab9). POST/Handy-Hochbringen live weiter 503. Lehren gespeichert, damit Ankündigung ohne Beweis und GET≠POST nicht wiederkommen.

**Nächster Schritt:** Handy-Stand / Stand hochbringen. Live POST `/api/antonio-stand` muss 200 sein, bevor das als behoben gilt. Kundeseite bleibt zu. Georgs Reservierung (georg, 06641046337, 2026-12-31 12:30) nicht anfassen.

**Daneben offen:** Mac und Handy teilen Reservierung und Bestellung noch nicht. gallery-data live HTTP 200. Blob weiter 403. Antonio GET liefert Ersatzdatei (Quelle datei, updatedAt 2026-12-31T12:01:42.034Z). Live POST 01.01.27 18:34: HTTP 503 „Stand gerade nicht lesbar / Speichern später erneut.“ Lokaler Commit ba62d77f (Schreib-Fix) war bei Session-Ende noch nicht auf origin/main. Speisekarten-PDF und SEO mit diesem Session-Ende-Push.

**Merken 01.01.27:** Stillstand nach Allow – Auftrag bleibt dran bis live belegt oder klar blockiert. Ankündigung nur mit Beweis. GET 200 ist nicht POST 200. Regeln: `.cursor/rules/stillstand-selbst-melden.mdc`, `.cursor/rules/ankuendigung-nur-mit-beweis.mdc`.

**Was zuletzt gemacht:**
- Session-Ende 01.01.27: Lehren festgehalten. Live belegt: GET antonio-stand 200, POST 503. Handy-Hochbringen nicht als behoben gespeichert. BUG-049 aus Gelöste-Bugs genommen, weil live nicht behoben.
- Antonio GET-Fallback Commit 26194ab9 auf origin/main. Mac nach Cmd+R grün. Handy nicht gleicher Stand.
- Speisekarten-PDF 01.01.27: `public/ristorante-antonio/speisekarte.pdf`. Kundeseite bleibt zu. Google nicht geändert.
- Vertrag 01.01.27: KGM Immobilien GmbH. Smart Panel zeigt Vertrag und Projekthandbuch.
- Antonio SEO 01.01.27: solange zu noindex. Kundeseite bleibt zu.
- gallery-data live HTTP 200 (Commit e662f4e2). Blob weiter 403, Fallback liefert vorhandene gallery-data.json.
