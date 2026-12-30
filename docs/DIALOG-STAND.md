# Dialog-Stand

**Was wir JETZT tun:** Vercel Hobby – Server-Funktionen auf 7 zusammengelegt, Deploy soll wieder durchgehen. Ristorante Antonio: Löschen am Mac bleibt Georg.

**Einordnung:** Vorher zu viele `api/*.js` für Hobby (max. 12). Jetzt 7 Einstiege, alte Pfade per Rewrite. Kundeseite bleibt zu. Mitnehmen-QR erst wenn live `/antonio` kommt.

**Nächster Schritt:** Nach Ready: `/antonio` und `/api/antonio-stand` prüfen. Fehlt `ANTONIO_STAND_SCHLUESSEL` auf Vercel, muss Georg den Schlüssel dort setzen – nicht ins Repo.

**Daneben offen:** Mitnehmen-QR. Exposé Tätigkeit / Gmunden. Töpferscheibe. 100 Generationen Rundgang.

**Was zuletzt gemacht:**
- API zusammengelegt: 7 Functions (`gallery`, `stripe`, `upload`, `pilot`, `misc`, `visit-and-build`, `antonio-stand`). Hilfen unter `api/_lib/`.
- Tests 1009/1009, Build grün.
- Commit folgt in diesem Push.
