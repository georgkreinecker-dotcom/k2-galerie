# Dialog-Stand

**Was wir JETZT tun:** Live prüfen, dass `api/gallery-data` nicht mehr 500 ist. Kundeseite bleibt öffentlich zu.

**Einordnung:** Die rote Diagnose kam von den Sammel-APIs. Zuerst CommonJS/`import.meta`, danach fehlende Handler-Dateien auf Vercel.

**Nächster Schritt:** Nach dem neuen Deploy live `/api/gallery-data` und Schreiben prüfen. Georg öffnet die Seite neu und tippt „Jetzt prüfen“.

**Daneben offen:** Georg trägt Kontoinhaber und IBAN unter Lokal ein. Handy-App und Kundenseiten-Stand online.

**Was zuletzt gemacht:**
- Handler werden mit festem Pfad geladen, damit Vercel sie mitpackt. Tests 1012/1012, Build grün.
- Commit folgt mit Push.
