# Generator der Seite /funktionen

Die Seite `funktionen/index.html` wird erzeugt, nicht von Hand bearbeitet.

- `daten.py`: die Einträge der Funktionsübersicht (Bereich, Status, Name, Beschreibung).
- `text.py`: alle übrigen deutschen Texte der Seite.
- `uebersetzung/*.json`: die Fassungen en, fr, it, es je Schlüssel. `nachtrag_1215.py` hält den Nachtrag vom 15.12.2026 fest.
- `bau.py`: schreibt `funktionen/index.html` und `de.json`.
- `pruefe.py`: prüft Schlüssel, Hausregeln und Aufbau. Abnahme: `Befunde: 0`.

Ablauf nach einer Änderung:

    python3 scripts/funktionen/bau.py
    python3 scripts/funktionen/pruefe.py
    npm run build:all

`scripts/stage/bau.mjs` erzeugt `assets/kisuno-stage.js` aus den Quellen der App (`ui/src/auth/stage/*.ts`); der Pfad zum Produkt-Repo wird beim Aufruf angegeben.
