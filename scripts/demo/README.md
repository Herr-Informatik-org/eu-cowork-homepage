# Klickbare Demo

Quellen und Generatoren für die klickbare Demo (`assets/kisuno-demo.js`) und die Seite `/demo`.

| Datei | Inhalt |
|---|---|
| `engine.js` | Ablauf und Aufbau der Demo: Aufgaben (`ALL`), Gruppen (`AREAS`), Stand (`ST`: `n` = Neu, `w` = In Arbeit), Schritte (`FLOW`) |
| `i18n/{de,en,fr,it,es}.json` | Texte der Demo je Sprache, darunter `sc.<id>.name`, `sc.<id>.d`, `areas`, `stNew`, `stWork` |
| `bau.mjs` | baut `assets/kisuno-demo.js` aus `engine.js` und den Texten |
| `seite-texte.json` | übrige Texte der Seite `/demo`, deutsch plus en/fr/it/es |
| `seite.mjs` | erzeugt `demo/index.html` |

## bau.mjs

Prüft, dass jede Sprache dieselbe Form hat wie die deutsche Fassung (gleiche Schlüssel, gleiche Platzhalter), die Hausregeln für sichtbaren Text (kein Gedankenstrich, kein Eszett, gesperrte Wörter), die Länge der Chips und dass jede Aufgabe aus `ALL` Texte hat. Danach setzt es die Texte an der Marke `/*@L@*/{}` in `engine.js` ein und schreibt `assets/kisuno-demo.js`. Die erzeugte Datei nie von Hand ändern.

    node scripts/demo/bau.mjs          bauen
    node scripts/demo/bau.mjs --pruefe nur prüfen, nichts schreiben

## seite.mjs

Schreibt `demo/index.html`. Die Liste aller Aufgaben steht dort als echter Text (für Suchmaschinen und ohne JavaScript). Sie wird aus `AREAS`, `ST` und `ALL` in `engine.js` und aus den Namen, Beschreibungen, Bereichsnamen und Marken in `i18n/*.json` gebaut, damit nichts doppelt gepflegt wird. Titel, Beschreibung und Abstract kommen aus dem Eintrag `demo` in `assets/seo-meta-static.json`, Kopf- und Fussleiste aus `governance/index.html`. Das Seitenwörterbuch `window.EUC_I18N` (en/fr/it/es) entsteht aus `seite-texte.json` und den Demo-Texten.

Der Generator bricht mit Befunden ab, wenn eine Sprache in `seite-texte.json` Schlüssel nicht hat oder zu viele hat, wenn `AREAS`, `ST` und `ALL` nicht zusammenpassen, wenn ein `data-i18n`-Schlüssel kein Wörterbuch hat oder ein Eintrag verwaist ist, oder wenn ein Text gegen die Hausregeln verstösst.

    node scripts/demo/seite.mjs

## Reihenfolge

1. `node scripts/demo/bau.mjs` (nur nötig, wenn sich `engine.js` oder `i18n/*.json` geändert haben)
2. `node scripts/demo/seite.mjs`
3. `npm run build:all` (Sprachfassungen `/en/demo` usw., Sitemap, llms-Dateien)

Schritte 1 und 2 zusammen: `npm run build:demo`.
