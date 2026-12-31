# Dialog-Stand

**Was wir JETZT tun:** Vercel-Diagnose wieder grün machen. Live `api/gallery-data` darf nicht mehr 500 sein. Kundenseite bleibt öffentlich zu.

**Einordnung:** Die rote APf-Meldung kam von zwei Dingen: lokaler Stand neuer als Server, und seit dem Hobby-Zusammenlegen stürzten die Sammel-APIs ab. Ursache war CommonJS plus `import.meta` in `dispatch.js`. Rechnung und Konto bleiben daneben offen.

**Nächster Schritt:** Nach Deploy live prüfen: `/api/gallery-data` und Schreiben. Georg öffnet die Seite neu und tippt „Jetzt prüfen“.

**Daneben offen:** Georg trägt Kontoinhaber und IBAN unter Lokal ein. Handy-App und Kundenseiten-Stand online. Mac und Handy teilen Reservierung und Bestellung noch nicht. Facebook- und Instagram-Adressen erst eintragen, wenn die Seiten wirklich bestehen.

**Was zuletzt gemacht:**
- Sammel-APIs laden wieder: `gallery.js`, `misc.js`, `pilot.js`, `stripe.js`, `upload.js` und `dispatch.js` sind CommonJS ohne `import.meta`. BUG-046.
- Tests 1011/1011 grün. Build grün. Live erst nach Push prüfen.
