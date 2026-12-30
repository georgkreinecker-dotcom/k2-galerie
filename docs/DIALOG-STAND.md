# Dialog-Stand

**Was wir JETZT tun:** Ristorante Antonio – Entwurf so absichern, dass Duli und Toni nach einem späteren Deploy ohne Georgs Mac arbeiten können und die Kundenseite trotzdem zu bleibt. Noch nicht öffentlich. Kein Commit, kein Push.

**Einordnung:** Gemeinsamer Admin-Stand steht. Als Nächstes: Kundenseite schließen, Alltag schützen, QR auf die öffentliche Admin-Adresse, Stand einmal bewusst hochbringen. Veröffentlichung der Kundenseite kommt erst danach.

**Nächster Schritt:** Georg prüft lokal: Kundenseite am Mac noch sichtbar, Admin speichert, Gastseite ohne Admin. Push und Deploy erst, wenn Georg das ausdrücklich sagt. Nach Deploy: `ANTONIO_STAND_SCHLUESSEL` in Vercel setzen, denselben Alltag-Schlüssel an Duli und Toni geben, Mac-Stand einmal mit „Stand hochbringen“ nach oben.

**Daneben offen:** Exposé Tätigkeit / Gmunden. Töpferscheibe, Riemen-Entwurf. 100 Generationen Rundgang. Fehlende Speisekarten-Zeilen und Fotos Gastgarten, Gewölbe, Extrazimmer tragen Duli und Toni selbst nach, wenn sie die echte Karte und die Fotos haben. Facebook und Instagram erst, wenn die Seiten wirklich bestehen.

**Was zuletzt gemacht:**
- Kundenseite öffentlich zu: Gäste sehen „Noch nicht geöffnet“. Lokal und WLAN sowie Alltag mit `von=admin` bleiben offen.
- Admin und `/api/antonio-stand` online mit Alltag-Schlüssel. Lokal ohne Extra-Schritt. Kein K2-Passwort.
- QR: lokal weiter LAN. Online zeigen Duli/Toni-QR auf die öffentliche Admin-Adresse. Gast-QR macht die geschlossene Kundenseite nicht öffentlich.
- Leerer Blob löscht den Mac-Stand nicht. Erstes Schreiben online nur mit „Stand hochbringen“.
- Antonio-Tests 29/29 grün, qs:local grün. Browser lokal: Kundenseite sichtbar, Admin speichert, Galerie ohne Admin. Kein Commit, kein Push.
