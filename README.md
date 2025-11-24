# minAZ — minimale Arbeitszeit Aufzeichnung

Kleines, lokales Time-Tracking‑Projekt mit Express + statischem Frontend.

Kurz:
- Backend: [index.js](index.js) (Express, JSON-Datei als Speicher)
- Frontend: [public/index.html](public/index.html) + [public/app.js](public/app.js)
- Persistenz: [data.json](data.json)
- Paketinfo: [package.json](package.json)

Schnellstart
1. Abhängigkeiten installieren:
   ```sh
   npm install
   ```
2. Starten:
   ```sh
   node index.js
   ```
3. Öffnen: http://localhost:3000

Wichtige Dateien & Funktionen
- Server-Logik: [index.js](index.js)
  - [`loadData`](index.js) — liest [data.json](data.json)
  - [`saveData`](index.js) — schreibt [data.json](data.json)
  - [`computeSummary`](index.js) — berechnet Gesamt- und Projektzeiten
- Client-Logik: [public/app.js](public/app.js)
  - [`api`](public/app.js) — Fetch‑Wrapper für API-Aufrufe
  - [`loadProjects`](public/app.js) — lädt Projektliste ins UI
  - [`refresh`](public/app.js) — aktualisiert UI (Einträge, aktiv, Zusammenfassung)
- UI: [public/index.html](public/index.html)

API (Kurzüberblick, implementiert in [index.js](index.js))
- GET /api/projects — Liste der Projekte
- POST /api/projects — Projekt anlegen (Body: { name })
- GET /api/entries — alle Einträge + aktuelles active
- POST /api/start — Start einer Session (Body: { projectId })
- POST /api/stop — Stoppt aktuelle Session, legt Eintrag an
- GET /api/summary — Zusammenfassung (totalSeconds, perProject)
- GET /api/data — Rohdaten (debug)

Beispiel cURL (Neues Projekt):
```sh
curl -X POST -H "Content-Type: application/json" \
  -d '{"name":"Mein Projekt"}' http://localhost:3000/api/projects
```

Datenformat
- Persistiert in [data.json](data.json). Schema: { projects: [...], entries: [...], active: null|{projectId,start} }.

Hinweis
Dieses Projekt ist 100% KI generiert


