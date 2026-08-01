# Codex – Fähigkeiten- und Praxis-Navigator

Eine statische Mehrseiten-App mit 37 Codex-Fähigkeiten in neun Kategorien sowie 24 sofort nutzbaren Praxisaufträgen aus acht Anwendungsbereichen.

Online:

[https://oletiehen.github.io/codex-faehigkeiten-navigator/](https://oletiehen.github.io/codex-faehigkeiten-navigator/)

## App-Bereiche

- `index.html` – Startseite mit Orientierung, Kennzahlen und direkten Einstiegen
- `faehigkeiten.html` – interaktiver Fähigkeiten-Navigator mit Kategorie- und Fähigkeitsauswahl
- `praxis.html` – Praxis-Aggregator mit Bereichs-, Tiefen- und Fähigkeitsfilter, Volltextsuche und Kopierfunktion
- `bereiche.html` – alle acht Anwendungsbereiche mit jeweils drei konkreten Einstiegen
- `komplettansicht.html` – funktional unveränderte bisherige One-Page-Ansicht als vollständige Referenz

Die Navigation funktioniert über eigenständige Seiten und bleibt vollständig über normale URLs teilbar. Die Auswahl in den interaktiven Bereichen wird zusätzlich in URL-Parametern abgebildet. So lässt sich eine konkrete Fähigkeit oder ein gefilterter Praxisauftrag direkt verlinken.

## Struktur

- `assets/styles.css` – gemeinsames Navy-Gold-Elfenbein-Designsystem, responsive Layouts und reduzierte Bewegung
- `assets/data.js` – gemeinsame Datenbasis für alle 37 Fähigkeiten und 24 Praxisaufträge
- `assets/app.js` – Navigation, Filter, Suche, Detailansichten und Kopierfunktion
- `scripts/extract-data.mjs` – reproduzierbare Extraktion der geprüften Datenbasis aus der früheren Komplettansicht

Die Gestaltung folgt der ruhigen, kantigen Premium-Aufmachung der persönlichen Website: dunkles Navy, warme Goldlinien, Elfenbeinflächen, redaktionelle Serifenschriften und klar gerahmte Aufgabenfelder. Es gibt keine schweren Blur-, Parallax- oder Videoeffekte. `prefers-reduced-motion` wird respektiert.

## Lokal starten

```bash
python3 -m http.server 43220
```

Danach ist die App unter `http://127.0.0.1:43220/` erreichbar.

## Prüfungen

```bash
node --check assets/app.js
node --check scripts/extract-data.mjs
```

Für eine vollständige Abnahme werden zusätzlich alle Seiten im echten Browser geprüft: Desktop, 320-Pixel-Mobile, Navigation, URL-Parameter, Filter, Suche, Kopierfunktion, Browser-Konsole und `prefers-reduced-motion`.

## Datenschutz

Die öffentliche App enthält keine Zugangsdaten, privaten Links, privaten Medien oder persönlichen Dokumente. Die Praxisbeispiele sind öffentlich sicher formuliert. Die vier neuen App-Seiten blockieren externe Verbindungen über eine strenge Content Security Policy; Filter- und Suchangaben bleiben vollständig im Browser. Nur die separat erhaltene Komplettansicht lädt wie bisher zwei UI-Bibliotheken von `unpkg.com`.
