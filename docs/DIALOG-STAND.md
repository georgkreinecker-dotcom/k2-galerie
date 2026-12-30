# Dialog-Stand

**Was wir JETZT tun:** Ristorante Antonio – Zwischenschritt ist auf GitHub (`9fe7d5dc`), Vercel Production ist aber fehlgeschlagen. Kundenseite bleibt Entwurf. Noch nicht öffentlich online.

**Einordnung:** Gemeinsamer Admin-Stand und geschlossene Kundenseite sind committed und gepusht. Live ist weiter der letzte erfolgreiche Stand vom 11.10.26. Duli und Toni können online noch nicht arbeiten, bis Deploy Ready und Schlüssel da sind.

**Nächster Schritt:** Im Vercel-Dashboard das rote Deployment zu Commit `9fe7d5dc` öffnen und die Build-Logs lesen. CLI ist nicht eingeloggt, Schlüssel `ANTONIO_STAND_SCHLUESSEL` ist online nicht gesetzt. Nach Ready: Schlüssel setzen, denselben Wert an Duli und Toni, dann im Admin einmal „Stand hochbringen“.

**Daneben offen:** Exposé Tätigkeit / Gmunden. Töpferscheibe, Riemen-Entwurf. 100 Generationen Rundgang. Fehlende Speisekarten-Zeilen und Fotos Gastgarten, Gewölbe, Extrazimmer tragen Duli und Toni selbst nach, wenn sie die echte Karte und die Fotos haben. Facebook und Instagram erst, wenn die Seiten wirklich bestehen.

**Was zuletzt gemacht:**
- Commit `9fe7d5dc` auf `origin/main`: Admin online vorbereiten, Kundenseite öffentlich zu, gemeinsamer Stand über `/api/antonio-stand`. Tests 1006/1006, Build grün. Lokaler `stand.json` bleibt gitignored.
- Push ja. Vercel Production zu diesem Commit: **fehlgeschlagen** (nicht Ready). Live `build-info.json` weiter `11.10.26 17:34`. Seit 26.10.26 sind alle Production-Deployments rot; letzter Erfolg 11.10.26.
- `/api/antonio-stand` online noch 404, weil der neue Stand nicht deployed ist. Kundenseite mit „Noch nicht geöffnet“ ist online noch nicht da.
- Admin-Schlüssel: Vercel CLI ausgeloggt, Wert nicht gesetzt und nicht erzeugt.
- Stand nicht hochgebracht. Georgs lokaler Stand und Reservierung unberührt. K2 Galerie live weiter erreichbar.
